import { createHash, randomUUID } from 'node:crypto';
import { Contract, JsonRpcProvider, Signature, Wallet, getAddress, getBytes, solidityPacked, ZeroAddress, ZeroHash } from 'ethers';
import { attestationInput, encodeAttestation } from '../cre/df-attestation/payload.mjs';

const recorderAbi = [
  'function getReport(bytes32 reportId) view returns (bytes32,address,uint256)',
  'function onReport(bytes metadata,bytes report)',
  'event ReportStored(bytes32 indexed reportId,bytes32 manifestHash,address indexed sender)',
];
const requestInput = ({ reportId, manifestHash }) => attestationInput({ reportId, manifestHash });
const base64url = value => Buffer.from(JSON.stringify(value)).toString('base64url');

export async function createRecorderPublisher({ provider, address, chainId, forwarder, fromBlock, confirmations = 1, submit }) {
  const recorderAddress = getAddress(address);
  const sender = getAddress(forwarder);
  if (recorderAddress === ZeroAddress || sender === ZeroAddress || !/^[1-9]\d*$/.test(String(chainId)) ||
      !Number.isSafeInteger(fromBlock) || fromBlock < 0 || !Number.isSafeInteger(confirmations) || confirmations < 1) {
    throw new Error('Invalid recorder publication target');
  }
  const expected = BigInt(chainId);
  async function checkChain() {
    if ((await provider.getNetwork()).chainId !== expected) throw new Error('Recorder chain ID mismatch');
  }
  await checkChain();
  if (await provider.getCode(recorderAddress) === '0x') throw new Error('Recorder contract does not exist');
  const target = Object.freeze({ chainId: String(expected), recorder: recorderAddress });
  const recorder = new Contract(recorderAddress, recorderAbi, provider);

  return {
    target,
    async lookup(job) {
      const { reportId, manifestHash } = requestInput(job);
      await checkChain();
      const [hash, recordedBy] = await recorder.getReport(reportId);
      if (hash === ZeroHash) return null;
      if (hash !== manifestHash || recordedBy !== sender) throw new Error('Recorder proof does not match the manifest or Forwarder');
      const head = await provider.getBlock('latest');
      const finalBlock = head.number - confirmations + 1;
      const event = recorder.filters.ReportStored(reportId);
      // Search backwards in bounded ranges. The newest writes are usually found in the first range.
      for (let end = finalBlock; end >= fromBlock; end -= 2_000) {
        const entries = await recorder.queryFilter(event, Math.max(fromBlock, end - 1_999), end);
        if (!entries.length) continue;
        if (entries.length !== 1 || entries[0].args.manifestHash !== manifestHash || entries[0].args.sender !== sender) {
          throw new Error('Recorder event does not match');
        }
        const log = entries[0];
        const receipt = await provider.getTransactionReceipt(log.transactionHash);
        if (receipt?.status !== 1 || receipt.blockHash !== log.blockHash) throw new Error('Recorder receipt does not match the event');
        return { txHash: receipt.hash.toLowerCase(), blockNumber: receipt.blockNumber };
      }
      return { pending: true };
    },
    async submit(job) {
      await checkChain();
      return submit(requestInput(job));
    },
  };
}

export function localForwarder({ signer, address, workflowId, workflowOwner }) {
  const recorder = new Contract(address, recorderAbi, signer);
  // Production-shaped metadata fixture. Only the configured Hardhat signer can send it.
  const metadata = solidityPacked(['bytes32', 'bytes10', 'address', 'uint16'],
    [workflowId, '0x64662d7265636f726465', workflowOwner, 0]);
  return async input => {
    const tx = await recorder.onReport(metadata, encodeAttestation(input));
    if ((await tx.wait())?.status !== 1) throw new Error('Local recorder write failed');
  };
}

export function createCreSubmitter({ gateway, workflowId, signer, fetchImpl = fetch }) {
  const url = new URL(gateway);
  if (url.protocol !== 'https:' || url.href !== url.origin + '/' ||
      !/^[a-z0-9-]+\.(?:enterprise-)?gateway\.[a-z0-9-]+\.cre\.chain\.link$/.test(url.hostname) ||
      !/^0x[a-f0-9]{64}$/i.test(workflowId ?? '')) throw new Error('Invalid CRE gateway or workflow ID');
  const id = workflowId.toLowerCase();
  return async values => {
    const { reportId, manifestHash } = attestationInput(values);
    const requestId = randomUUID();
    // The gateway hashes JSON with lexicographically ordered keys at every level.
    const body = JSON.stringify({ id: requestId, jsonrpc: '2.0', method: 'workflows.execute',
      params: { input: { manifestHash, reportId }, workflow: { workflowID: id.slice(2) } } });
    const iat = Math.floor(Date.now() / 1000);
    const message = base64url({ alg: 'ETH', typ: 'JWT' }) + '.' + base64url({
      digest: '0x' + createHash('sha256').update(body).digest('hex'), iss: await signer.getAddress(),
      iat, exp: iat + 120, jti: randomUUID(),
    });
    const signature = Signature.from(await signer.signMessage(message));
    // Chainlink's ETH JWT verifier expects recovery ID 0/1, while ethers serializes v as 27/28.
    const signedBytes = Buffer.from(getBytes(signature.serialized));
    signedBytes[64] = signature.yParity;
    const response = await fetchImpl(url, { method: 'POST', body, redirect: 'error', signal: AbortSignal.timeout(12_000),
      headers: { 'content-type': 'application/json', authorization: 'Bearer ' + message + '.' + signedBytes.toString('base64url') } });
    if (!response.ok) throw new Error('CRE gateway rejected the submission');
    const result = await response.json();
    if (result.id !== requestId || result.jsonrpc !== '2.0' || result.error ||
      result.result?.status !== 'ACCEPTED' || result.result.workflow_id?.toLowerCase() !== id) {
      throw new Error('Invalid CRE gateway response');
    }
    const executionId = result.result.workflow_execution_id;
    if (typeof executionId !== 'string' || !/^(?:0x)?[a-f0-9]{64}$/i.test(executionId)) {
      throw new Error('Invalid CRE execution ID');
    }
    return '0x' + executionId.toLowerCase().replace(/^0x/, '');
  };
}

export async function publisherFromEnvironment(env = process.env) {
  const mode = env.LARKLINK_ATTESTATION_MODE;
  if (mode !== 'hardhat' && mode !== 'cre') throw new Error('Choose hardhat or cre attestation mode');
  const rpc = new URL(env.LARKLINK_ATTESTATION_RPC);
  if (mode === 'hardhat' && (rpc.protocol !== 'http:' || rpc.hostname !== '127.0.0.1' || rpc.href !== rpc.origin + '/')) {
    throw new Error('Hardhat attestation requires a loopback RPC');
  }
  if (mode === 'cre' && (env.LARKLINK_CRE_LIVE !== '1' || rpc.protocol !== 'https:')) {
    throw new Error('Live CRE requires explicit enablement and HTTPS RPC');
  }
  const chainId = mode === 'hardhat' ? '31337' : env.LARKLINK_ATTESTATION_CHAIN_ID;
  const fromBlock = env.LARKLINK_RECORDER_FROM_BLOCK;
  if (!/^[1-9]\d*$/.test(chainId ?? '') || !/^\d+$/.test(fromBlock ?? '')) {
    throw new Error('Set recorder chain ID and deployment block');
  }
  const provider = new JsonRpcProvider(rpc.href, undefined, { cacheTimeout: -1 });
  try {
    const address = getAddress(env.LARKLINK_RECORDER_ADDRESS);
    const forwarder = getAddress(env.LARKLINK_RECORDER_FORWARDER);
    let submit;
    if (mode === 'hardhat') {
      if ((await provider.getNetwork()).chainId !== 31337n) throw new Error('Expected Hardhat chain 31337');
      submit = localForwarder({ signer: await provider.getSigner(forwarder), address,
        workflowId: env.LARKLINK_CRE_WORKFLOW_ID, workflowOwner: env.LARKLINK_CRE_WORKFLOW_OWNER });
    } else {
      const signer = new Wallet(env.LARKLINK_CRE_TRIGGER_KEY);
      submit = createCreSubmitter({ gateway: env.LARKLINK_CRE_GATEWAY, workflowId: env.LARKLINK_CRE_WORKFLOW_ID, signer });
    }
    const publisher = await createRecorderPublisher({ provider, address, chainId, forwarder,
      fromBlock: Number(fromBlock), confirmations: mode === 'hardhat' ? 1 : 12, submit });
    return { publisher, close: () => provider.destroy() };
  } catch {
    provider.destroy();
    throw new Error('Attestation publisher configuration or RPC is invalid');
  }
}

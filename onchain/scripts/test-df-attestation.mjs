import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
import { createCreSubmitter, createRecorderPublisher, localForwarder } from './df-attestation.mjs';

export async function attestationFixture() {
  process.env.HARDHAT_CONFIG = fileURLToPath(new URL('../hardhat.config.js', import.meta.url));
  process.env.HARDHAT_NETWORK = 'hardhat';
  const hre = createRequire(import.meta.url)('hardhat');
  const { ethers } = hre;
  if (hre.network.name !== 'hardhat' || (await ethers.provider.getNetwork()).chainId !== 31337n) {
    throw new Error('DF test requires the in-process Hardhat network');
  }
  await hre.run('compile');
  const [admin, forwarder, owner, trigger] = await ethers.getSigners();
  const recorder = await ethers.deployContract('ReportRecorder', [], admin);
  const receipt = await recorder.deploymentTransaction().wait();
  const workflowId = ethers.id('Larklink DF attestation test workflow');
  await recorder.setForwarder(forwarder.address, true);
  await recorder.setWorkflow(workflowId, owner.address, true);
  const forward = localForwarder({ signer: forwarder, address: recorder.target, workflowId, workflowOwner: owner.address });
  let submissions = 0;
  const inputs = [];
  const submit = createCreSubmitter({
    gateway: 'https://01.gateway.zone-a.cre.chain.link', workflowId, signer: trigger,
    async fetchImpl(_url, { body, headers }) {
      const [header, claims, signature] = headers.authorization.slice('Bearer '.length).split('.');
      assert.deepEqual(JSON.parse(Buffer.from(header, 'base64url')), { alg: 'ETH', typ: 'JWT' });
      const { digest, iss, iat, exp } = JSON.parse(Buffer.from(claims, 'base64url'));
      assert.equal(digest, '0x' + createHash('sha256').update(body).digest('hex'));
      assert.equal(iss, trigger.address);
      assert.equal(exp - iat, 120);
      const rawSignature = Buffer.from(signature, 'base64url');
      assert.equal(rawSignature.length, 65);
      assert.ok(rawSignature[64] === 0 || rawSignature[64] === 1);
      const signatureHex = ethers.hexlify(rawSignature);
      assert.equal(ethers.verifyMessage(header + '.' + claims, signatureHex), trigger.address);
      const { id, method, params } = JSON.parse(body);
      assert.equal(method, 'workflows.execute');
      assert.equal(params.workflow.workflowID, workflowId.slice(2));
      assert.deepEqual(Object.keys(params.input), ['manifestHash', 'reportId']);
      inputs.push(params.input);
      submissions++;
      await forward(params.input);
      if (submissions === 1) throw new Error('Simulated lost acknowledgement after the transaction mined');
      return Response.json({ id, jsonrpc: '2.0', result: {
        status: 'ACCEPTED', workflow_id: workflowId, workflow_execution_id: ethers.id(id),
      } });
    },
  });
  const publisher = await createRecorderPublisher({ provider: ethers.provider, address: recorder.target,
    chainId: '31337', forwarder: forwarder.address, fromBlock: receipt.blockNumber, submit });
  return { publisher, recorder, inputs, submissions: () => submissions };
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  process.env.LARKLINK_DF_ATTESTATION_E2E = '1';
  await import('../../products/larklink/pilot/e2e.test.mjs');
}

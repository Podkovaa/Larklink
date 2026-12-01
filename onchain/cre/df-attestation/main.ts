import {
  decodeJson, EVMClient, getNetwork, handler, hexToBase64, HTTPCapability,
  Runner, TxStatus, type HTTPPayload, type Runtime,
} from '@chainlink/cre-sdk';
import { encodeAttestation } from './payload.mjs';

type Config = {
  chainSelectorName: string;
  receiverAddress: string;
  gasLimit: string;
  triggerAddress: string;
};

function publish(runtime: Runtime<Config>, payload: HTTPPayload): string {
  if (!payload.input?.length) throw new Error('Missing attestation input');
  const reportData = encodeAttestation(decodeJson(payload.input));
  const { chainSelectorName, receiverAddress, gasLimit } = runtime.config;
  const network = getNetwork({ chainFamily: 'evm', chainSelectorName });
  if (!network || !/^0x[a-f0-9]{40}$/i.test(receiverAddress) || /^0x0{40}$/i.test(receiverAddress) ||
      !/^[1-9]\d*$/.test(gasLimit)) throw new Error('Invalid recorder destination or gas limit');
  const evm = new EVMClient(network.chainSelector.selector);
  const signed = runtime.report({
    encodedPayload: hexToBase64(reportData), encoderName: 'evm', signingAlgo: 'ecdsa', hashingAlgo: 'keccak256',
  }).result();
  const result = evm.writeReport(runtime, {
    receiver: receiverAddress, report: signed, gasConfig: { gasLimit },
  }).result();
  if (result.txStatus !== TxStatus.SUCCESS) throw new Error('DF recorder write failed');
  return 'DF attestation submitted';
}

function initWorkflow(config: Config) {
  if (!/^0x[a-f0-9]{40}$/i.test(config.triggerAddress) || /^0x0{40}$/i.test(config.triggerAddress)) {
    throw new Error('Configure the authorized DF backend trigger address');
  }
  const http = new HTTPCapability();
  return [handler(http.trigger({
    authorizedKeys: [{ type: 'KEY_TYPE_ECDSA_EVM', publicKey: config.triggerAddress }],
  }), publish)];
}

export async function main() {
  const runner = await Runner.newRunner<Config>();
  await runner.run(initWorkflow);
}

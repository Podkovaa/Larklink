import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { ethers } from 'ethers';

const [configPath, orderId, transactionHash, evidencePath] = process.argv.slice(2);
if (!configPath || !ethers.isHexString(orderId, 32) || !ethers.isHexString(transactionHash, 32)) {
  throw new Error('Usage: node onchain/scripts/verify-df-payout.mjs <deployment.json> <order-id> <transaction-hash> [evidence.json]');
}
const config = JSON.parse(await readFile(configPath, 'utf8'));
if (![31337, 11155111].includes(config.chainId)) throw new Error('Use a rehearsal deployment');
const rpc = process.env.LARKLINK_TOKEN_RPC || (config.chainId === 31337 ? 'http://127.0.0.1:8545' : undefined);
if (!rpc) throw new Error('Configure LARKLINK_TOKEN_RPC for the rehearsal network');
const provider = new ethers.JsonRpcProvider(rpc);

function requireMatch(condition, reason) {
  if (!condition) throw new Error(reason);
}

try {
  requireMatch((await provider.getNetwork()).chainId === BigInt(config.chainId), 'Wrong RPC network');
  const escrowAddress = ethers.getAddress(config.escrow);
  const tokenAddress = ethers.getAddress(config.token);
  const operator = ethers.getAddress(config.operator);
  const payer = ethers.getAddress(config.payer);
  const artifact = new URL('../artifacts/contracts/DFTokenEscrow.sol/DFTokenEscrow.json', import.meta.url);
  const escrow = new ethers.Contract(escrowAddress, JSON.parse(await readFile(artifact, 'utf8')).abi, provider);
  const receipt = await provider.getTransactionReceipt(transactionHash);
  requireMatch(receipt?.status === 1 && receipt.to === escrowAddress, 'No successful escrow transaction');
  const requiredConfirmations = config.chainId === 31337 ? 1 : 3;
  const confirmations = await receipt.confirmations();
  requireMatch(confirmations >= requiredConfirmations, 'Escrow transaction is awaiting confirmations');
  const block = await provider.getBlock(receipt.blockNumber);
  requireMatch(block?.hash === receipt.blockHash, 'Receipt block is no longer canonical');

  const events = receipt.logs
    .filter(log => log.address === escrowAddress)
    .map(log => escrow.interface.parseLog(log))
    .filter(event => event?.name === 'PayoutConfirmed' && event.args.orderId === orderId.toLowerCase());
  requireMatch(events.length === 1, 'Expected one confirmed payout for the order');
  const { action, revision, operatorAmount, payerAmount, evidenceHash } = events[0].args;
  const at = { blockTag: receipt.blockNumber };
  const [order, configuredToken, configuredOperator] = await Promise.all([
    escrow.orders(orderId, at), escrow.token(at), escrow.operator(at),
  ]);
  const beforeStart = revision === 0n;
  requireMatch(order.payer === payer && configuredOperator === operator && configuredToken === tokenAddress &&
    order.amount === operatorAmount + payerAmount && order.revision === revision &&
    order.state === (payerAmount === order.amount ? 6n : 5n) &&
    receipt.from === (beforeStart ? payer : operator), 'Confirmed event does not match the order');

  if (beforeStart) {
    requireMatch(action === 2n && evidenceHash === ethers.ZeroHash && operatorAmount === 0n,
      'Invalid pre-start refund evidence');
  } else {
    const proposal = await escrow.payouts(orderId, at);
    requireMatch(proposal.revision === revision && proposal.action === action &&
      proposal.evidenceHash === evidenceHash && proposal.operatorAmount === operatorAmount &&
      proposal.payerAmount === payerAmount, 'Confirmed event does not match the recorded payout proposal');
    requireMatch(Boolean(evidencePath), 'Provide the delivered manifest or agreed cancellation statement');
    const digest = '0x' + createHash('sha256').update(await readFile(evidencePath)).digest('hex');
    requireMatch(digest === evidenceHash, 'Evidence file SHA-256 differs from the confirmed payout');
  }

  const tokenEvents = new ethers.Interface(['event Transfer(address indexed from,address indexed to,uint256 value)']);
  const transfers = receipt.logs.filter(log => log.address === tokenAddress)
    .map(log => tokenEvents.parseLog(log)).filter(event => event?.args.from === escrowAddress);
  const expected = new Map([[operator, operatorAmount], [payer, payerAmount]]);
  for (const event of transfers) {
    requireMatch(expected.get(event.args.to) === event.args.value && event.args.value > 0n, 'Unexpected token transfer');
    expected.delete(event.args.to);
  }
  requireMatch([...expected.values()].every(amount => amount === 0n), 'Confirmed payment did not transfer the expected amounts');
  console.log(JSON.stringify({
    orderId: orderId.toLowerCase(), chainId: config.chainId, escrow: escrowAddress, token: tokenAddress,
    transactionHash: receipt.hash, blockHash: block.hash, confirmations, gasUsed: receipt.gasUsed.toString(),
    outcome: beforeStart ? 'pre-start-refund' : action === 1n ? 'full-release' : 'cancellation-split',
    scopeHash: order.scopeHash, evidenceHash, revision: revision.toString(), payer, operator,
    operatorAmount: operatorAmount.toString(), payerAmount: payerAmount.toString()
  }, null, 2));
} finally {
  provider.destroy();
}

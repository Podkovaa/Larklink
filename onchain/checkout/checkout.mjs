import { payoutDomain, payoutMessage, payoutTypes } from './payout.mjs';

const $ = id => document.getElementById(id);
const ethers = globalThis.ethers;
const configResponse = await fetch('/config.json', { cache: 'no-store' });
if (!configResponse.ok) throw new Error('Checkout configuration is unavailable');
const config = await configResponse.json();
const states = ['Unknown order', 'Awaiting deposit', 'Funded', 'Work started', 'Cancellation requested', 'Settled', 'Refunded'];
const buttons = [...document.querySelectorAll('button')];
const display = (id, value) => { $(id).hidden = !value; };
const status = message => { $('status').textContent = message; };
const initialOrder = new URLSearchParams(location.search).get('order');
if (initialOrder && ethers.isHexString(initialOrder, 32)) $('order').value = initialOrder;

let signer;
let provider;
let busy = false;
let state;
let checkedHash;
let signed;
let fileCheck = 0;

function hash(input) {
  const value = input.trim();
  const normalized = value.startsWith('0x') ? value : '0x' + value;
  if (!ethers.isHexString(normalized, 32) || normalized === ethers.ZeroHash) throw new Error('Enter a nonzero 32-byte hash.');
  return normalized.toLowerCase();
}

function hours(id) {
  const value = Number($(id).value);
  if (!Number.isInteger(value) || value < 1 || value > 168) throw new Error('Enter between 1 and 168 hours.');
  return BigInt(value * 3600);
}

function describe(id, values) {
  const lines = Object.entries(values).flatMap(([label, value]) => {
    const term = document.createElement('dt');
    term.textContent = label;
    const detail = document.createElement('dd');
    detail.textContent = value;
    return [term, detail];
  });
  $(id).replaceChildren(...lines);
}

function clearApproval() {
  fileCheck++;
  checkedHash = undefined;
  signed = undefined;
  $('own-signature').value = '';
  $('payer-signature').value = '';
  $('evidence-file').value = '';
}

function formatAmount(amount) {
  return ethers.formatUnits(amount, 6) + ' mock USDT';
}

async function readOrder() {
  if (!signer) throw new Error('Connect a wallet first.');
  const chain = await window.ethereum.request({ method: 'eth_chainId' });
  const accounts = await window.ethereum.request({ method: 'eth_accounts' });
  if (BigInt(chain) !== BigInt(config.chainId)) throw new Error('Select the configured rehearsal network in your wallet.');
  const account = await signer.getAddress();
  if (accounts.length === 0 || ethers.getAddress(accounts[0]) !== account) throw new Error('Reconnect the selected wallet.');
  const id = hash($('order').value);
  const escrow = new ethers.Contract(config.escrow, config.escrowAbi, signer);
  const currency = new ethers.Contract(config.token, [
    'function decimals() view returns (uint8)',
    'function allowance(address owner,address spender) view returns (uint256)',
    'function approve(address spender,uint256 amount) returns (bool)',
  ], signer);
  const block = await provider.getBlock('latest');
  const at = { blockTag: block.number };
  const [order, payout, operator, token, decimals, allowance] = await Promise.all([
    escrow.orders(id, at), escrow.payouts(id, at), escrow.operator(at), escrow.token(at),
    currency.decimals(at), currency.allowance(account, config.escrow, at),
  ]);
  if (operator !== config.operator || token !== config.token || decimals !== 6n ||
      (order.state !== 0n && order.payer !== config.payer)) throw new Error('The escrow configuration does not match this rehearsal.');
  const domain = payoutDomain(config.chainId, config.escrow);
  const message = payoutMessage(payout);
  const digest = payout.revision ? ethers.TypedDataEncoder.hash(domain, payoutTypes, message) : undefined;
  if (state?.digest !== digest || state?.account !== account) clearApproval();
  state = { account, id, escrow, currency, order, payout, domain, message, digest, allowance, now: BigInt(block.timestamp) };
  return state;
}

function render() {
  const loaded = Boolean(state);
  const operator = state?.account === config.operator;
  const payer = state?.account === config.payer;
  const stage = Number(state?.order.state);
  const active = stage === 3 || stage === 4;
  const proposal = active && Boolean(state?.digest) && state.payout.expiresAt >= state.now;
  display('new-order', operator && !busy);
  display('terms', operator && loaded && stage === 0);
  display('approve', payer && stage === 1 && state.now <= state.order.fundBy && state.allowance !== state.order.amount);
  display('fund', payer && stage === 1 && state.now <= state.order.fundBy && state.allowance === state.order.amount);
  display('start', operator && stage === 2);
  display('refund', payer && stage === 2);
  display('cancel', (operator || payer) && stage === 3);
  display('payment', active);
  display('proposal', operator && active);
  display('split', stage === 4);
  display('approval', (operator || payer) && proposal);
  display('submission', operator);
  display('share', payer);
  $('evidence-label').textContent = stage === 4 ? 'Cancellation statement SHA-256' : 'Delivered manifest SHA-256';
  for (const button of buttons) button.disabled = busy;
  $('sign').disabled = busy || !proposal || checkedHash !== state?.payout.evidenceHash;
  $('settle').disabled = busy || !signed || signed.digest !== state?.digest;
  describe('details', loaded ? {
    State: states[stage], Payer: config.payer, Operator: config.operator,
    Network: config.chainId === 31337 ? 'Local Hardhat' : 'Sepolia',
    Escrow: config.escrow, Token: config.token,
    ...(stage ? { Deposit: formatAmount(state.order.amount), 'Signed scope SHA-256': state.order.scopeHash } : {}),
  } : {});
  describe('payout', proposal ? {
    Revision: state.payout.revision.toString(), 'To operator': formatAmount(state.payout.operatorAmount),
    'Refund to payer': formatAmount(state.payout.payerAmount),
    'Evidence SHA-256': state.payout.evidenceHash,
    'Approval expires': new Date(Number(state.payout.expiresAt) * 1000).toISOString(),
  } : {});
}

function action(id, perform) {
  $(id).addEventListener('click', async () => {
    if (busy) return;
    busy = true;
    render();
    try {
      await perform();
    } catch (error) {
      status(error.code === 'ACTION_REJECTED' || error.code === 4001
        ? 'Wallet action declined.' : error.reason || error.shortMessage || error.message);
    } finally {
      busy = false;
      render();
    }
  });
}

async function transaction(submit) {
  const order = await readOrder();
  const tx = await submit(order);
  status('Transaction submitted. Waiting for confirmation. ' + tx.hash);
  const receipt = await tx.wait(config.chainId === 31337 ? 1 : 3, 180_000);
  if (!receipt || receipt.status !== 1) throw new Error('Transaction not confirmed. Load current order status before retrying.');
  await readOrder();
  status('Transaction confirmed. ' + receipt.hash);
}

function disconnect() {
  state = undefined;
  signer = undefined;
  clearApproval();
  $('wallet').textContent = 'Wallet disconnected';
  status('Wallet account or network changed. Connect again to review the order.');
  render();
}

window.ethereum?.on?.('accountsChanged', disconnect);
window.ethereum?.on?.('chainChanged', disconnect);
window.ethereum?.on?.('disconnect', disconnect);
$('order').addEventListener('input', () => { state = undefined; clearApproval(); render(); });
$('evidence-file').addEventListener('change', async event => {
  const file = event.currentTarget.files[0];
  const digest = state?.digest;
  const check = ++fileCheck;
  checkedHash = undefined;
  render();
  if (!file || !digest) return;
  if (!globalThis.crypto?.subtle) { status('File verification requires HTTPS or localhost.'); return; }
  try {
    const bytes = await file.arrayBuffer();
    const result = ethers.hexlify(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)));
    if (state?.digest === digest && check === fileCheck) {
      checkedHash = result;
      status(result === state.payout.evidenceHash ? 'Evidence file verified.' : 'Evidence file differs from the proposal.');
      render();
    }
  } catch {
    status('The evidence file could not be read.');
  }
});

action('connect', async () => {
  if (!window.ethereum) throw new Error('Open this page in MetaMask or a compatible browser wallet.');
  provider = new ethers.BrowserProvider(window.ethereum, 'any', { cacheTimeout: -1 });
  await provider.send('eth_requestAccounts', []);
  if ((await provider.getNetwork()).chainId !== BigInt(config.chainId)) throw new Error('Switch your wallet to the configured rehearsal network.');
  signer = await provider.getSigner();
  $('wallet').textContent = await signer.getAddress();
  if ($('order').value) await readOrder();
  else if (await signer.getAddress() === config.operator) {
    $('order').value = ethers.hexlify(ethers.randomBytes(32));
    await readOrder();
  }
  status('Wallet connected.');
});
action('refresh', async () => { await readOrder(); status('Order loaded from the chain.'); });
action('new-order', async () => {
  $('order').value = ethers.hexlify(ethers.randomBytes(32));
  await readOrder();
});
action('open', () => transaction(({ escrow, id, now }) =>
  escrow.openOrder(id, config.payer, hash($('scope').value), ethers.parseUnits($('amount').value, 6), now + hours('funding-hours'))));
action('approve', () => transaction(({ currency, order, allowance }) => {
  if (order.state !== 1n) throw new Error('The order is no longer open.');
  return currency.approve(config.escrow, allowance === 0n ? order.amount : 0n);
}));
action('fund', () => transaction(({ escrow, id }) => escrow.fund(id)));
action('start', () => transaction(({ escrow, id }) => escrow.start(id)));
action('refund', () => transaction(({ escrow, id }) => escrow.refundBeforeStart(id)));
action('cancel', () => transaction(({ escrow, id }) => escrow.requestCancellation(id)));
action('propose', () => transaction(({ escrow, id, now, order }) =>
  escrow.proposePayout(id, hash($('evidence').value), order.state === 4n
    ? ethers.parseUnits($('operator-amount').value, 6) : order.amount, now + hours('expiry-hours'))));
action('sign', async () => {
  const { payout, now, digest, domain, message, account } = await readOrder();
  if (!digest || checkedHash !== payout.evidenceHash || payout.expiresAt < now) throw new Error('Verify the current evidence and approval deadline.');
  const signature = await signer.signTypedData(domain, payoutTypes, message);
  const latest = await readOrder();
  if (latest.digest !== digest || latest.account !== account) throw new Error('The proposal or wallet changed. Review it again.');
  if (ethers.verifyTypedData(domain, payoutTypes, message, signature) !== account) throw new Error('The signature does not match the connected wallet.');
  signed = { digest, signature };
  $('own-signature').value = signature;
  status('Approval signed. Funds move after the operator submits the payout.');
});
action('settle', () => transaction(({ escrow, id, domain, message, digest }) => {
  if (!signed || signed.digest !== digest) throw new Error('Sign the current proposal first.');
  const payerSignature = $('payer-signature').value.trim();
  if (ethers.verifyTypedData(domain, payoutTypes, message, payerSignature) !== config.payer) {
    throw new Error('The payer signature does not match the current proposal.');
  }
  return escrow.settle(id, payerSignature, signed.signature);
}));
render();

import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';

const require = createRequire(import.meta.url);
const ethers = require('ethers');
const [configPath, portText = '4330'] = process.argv.slice(2);
if (!configPath) throw new Error('Usage: node onchain/scripts/serve-df-checkout.mjs <deployment.json> [port]');
const port = Number(portText);
if (!Number.isInteger(port) || port < 0 || port > 65535) throw new Error('Invalid port');
const deployment = JSON.parse(await readFile(configPath, 'utf8'));
if (![31337, 11155111].includes(deployment.chainId)) throw new Error('Use a rehearsal chain');
const config = { chainId: deployment.chainId };
for (const key of ['token', 'escrow', 'operator', 'payer']) {
  config[key] = ethers.getAddress(deployment[key]);
  if (config[key] === ethers.ZeroAddress) throw new Error('Use deployed configuration addresses');
}
if (config.operator === config.payer) throw new Error('Use separate payer and operator wallets');
const checkoutFile = path => new URL('../checkout/' + path, import.meta.url);
const escrowArtifact = new URL('../artifacts/contracts/DFTokenEscrow.sol/DFTokenEscrow.json', import.meta.url);
config.escrowAbi = JSON.parse(await readFile(escrowArtifact, 'utf8')).abi;

const routes = new Map([
  ['/', ['text/html', await readFile(checkoutFile('index.html'))]],
  ['/checkout.css', ['text/css', await readFile(checkoutFile('checkout.css'))]],
  ['/checkout.mjs', ['text/javascript', await readFile(checkoutFile('checkout.mjs'))]],
  ['/payout.mjs', ['text/javascript', await readFile(checkoutFile('payout.mjs'))]],
  ['/ethers.js', ['text/javascript', await readFile(resolve(dirname(require.resolve('ethers')), '../dist/ethers.umd.min.js'))]],
  ['/config.json', ['application/json', JSON.stringify(config)]],
]);

const server = createServer((request, response) => {
  response.setHeader('Content-Security-Policy', "default-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'");
  response.setHeader('X-Content-Type-Options', 'nosniff');
  response.setHeader('Referrer-Policy', 'no-referrer');
  const route = routes.get(request.url?.split('?')[0]);
  if (request.method !== 'GET' || !route) {
    response.writeHead(404).end('Page not found');
    return;
  }
  const [type, body] = route;
  response.writeHead(200, { 'Content-Type': type + '; charset=utf-8', 'Cache-Control': 'no-store' }).end(body);
});
server.listen(port, '127.0.0.1', () => console.log('Token checkout rehearsal at http://127.0.0.1:' + server.address().port));

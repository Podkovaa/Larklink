const { ethers } = require('hardhat');
const { access, writeFile } = require('node:fs/promises');

async function main() {
  const { chainId } = await ethers.provider.getNetwork();
  if (chainId !== 31337n && chainId !== 11155111n) throw new Error('Use Hardhat or Sepolia');
  const configPath = process.env.LARKLINK_TOKEN_CONFIG;
  const expectedChain = process.env.LARKLINK_TOKEN_CHAIN_ID;
  if (!configPath || String(chainId) !== expectedChain) throw new Error('Set LARKLINK_TOKEN_CONFIG and the exact LARKLINK_TOKEN_CHAIN_ID');
  try {
    await access(configPath);
    throw new Error('Deployment configuration already exists');
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
  const [deployer, localPayer] = await ethers.getSigners();
  if (!deployer) throw new Error('Configure a test deployment signer');
  const operator = ethers.getAddress(process.env.LARKLINK_TOKEN_OPERATOR || deployer.address);
  const payer = ethers.getAddress(process.env.LARKLINK_TOKEN_PAYER || localPayer?.address || '');
  if (payer === operator || payer === ethers.ZeroAddress || operator === ethers.ZeroAddress) {
    throw new Error('Configure distinct test payer and operator addresses');
  }
  const token = await ethers.deployContract('MockUSDT', [ethers.parseUnits('1000', 6)]);
  const tokenReceipt = await token.deploymentTransaction().wait();
  const escrow = await ethers.deployContract('DFTokenEscrow', [token.target, operator]);
  const escrowReceipt = await escrow.deploymentTransaction().wait();
  const funding = await (await token.transfer(payer, ethers.parseUnits('100', 6))).wait();
  await writeFile(configPath, JSON.stringify({
    chainId: Number(chainId),
    token: token.target,
    escrow: escrow.target,
    operator,
    payer,
    deployBlock: escrowReceipt.blockNumber,
    transactions: { token: tokenReceipt.hash, escrow: escrowReceipt.hash, sampleFunding: funding.hash }
  }, null, 2) + '\n', { flag: 'wx' });
  console.log('Rehearsal configuration saved to', configPath);
}

main().catch(error => {
  console.error(error.shortMessage || error.message);
  process.exitCode = 1;
});

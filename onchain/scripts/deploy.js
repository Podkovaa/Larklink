require('dotenv').config();
const hre = require('hardhat');
const fs = require('fs');
const path = require('path');

// Expected Sepolia chain ID (11155111) – can be overridden via TARGET_CHAIN_ID env var.
const EXPECTED_CHAIN_ID = process.env.TARGET_CHAIN_ID ? Number(process.env.TARGET_CHAIN_ID) : 11155111;

async function deployContract(contractName) {
  const Factory = await hre.ethers.getContractFactory(contractName);
  const instance = await Factory.deploy();
  await instance.waitForDeployment();
  const receipt = await instance.deploymentTransaction().wait();
  console.log(`${contractName} deployed to: ${instance.target}`);
  console.log(`${contractName} deployment tx hash: ${receipt.transactionHash}`);
  return {instance, receipt};
}

async function main() {
  const { chainId } = await hre.ethers.provider.getNetwork(); // bigint
  const CHAIN_ID = Number(chainId);
  if (CHAIN_ID !== EXPECTED_CHAIN_ID) {
    throw new Error(`Unexpected chain ID ${CHAIN_ID}. Expected ${EXPECTED_CHAIN_ID}.`);
  }

  const args = process.argv.slice(2);

  // If called with the "recorder" flag, deploy only ReportRecorder.
  if (args.includes('recorder')) {
    const { instance, receipt } = await deployContract('ReportRecorder');
    const configPath = path.resolve(__dirname, '..', 'config', 'sepolia.json');
    const cfg = JSON.parse(fs.readFileSync(configPath, 'utf8'));
    cfg.reportRecorder = instance.target;
    cfg.reportRecorderTxHash = receipt.transactionHash;
    cfg.chainId = CHAIN_ID;
    fs.writeFileSync(configPath, JSON.stringify(cfg, null, 2));
    console.log('Updated config/sepolia.json with ReportRecorder address and tx hash');
    return;
  }

  // Default: deploy both RewardEscrow and ReportRecorder sequentially.
  const { instance: rewardEscrow, receipt: escrowReceipt } = await deployContract('RewardEscrow');
  const { instance: reportRecorder, receipt: recorderReceipt } = await deployContract('ReportRecorder');

  const configPath = path.resolve(__dirname, '..', 'config', 'sepolia.json');
  const cfg = JSON.parse(fs.readFileSync(configPath, 'utf8'));
  cfg.rewardEscrow = rewardEscrow.target;
  cfg.reportRecorder = reportRecorder.target;
  cfg.rewardEscrowTxHash = escrowReceipt.transactionHash;
  cfg.reportRecorderTxHash = recorderReceipt.transactionHash;
  cfg.chainId = CHAIN_ID;
  cfg.token = cfg.token || '0x0000000000000000000000000000000000000000';
  fs.writeFileSync(configPath, JSON.stringify(cfg, null, 2));
  console.log('Updated config/sepolia.json with contract addresses and tx hashes');
}

main()
  .then(() => process.exit(0))
  .catch(error => {
    console.error(error);
    process.exit(1);
  });

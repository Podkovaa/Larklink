require('dotenv').config();
const hre = require('hardhat');
const fs = require('fs');
const path = require('path');

async function main() {
  // Deploy RewardEscrow
  const RewardEscrow = await hre.ethers.getContractFactory('RewardEscrow');
  const rewardEscrow = await RewardEscrow.deploy();
  await rewardEscrow.waitForDeployment();
  console.log('RewardEscrow deployed to:', rewardEscrow.target);

  // Deploy ReportRecorder
  const ReportRecorder = await hre.ethers.getContractFactory('ReportRecorder');
  const reportRecorder = await ReportRecorder.deploy();
  await reportRecorder.waitForDeployment();
  console.log('ReportRecorder deployed to:', reportRecorder.target);

  // Write addresses to config file (replace placeholder values)
  const configPath = path.resolve(__dirname, '..', 'config', 'sepolia.json');
  const cfg = JSON.parse(fs.readFileSync(configPath, 'utf8'));
  cfg.rewardEscrow = rewardEscrow.target;
  cfg.reportRecorder = reportRecorder.target;
  // assume USDT token on Sepolia is already known – placeholder here
  cfg.token = cfg.token || '0x0000000000000000000000000000000000000000';
  fs.writeFileSync(configPath, JSON.stringify(cfg, null, 2));
  console.log('Updated config/sepolia.json with contract addresses');
}

main()
  .then(() => process.exit(0))
  .catch(error => {
    console.error(error);
    process.exit(1);
  });

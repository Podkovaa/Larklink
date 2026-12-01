require('dotenv').config();
const hre = require('hardhat');
const fs = require('fs');
const path = require('path');

// Expected chain ID (Sepolia = 11155111). Can be overridden via ENV.
const EXPECTED_CHAIN_ID = process.env.TARGET_CHAIN_ID ? parseInt(process.env.TARGET_CHAIN_ID) : 11155111;

async function deployContract(contractName) {
    const Factory = await hre.ethers.getContractFactory(contractName);
    const instance = await Factory.deploy();
    await instance.waitForDeployment();
    console.log(`${contractName} deployed to:`, instance.target);
    // Log transaction hash for auditability
    const receipt = await instance.deployTransaction.wait();
    console.log(`${contractName} deployment tx hash:`, receipt.transactionHash);
    return instance;
}

async function main() {
    const chainId = await hre.getChainId();
    if (chainId !== EXPECTED_CHAIN_ID) {
        throw new Error(`Unexpected chain ID ${chainId}. Expected ${EXPECTED_CHAIN_ID}. Abort deployment.`);
    }
    const args = process.argv.slice(2);
    // If script called with "recorder" only, deploy ReportRecorder alone.
    if (args.includes('recorder')) {
        const reportRecorder = await deployContract('ReportRecorder');
        // Update config for recorder only
        const configPath = path.resolve(__dirname, '..', 'config', 'sepolia.json');
        const cfg = JSON.parse(fs.readFileSync(configPath, 'utf8'));
        cfg.reportRecorder = reportRecorder.target;
        fs.writeFileSync(configPath, JSON.stringify(cfg, null, 2));
        console.log('Updated config/sepolia.json with ReportRecorder address');
        return;
    }
    // Default: deploy both contracts sequentially.
    const rewardEscrow = await deployContract('RewardEscrow');
    const reportRecorder = await deployContract('ReportRecorder');

    // Write both addresses to config file only after successful deployments.
    const configPath = path.resolve(__dirname, '..', 'config', 'sepolia.json');
    const cfg = JSON.parse(fs.readFileSync(configPath, 'utf8'));
    cfg.rewardEscrow = rewardEscrow.target;
    cfg.reportRecorder = reportRecorder.target;
    // placeholder token address if not set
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

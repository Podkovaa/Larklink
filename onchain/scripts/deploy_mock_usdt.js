const hre = require('hardhat');

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log('Deploying MockUSDT with account:', deployer.address);

  // 5 USDT total = 5_000_000 units (USDT has 6 decimals). We'll mint a large supply for testing.
  const initialSupply = hre.ethers.parseUnits('1000000', 6); // 1,000,000 USDT for the operator

  const MockUSDT = await hre.ethers.getContractFactory('MockUSDT');
  const mock = await MockUSDT.deploy(initialSupply);
  await mock.waitForDeployment();
  console.log('MockUSDT deployed to:', await mock.getAddress());
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

const { randomUUID } = require('node:crypto');
const fs = require('node:fs/promises');
const path = require('node:path');

if (require.main === module && !process.env.HARDHAT_CONFIG) {
  process.env.HARDHAT_CONFIG = path.resolve(__dirname, '..', 'hardhat.config.js');
}
const hre = require('hardhat');

const networks = { hardhat: 31337n, sepolia: 11155111n, mainnet: 1n };

async function writeConfig(file, config) {
  const temporary = file + '.' + randomUUID() + '.tmp';
  try {
    await fs.writeFile(temporary, JSON.stringify(config, null, 2) + '\n', { flag: 'wx' });
    await fs.rename(temporary, file);
  } catch (error) {
    await fs.rm(temporary, { force: true });
    throw error;
  }
}

async function deploy(mode = 'recorder', targetChainId = process.env.TARGET_CHAIN_ID) {
  if (mode !== 'recorder' && mode !== 'all') throw new Error('Expected recorder or all');
  const network = hre.network.name;
  if (!Object.hasOwn(networks, network)) throw new Error('Unsupported deployment network: ' + network);

  const expected = networks[network];
  if (targetChainId !== undefined && (!/^\d+$/.test(targetChainId) || BigInt(targetChainId) !== expected)) {
    throw new Error('TARGET_CHAIN_ID does not match selected network ' + network + ' (' + expected + ')');
  }
  const { chainId } = await hre.ethers.provider.getNetwork();
  if (chainId !== expected) throw new Error('Unexpected chain ID ' + chainId + '. Expected ' + expected + '.');

  const configPath = network === 'hardhat'
    ? path.join(hre.config.paths.artifacts, 'deployments', 'hardhat.json')
    : path.resolve(__dirname, '..', 'config', network + '.json');
  let config = { network, chainId: Number(chainId) };
  try {
    const previous = JSON.parse(await fs.readFile(configPath, 'utf8'));
    if (previous.network !== network || previous.chainId !== Number(chainId)) {
      throw new Error('Deployment config belongs to another network: ' + configPath);
    }
    if (network !== 'hardhat') config = previous;
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }

  await hre.run('compile', { force: true });
  await fs.mkdir(path.dirname(configPath), { recursive: true });
  const contracts = mode === 'all' ? ['RewardEscrow', 'ReportRecorder'] : ['ReportRecorder'];
  for (const name of contracts) {
    const factory = await hre.ethers.getContractFactory(name);
    const instance = await factory.deploy();
    const address = await instance.getAddress();
    const receipt = await instance.deploymentTransaction().wait();
    if (receipt?.status !== 1 || receipt.contractAddress !== address || !/^0x[a-f0-9]{64}$/i.test(receipt.hash ?? '')) {
      throw new Error(name + ' did not produce a successful deployment receipt');
    }
    const key = name[0].toLowerCase() + name.slice(1);
    config[key] = address;
    config[key + 'TxHash'] = receipt.hash;
    await writeConfig(configPath, config);
    console.log(name + ' deployed to ' + address + ' in ' + receipt.hash);
  }
  console.log('Saved deployment receipt to ' + configPath);
  return { configPath, config };
}

if (require.main === module) {
  const args = process.argv.slice(2);
  if (args.length > 1) {
    console.error('Usage: node scripts/deploy.js [recorder|all]');
    process.exitCode = 1;
  } else {
    deploy(args[0]).catch(error => {
      console.error(error.message);
      process.exitCode = 1;
    });
  }
}

module.exports = { deploy };

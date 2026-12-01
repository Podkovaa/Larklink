import { ETH_USD } from '../m0/policy.mjs';
import { RPC_URL } from '../m0/rpc.mjs';

const network = Object.freeze({
  1: Object.freeze({ name: 'Ethereum Mainnet', rpcUrl: RPC_URL,
    metadata: 'https://reference-data-directory.vercel.app/feeds-mainnet.json' }),
  42161: Object.freeze({ name: 'Arbitrum One', rpcUrl: 'https://arb1.arbitrum.io/rpc',
    metadata: 'https://reference-data-directory.vercel.app/feeds-ethereum-mainnet-arbitrum-1.json',
    sequencerProxy: '0xFdB631F5EE196F0ed6FAa767959853A9F217697D' }),
});

function feed(feedId, asset, proxy, chainId, heartbeatSec, deviationPercent) {
  return Object.freeze({
    feedId, chainId, proxy, decimals: 8, unit: 'USD/' + asset, heartbeatSec, deviationPercent,
    network: network[chainId].name, metadataSource: network[chainId].metadata,
    metadataCheckedAt: '2026-12-01T02:42:51Z',
  });
}

const feeds = [
  feed(ETH_USD.feedId, 'ETH', ETH_USD.proxy, 1, 3600, 0.5),
  feed('BTC-USD-ETHEREUM', 'BTC', '0xF4030086522a5bEEa4988F8cA5B36dbC97BeE88c', 1, 3600, 0.5),
  feed('LINK-USD-ETHEREUM', 'LINK', '0x2c1d072e956AFFC0D435Cb7AC38EF18d24d9127c', 1, 3600, 0.5),
  feed('ETH-USD-ARBITRUM', 'ETH', '0x639Fe6ab55C921f74e7fac1ee960C0B6293ba612', 42161, 1755, 0.05),
];
const byId = new Map(feeds.map(entry => [entry.feedId, entry]));

export const getFeed = id => byId.get(id);
export const getNetwork = chainId => network[chainId];
export const listFeeds = () => feeds.map(entry => ({
  ...entry, sequencerProxy: network[entry.chainId].sequencerProxy ?? null,
}));

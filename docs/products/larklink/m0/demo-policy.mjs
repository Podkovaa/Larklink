import { ETH_USD } from './policy.mjs';

export const demoPolicy = Object.freeze({
  ...ETH_USD,
  policyId: 'ETH-USD-M0-INTERNAL',
  policyVersion: '1',
  rpcHost: 'ethereum-rpc.publicnode.com',
  metadataSource: 'https://reference-data-directory.vercel.app/feeds-mainnet.json',
  metadataCheckedAt: '2026-12-01T01:32:13Z',
  heartbeatSec: 3_600,
  deviationPercent: 0.5,
  graceSec: 3_600,
  businessMaxSec: 7_200,
  approvedBy: 'Founder',
  approvalRef: 'artifacts/product/2026-12-01_LARKLINK_M0_APPROVAL.md',
});

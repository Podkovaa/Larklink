import { evaluate, validTimestamp, utc } from '../m0/policy.mjs';
import { readEvmFeed } from '../m0/rpc.mjs';
import { getFeed, getNetwork } from './catalog.mjs';

const intBetween = (value, min, max) => Number.isSafeInteger(value) && value >= min && value <= max;
const seconds = value => intBetween(value, 1, 31_536_000);
const address = value => typeof value === 'string' && /^0x[0-9a-f]{40}$/i.test(value);
const decimal = value => typeof value === 'string' && value.length <= 80 && /^\d+(?:\.\d+)?$/.test(value);
const object = (value, keys) => value && typeof value === 'object' && !Array.isArray(value) &&
  Object.keys(value).every(key => keys.includes(key));

function integerPrice(value, scale) {
  const [units, fraction = ''] = value.split('.');
  return BigInt(units + fraction.padEnd(scale, '0'));
}
function comparePrice(first, second) {
  const scale = Math.max(first.split('.')[1]?.length ?? 0, second.split('.')[1]?.length ?? 0);
  const left = integerPrice(first, scale);
  const right = integerPrice(second, scale);
  return left < right ? -1 : left > right ? 1 : 0;
}

function validateRow(kind, row) {
  const integration = kind === 'integration';
  const fields = integration ? ['feedId','expected','sequencer'] : ['feedId','maxAgeSec','sequencer'];
  if (!object(row, fields)) return { invalid: 'invalid_fields' };
  const feed = getFeed(row.feedId);
  if (!feed) return { invalid: 'unknown_feed' };
  const network = getNetwork(feed.chainId);
  const expected = row.expected;
  if (integration && (!object(expected, ['chainId','proxy','decimals','unit','maxAgeSec','minPrice','maxPrice']) ||
      !intBetween(expected.chainId, 1, Number.MAX_SAFE_INTEGER) || !address(expected.proxy) ||
      !intBetween(expected.decimals, 0, 255) || typeof expected.unit !== 'string' || !expected.unit.trim() ||
      !seconds(expected.maxAgeSec) || !decimal(expected.minPrice) || !decimal(expected.maxPrice) ||
      comparePrice(expected.minPrice, expected.maxPrice) > 0 || comparePrice(expected.maxPrice, '0') <= 0)) {
    return { invalid: 'invalid_expected_policy', feed };
  }
  if (!integration && row.maxAgeSec !== undefined && !seconds(row.maxAgeSec)) {
    return { invalid: 'invalid_max_age', feed };
  }
  let sequencer;
  if (network.sequencerProxy) {
    sequencer = row.sequencer === undefined && !integration ? { gracePeriodSec: 3600, maxBlockAgeSec: 120 } : row.sequencer;
    if (!object(sequencer, ['gracePeriodSec','maxBlockAgeSec']) ||
        !seconds(sequencer.gracePeriodSec) || !seconds(sequencer.maxBlockAgeSec)) {
      return { invalid: 'invalid_sequencer_policy', feed };
    }
  } else if (row.sequencer !== undefined) {
    return { invalid: 'sequencer_not_applicable', feed };
  }
  return { feed, network, expected, sequencer, maxAgeSec: expected?.maxAgeSec ?? row.maxAgeSec ?? feed.heartbeatSec };
}

function checkSequence(source, clock, policy) {
  const start = Number(source.sequencer?.startedAtRaw);
  const blockTimeValue = source.block?.timestamp;
  const blockTime = blockTimeValue ? Number(BigInt(blockTimeValue)) : null;
  const answer = source.sequencer?.answer;
  if (!validTimestamp(clock) || !validTimestamp(blockTime) || blockTime > clock ||
      !validTimestamp(start) || start > blockTime || !['0','1'].includes(answer)) {
    return { status: 'invalid_data', reasonCode: 'sequencer_data_invalid' };
  }
  const secondsSinceChange = blockTime - start;
  const assessment = { answer, startedAt: utc(start), blockTime: utc(blockTime), secondsSinceChange, ...policy };
  if (answer === '1') return { ...assessment, status: 'blocked', reasonCode: 'sequencer_down' };
  if (clock - blockTime > policy.maxBlockAgeSec) return { ...assessment, status: 'blocked', reasonCode: 'sequencer_block_stale' };
  if (secondsSinceChange <= policy.gracePeriodSec) return { ...assessment, status: 'blocked', reasonCode: 'sequencer_grace_period' };
  return { ...assessment, status: 'passed', reasonCode: null };
}

async function checkRow(kind, row, index, options) {
  const input = validateRow(kind, row);
  const feed = input.feed;
  const base = { index, feedId: feed?.feedId ?? null };
  if (input.invalid) return { ...base, status: 'invalid_input', reasonCode: input.invalid, usable: false };
  const { expected, network, maxAgeSec, sequencer } = input;
  const context = { ...base, chainId: feed.chainId, proxy: feed.proxy, expectedDecimals: feed.decimals,
    unit: feed.unit, maxAgeSec, ...(expected ? { priceBounds: { min: expected.minPrice, max: expected.maxPrice } } : {}) };
  if (expected) {
    const fields = ['chainId','proxy','decimals','unit'];
    const differences = fields.filter(field => field === 'proxy'
      ? expected.proxy.toLowerCase() !== feed.proxy.toLowerCase() : expected[field] !== feed[field]);
    if (differences.length) return { ...context, status: 'config_mismatch',
      reasonCode: 'integration_metadata_mismatch', differences, usable: false };
  }
  const source = await readEvmFeed({ ...feed, maxAgeSec }, { rpcUrl: network.rpcUrl,
    fetchRpc: options.fetchRpc, timeoutMs: options.timeoutMs, sequencerProxy: network.sequencerProxy });
  const now = options.clock();
  const result = evaluate({ ...feed, maxAgeSec }, source, now);
  const observed = { ...context, observedChainId: source.chainId, observedDecimals: source.decimals,
    block: source.block, observedAt: validTimestamp(now) ? utc(now) : null, observation: result.observation,
    feedStatus: result.observationResult, sequencer: { status: sequencer ? 'not_checked' : 'not_applicable' } };
  if (sequencer && source.sequencer && !source.error) observed.sequencer = checkSequence(source, now, sequencer);
  if (result.observationResult !== 'meets_policy') return { ...observed,
    status: result.observationResult ?? result.runStatus, reasonCode: result.reasonCode, usable: false };
  if (sequencer) {
    if (observed.sequencer.status !== 'passed') return { ...observed, status: observed.sequencer.status,
      reasonCode: observed.sequencer.reasonCode, usable: false };
  }
  if (expected && (comparePrice(result.observation.price, expected.minPrice) < 0 ||
      comparePrice(result.observation.price, expected.maxPrice) > 0)) {
    return { ...observed, status: 'blocked', reasonCode: 'price_out_of_bounds', usable: false };
  }
  return { ...observed, status: 'meets_policy', reasonCode: null, usable: true };
}

export async function checkBatch(kind, input, options = {}) {
  const field = kind === 'health' ? 'feeds' : 'checks';
  if (!['health','integration'].includes(kind) || !object(input, [field]) ||
      !Array.isArray(input[field]) || !intBetween(input[field].length, 1, 50)) {
    throw new Error('Expected 1 to 50 rows in "' + field + '"');
  }
  const results = [];
  const runtime = { clock: () => Math.floor(Date.now() / 1000), ...options };
  for (const [index, row] of input[field].entries()) results.push(await checkRow(kind, row, index + 1, runtime));
  const summary = { total: results.length, usable: results.filter(result => result.usable).length,
    invalid: results.filter(result => result.status === 'invalid_input').length };
  return { schemaVersion: 1, mode: kind, summary, results };
}

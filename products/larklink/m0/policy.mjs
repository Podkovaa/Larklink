const textPresent = value => typeof value === 'string' && value.trim().length > 0;
const positiveInt = value => Number.isSafeInteger(value) && value > 0;
const address = value => typeof value === 'string' && /^0x[0-9a-f]{40}$/i.test(value);
export const validTimestamp = value => positiveInt(value) && value <= 8_640_000_000_000;
export const utc = seconds => new Date(seconds * 1000).toISOString();

export const ETH_USD = Object.freeze({
  feedId: 'ETH-USD-ETHEREUM', feedVersion: '0.2', chainId: 1,
  proxy: '0x5f4eC3Df9cbd43714FE2740f5E3616155c5b8419', decimals: 8, unit: 'USD/ETH',
});

export function preparePolicy(input) {
  const ready = input && textPresent(input.policyId) && textPresent(input.policyVersion) &&
    input.feedId === ETH_USD.feedId && input.feedVersion === ETH_USD.feedVersion &&
    input.chainId === ETH_USD.chainId && input.decimals === ETH_USD.decimals &&
    input.unit === ETH_USD.unit && address(input.proxy) &&
    input.proxy.toLowerCase() === ETH_USD.proxy.toLowerCase() &&
    textPresent(input.rpcHost) && textPresent(input.metadataSource) &&
    validTimestamp(Date.parse(input.metadataCheckedAt) / 1000) &&
    Number.isFinite(input.deviationPercent) && input.deviationPercent > 0 &&
    positiveInt(input.heartbeatSec) && Number.isSafeInteger(input.graceSec) && input.graceSec >= 0 &&
    Number.isSafeInteger(input.heartbeatSec + input.graceSec) && positiveInt(input.businessMaxSec) &&
    textPresent(input.approvedBy) && textPresent(input.approvalRef);
  if (!ready) throw new Error('Policy incomplete or unapproved: request needs input');
  return Object.freeze({
    ...input, maxAgeSec: Math.min(input.heartbeatSec + input.graceSec, input.businessMaxSec),
  });
}

const result = (runStatus, observationResult, reasonCode, observation = null) =>
  ({ runStatus, observationResult, reasonCode, observation, reviewStatus: 'pending_review' });
export const systemError = reason => result('system_error', null, reason);
const mismatch = reason => result('completed', 'config_mismatch', reason);
const invalid = reason => result('completed', 'invalid_data', reason);

function formatPrice(answer, decimals) {
  const digits = answer.toString().padStart(decimals + 1, '0');
  const fraction = digits.slice(-decimals).replace(/0+$/, '');
  return fraction ? digits.slice(0, -decimals) + '.' + fraction : digits.slice(0, -decimals);
}

export function evaluate(policy, source, observedAt) {
  if (source.chainId != null && source.chainId !== policy.chainId) return mismatch('chain_mismatch');
  if (address(source.proxy) && source.proxy.toLowerCase() !== policy.proxy.toLowerCase()) {
    return mismatch('proxy_mismatch');
  }
  if (source.error) return result('system_error', 'unreadable', source.error);
  if (source.decimals != null && source.decimals !== policy.decimals) return mismatch('decimals_mismatch');
  if (!address(source.proxy) || source.chainId == null || source.decimals == null ||
      typeof source.roundId !== 'string' || !/^\d+$/.test(source.roundId) ||
      typeof source.answer !== 'string' || !/^-?\d+$/.test(source.answer) || source.updatedAt == null) {
    return invalid('missing_feed_field');
  }
  const answer = BigInt(source.answer);
  if (answer <= 0n) return invalid('non_positive_answer');
  if (!validTimestamp(source.updatedAt)) return invalid('invalid_updated_at');
  if (!validTimestamp(observedAt)) return systemError('observation_clock_unavailable');
  if (source.updatedAt > observedAt) return invalid('invalid_updated_at');
  const ageSec = observedAt - source.updatedAt;
  const stale = ageSec > policy.maxAgeSec;
  return result('completed', stale ? 'stale' : 'meets_policy', stale ? 'max_age_exceeded' : null, {
    chainId: source.chainId, proxy: source.proxy, unit: policy.unit, answer: source.answer,
    decimals: source.decimals, price: formatPrice(answer, source.decimals), roundId: source.roundId,
    updatedAt: utc(source.updatedAt), observedAt: utc(observedAt), ageSec, maxAgeSec: policy.maxAgeSec,
  });
}

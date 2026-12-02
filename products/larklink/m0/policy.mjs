const textPresent = value => typeof value === 'string' && value.trim().length > 0;
const positiveInt = value => Number.isSafeInteger(value) && value > 0;
const address = value => typeof value === 'string' && /^0x[0-9a-f]{40}$/i.test(value);
export const validTimestamp = value => positiveInt(value) && value <= 8_640_000_000_000;
export const utc = seconds => new Date(seconds * 1000).toISOString();

export const ETH_USD = Object.freeze({
  feedId: 'ETH-USD-ETHEREUM', feedVersion: '0.2', chainId: 1,
  proxy: '0x5f4eC3Df9cbd43714FE2740f5E3616155c5b8419', decimals: 8, unit: 'USD/ETH',
});

/**
 * Validate and prepare a policy configuration.
 *
 * @param {Object} input - Raw policy object supplied by the caller.
 * @returns {Object} Immutable policy enriched with `maxAgeSec`.
 * @throws {Error} If any required field is missing or malformed, with a message indicating the problematic field.
 */
export function preparePolicy(input) {
  const ensure = (cond, field, msg) => {
    if (!cond) throw new Error(`Policy incomplete or unapproved: request needs input (${field} ${msg})`);
  };
  // Basic object check
  ensure(input && typeof input === 'object', 'input', 'must be a non‑null object');
  // Required string fields
  ensure(textPresent(input.policyId), 'policyId', 'is required and must be non‑empty');
  ensure(textPresent(input.policyVersion), 'policyVersion', 'is required and must be non‑empty');
  // Feed identity must match the hard‑coded ETH‑USD feed
  ensure(input.feedId === ETH_USD.feedId, 'feedId', `must be ${ETH_USD.feedId}`);
  ensure(input.feedVersion === ETH_USD.feedVersion, 'feedVersion', `must be ${ETH_USD.feedVersion}`);
  // Chain and numeric parameters
  ensure(input.chainId === ETH_USD.chainId, 'chainId', `must be ${ETH_USD.chainId}`);
  ensure(input.decimals === ETH_USD.decimals, 'decimals', `must be ${ETH_USD.decimals}`);
  ensure(input.unit === ETH_USD.unit, 'unit', `must be ${ETH_USD.unit}`);
  // Proxy address validation
  ensure(address(input.proxy), 'proxy', 'must be a valid 0x address');
  ensure(input.proxy.toLowerCase() === ETH_USD.proxy.toLowerCase(), 'proxy', `must match ${ETH_USD.proxy}`);
  // RPC host and metadata source
  ensure(textPresent(input.rpcHost), 'rpcHost', 'is required');
  ensure(textPresent(input.metadataSource), 'metadataSource', 'is required');
  // Timestamp validation
  const ts = Date.parse(input.metadataCheckedAt);
  ensure(!Number.isNaN(ts) && validTimestamp(ts / 1000), 'metadataCheckedAt', 'must be a valid ISO timestamp within allowed range');
  // Numeric configuration
  ensure(Number.isFinite(input.deviationPercent) && input.deviationPercent > 0, 'deviationPercent', 'must be a positive number');
  ensure(positiveInt(input.heartbeatSec), 'heartbeatSec', 'must be a positive integer');
  ensure(Number.isSafeInteger(input.graceSec) && input.graceSec >= 0, 'graceSec', 'must be a non‑negative integer');
  ensure(Number.isSafeInteger(input.heartbeatSec + input.graceSec), 'heartbeatSec+graceSec', 'sum must be a safe integer');
  ensure(positiveInt(input.businessMaxSec), 'businessMaxSec', 'must be a positive integer');
  // Approval metadata
  ensure(textPresent(input.approvedBy), 'approvedBy', 'is required');
  ensure(textPresent(input.approvalRef), 'approvalRef', 'is required');

  // All checks passed – return immutable policy with computed maxAgeSec
  return Object.freeze({
    ...input,
    maxAgeSec: Math.min(input.heartbeatSec + input.graceSec, input.businessMaxSec),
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

/**
 * Evaluate a feed observation against a policy.
 *
 * @param {Object} policy - Validated policy object (output of {@link preparePolicy}).
 * @param {Object} source - Raw feed data obtained from RPC.
 * @param {number} observedAt - Epoch seconds when the observation was taken.
 * @returns {Object} Result object containing runStatus, observationResult, reasonCode and optional observation details.
 */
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

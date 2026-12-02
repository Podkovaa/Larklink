import { preparePolicy } from '../m0/policy.mjs';
import { RPC_URL } from '../m0/rpc.mjs';

const requiredIntake = [
  'contactRole', 'contactChannel', 'purpose', 'scope', 'deliverable', 'recipient', 'assignee', 'approvalRef',
  'stagingFlow', 'appVersion', 'environmentRef', 'clientEngineer', 'caseMatrixRef', 'retentionRef',
];
const policyFields = [
  'feedId', 'feedVersion', 'chainId', 'proxy', 'decimals', 'unit', 'policyId', 'policyVersion',
  'rpcHost', 'metadataSource', 'metadataCheckedAt', 'heartbeatSec', 'deviationPercent', 'graceSec',
  'businessMaxSec', 'approvedBy', 'approvalRef',
];
const completeString = (value, max) =>
  typeof value === 'string' && value.length <= max && value.length > 0 &&
  value === value.trim() && !/[\u0000-\u001f\u007f]/.test(value);

function checkShape(value, allowed, name) {
  if (!value || typeof value !== 'object' || Array.isArray(value) ||
      Object.keys(value).some(key => !allowed.includes(key))) {
    throw new Error('Invalid fields in ' + name);
  }
}

export function parseStagingRequest(data, operator) {
  checkShape(data, ['id', 'customer', 'intake', 'policy'], 'staging request');
  if (![data.id, data.customer, operator].every(value => completeString(value, 128))) {
    throw new Error('Request ID, customer ID and operator are required');
  }
  checkShape(data.intake, requiredIntake, 'staging intake');
  for (const field of requiredIntake) {
    if (!completeString(data.intake[field], 500)) throw new Error('Missing or invalid staging intake field: ' + field);
  }
  checkShape(data.policy, policyFields, 'staging policy');
  for (const field of ['policyId', 'policyVersion', 'approvedBy', 'approvalRef']) {
    if (!completeString(data.policy[field], 128)) throw new Error('Missing or invalid policy field: ' + field);
  }
  let metadata;
  try {
    metadata = new URL(data.policy.metadataSource);
  } catch {
    throw new Error('A public HTTPS metadata source is required');
  }
  if (metadata.protocol !== 'https:' || metadata.username || metadata.password ||
      metadata.search || metadata.hash) throw new Error('A public HTTPS metadata source is required');
  if (typeof data.policy.metadataCheckedAt !== 'string' ||
      !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.000)?Z$/.test(data.policy.metadataCheckedAt)) {
    throw new Error('The metadata lookup time must be recorded in UTC');
  }
  if (data.policy.rpcHost !== new URL(RPC_URL).hostname) throw new Error('RPC is outside the approved pilot registry');
  const policy = preparePolicy(data.policy);
  return { id: data.id, customer: data.customer, operator, intake: data.intake, policy };
}

/** @param {unknown} value */
export function attestationInput(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Invalid DF attestation input');
  const fields = /** @type {Record<string, unknown>} */ (value);
  const keys = Object.keys(fields).sort();
  if (keys.length !== 2 || keys[0] !== 'manifestHash' || keys[1] !== 'reportId' ||
      !isWord(fields.reportId) || !isWord(fields.manifestHash)) {
    throw new Error('Invalid DF attestation ID or SHA-256');
  }
  return { reportId: fields.reportId.toLowerCase(), manifestHash: fields.manifestHash.toLowerCase() };
}

/** @param {unknown} value @returns {value is string} */
function isWord(value) {
  return typeof value === 'string' && /^0x[0-9a-f]{64}$/i.test(value) && !/^0x0{64}$/i.test(value);
}

/** ABI encoding of two bytes32 values. @param {unknown} value @returns {string} */
export function encodeAttestation(value) {
  const { reportId, manifestHash } = attestationInput(value);
  return reportId + manifestHash.slice(2);
}

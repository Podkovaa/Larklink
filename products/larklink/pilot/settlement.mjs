import { createHmac, timingSafeEqual } from 'node:crypto';

export function settlementKey() {
  const value = process.env.LARKLINK_SETTLEMENT_KEY;
  return /^[A-Za-z0-9_-]{43}$/.test(value ?? '') ? Buffer.from(value, 'base64url') : null;
}

export function settlementFields(request, report) {
  return [request.id, request.pilot.order_id, request.revision, report.version, report.json_sha256];
}

export function signSettlement(key, fields) {
  return createHmac('sha256', key).update(JSON.stringify(fields)).digest('hex');
}

export function verifySettlement(key, fields, signature) {
  return Boolean(key && /^[a-f0-9]{64}$/.test(signature ?? '') && timingSafeEqual(
    Buffer.from(signSettlement(key, fields), 'hex'), Buffer.from(signature, 'hex')));
}

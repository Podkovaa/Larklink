const endpoint = '/v1/feed-checks';
const runIdPattern = /^LC-[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/;
const idempotencyPattern = /^[A-Za-z0-9._-]{1,128}$/;
const delay = milliseconds => new Promise(resolve => setTimeout(resolve, milliseconds));
const validId = value => typeof value === 'string' && value.trim().length > 0 && value.length <= 128;
const integer = (value, min, max) => Number.isSafeInteger(value) && value >= min && value <= max;

export class FeedApiError extends Error {
  constructor(code, { status = null, runId = null } = {}) {
    super(code);
    this.code = code;
    this.status = status;
    this.runId = runId;
  }
}

export function createFeedCheckClient(config, { apiKey, fetchImpl = fetch } = {}) {
  const base = new URL(config.apiBaseUrl);
  const testHttp = config.environment === 'local-rehearsal' && base.protocol === 'http:' && base.hostname === '127.0.0.1';
  if (!(base.protocol === 'https:' || testHttp) || base.username || base.password ||
      base.pathname !== '/' || base.href !== base.origin + '/') {
    throw new Error('Use an HTTPS origin, or an explicit local rehearsal origin');
  }
  if (!['staging', 'local-rehearsal'].includes(config.environment) ||
      ![config.requestId, config.policyId, config.policyVersion].every(validId) ||
      typeof apiKey !== 'string' || !/^[A-Za-z0-9_-]{43}$/.test(apiKey) ||
      !integer(config.pollIntervalMs, 2_000, 60_000) ||
      !integer(config.operationTimeoutMs, config.pollIntervalMs + 1, 600_000) ||
      !integer(config.requestTimeoutMs, 1, config.operationTimeoutMs) || !integer(config.maxPostAttempts, 1, 5)) {
    throw new Error('Missing or invalid staging client setting');
  }
  const { requestId, policyId, policyVersion, pollIntervalMs, operationTimeoutMs, requestTimeoutMs, maxPostAttempts } = config;
  const authorization = 'Bearer ' + apiKey;
  const deadline = () => performance.now() + operationTimeoutMs;
  const invalidResponse = () => new FeedApiError('invalid_response');

  async function call(route, options, end) {
    const remaining = Math.ceil(end - performance.now());
    if (remaining <= 0) throw new FeedApiError('deadline_exceeded');
    let response;
    try {
      response = await fetchImpl(base.origin + route, {
        method: options.method, body: options.body,
        headers: { authorization, ...options.headers }, redirect: 'error', cache: 'no-store',
        signal: AbortSignal.timeout(Math.min(requestTimeoutMs, remaining)),
      });
    } catch {
      throw new FeedApiError('transport_error');
    }
    if (response.status === 503) {
      await response.body?.cancel().catch(() => {});
      throw new FeedApiError('service_unavailable', { status: 503 });
    }
    let body;
    try {
      body = await response.json();
    } catch (error) {
      if (error.name === 'AbortError' || error.name === 'TimeoutError') throw new FeedApiError('transport_error');
      throw invalidResponse();
    }
    if (!response.ok) {
      const code = body?.error?.code;
      throw new FeedApiError(typeof code === 'string' && /^[a-z_]{1,50}$/.test(code) ? code : 'http_error',
        { status: response.status });
    }
    return { response, body };
  }

  function verifyRun(body, expected = body?.runId) {
    if (!runIdPattern.test(expected) || body?.runId !== expected || body.requestId !== requestId ||
        body.policyId !== policyId || body.policyVersion !== policyVersion ||
        !['running', 'completed', 'system_error'].includes(body.runStatus)) throw invalidResponse();
  }

  async function submit(idempotencyKey, { retryOfRunId, end = deadline() } = {}) {
    if (typeof idempotencyKey !== 'string' || !idempotencyPattern.test(idempotencyKey) ||
        (retryOfRunId !== undefined && (typeof retryOfRunId !== 'string' || !runIdPattern.test(retryOfRunId)))) {
      throw new FeedApiError('invalid_input');
    }
    const body = JSON.stringify({ requestId, policyId, policyVersion, retryOfRunId });
    for (let attempt = 1; attempt <= maxPostAttempts; attempt++) {
      try {
        const reply = await call(endpoint, { method: 'POST', body, headers: {
          'content-type': 'application/json', 'idempotency-key': idempotencyKey,
        } }, end);
        if (reply.response.status !== 202) throw invalidResponse();
        verifyRun(reply.body);
        if (reply.response.headers.get('location') !== endpoint + '/' + reply.body.runId) throw invalidResponse();
        return reply.body;
      } catch (error) {
        if (attempt === maxPostAttempts || !['transport_error', 'service_unavailable'].includes(error.code) ||
            performance.now() + pollIntervalMs >= end) throw error;
        await delay(pollIntervalMs);
      }
    }
  }

  async function get(runId, end = deadline()) {
    if (typeof runId !== 'string' || !runIdPattern.test(runId)) throw new FeedApiError('invalid_input');
    const reply = await call(endpoint + '/' + runId, { method: 'GET' }, end);
    if (reply.response.status !== 200) throw invalidResponse();
    verifyRun(reply.body, runId);
    return reply.body;
  }

  async function wait(runId, end = deadline()) {
    if (typeof runId !== 'string' || !runIdPattern.test(runId)) throw new FeedApiError('invalid_input');
    while (performance.now() + pollIntervalMs < end) {
      await delay(pollIntervalMs);
      try {
        const current = await get(runId, end);
        if (current.runStatus !== 'running') return current;
      } catch (error) {
        if (!['transport_error', 'service_unavailable', 'deadline_exceeded'].includes(error.code)) throw error;
      }
    }
    throw new FeedApiError('deadline_exceeded', { runId });
  }

  async function check(idempotencyKey, { retryOfRunId, onAccepted } = {}) {
    const end = deadline();
    const accepted = await submit(idempotencyKey, { retryOfRunId, end });
    await onAccepted?.(accepted.runId);
    return wait(accepted.runId, end);
  }
  return { submit, get, wait, check };
}

export function decideFeedUse(result) {
  const observation = result?.observation;
  if (result?.runStatus === 'completed' && result.observationResult === 'meets_policy' &&
      typeof observation?.price === 'string' && /^\d+(?:\.\d+)?$/.test(observation.price) &&
      /[1-9]/.test(observation.price) && typeof observation.observedAt === 'string' &&
      Number.isFinite(Date.parse(observation.observedAt)) &&
      Number.isSafeInteger(observation.ageSec) && observation.ageSec >= 0 &&
      Number.isSafeInteger(observation.maxAgeSec) && observation.ageSec <= observation.maxAgeSec) {
    return { action: 'proceed', price: observation.price, observedAt: observation.observedAt };
  }
  return { action: 'needs_review', code: result?.reasonCode ?? 'unconfirmed_price' };
}

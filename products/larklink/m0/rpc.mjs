const word = /^[0-9a-f]{64}$/i;
const blockHash = /^0x[0-9a-f]{64}$/i;
const quantity = /^0x(?:0|[1-9a-f][0-9a-f]*)$/i;
const selectors = { decimals: '0x313ce567', round: '0xfeaf968c' };
export const RPC_URL = 'https://ethereum-rpc.publicnode.com';

class ReadError extends Error {
  constructor(reason, unsupportedBlockHash = false) {
    super(reason);
    this.unsupportedBlockHash = unsupportedBlockHash;
  }
}

function cleanResult(method, value, blockClock) {
  if (method === 'eth_getBlockByNumber' && value && typeof value === 'object') {
    return {
      number: typeof value.number === 'string' && quantity.test(value.number) ? value.number : null,
      hash: typeof value.hash === 'string' && blockHash.test(value.hash) ? value.hash : null,
      ...(blockClock ? { timestamp: typeof value.timestamp === 'string' && quantity.test(value.timestamp)
        ? value.timestamp : null } : {}),
    };
  }
  return typeof value === 'string' && /^0x[0-9a-f]{0,320}$/i.test(value) ? value : null;
}

function rpcCaller(url, attempts, fetchRpc, timeoutMs, blockClock) {
  return async (method, params) => {
    const id = attempts.length + 1;
    const attempt = { id, method, params, rpcHost: new URL(url).hostname };
    attempts.push(attempt);
    try {
      const response = await fetchRpc(url, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ jsonrpc: '2.0', id, method, params }),
        redirect: 'error',
        signal: AbortSignal.timeout(timeoutMs),
      });
      attempt.httpStatus = response.status;
      if (!response.ok) throw new ReadError('rpc_error');
      const payload = await response.json();
      if (payload?.jsonrpc !== '2.0' || payload.id !== id) throw new ReadError('rpc_error');
      if (payload.error) {
        const { code, message } = payload.error;
        attempt.rpcCode = Number.isSafeInteger(code) ? code : null;
        // Some nodes report EIP-1898 object tags as unsupported parameter types.
        const unsupported = typeof params[1] === 'object' &&
          (code === -32602 || /cannot unmarshal object|unsupported block (hash|tag|parameter)/i.test(message));
        throw new ReadError('rpc_error', unsupported);
      }
      if (!Object.hasOwn(payload, 'result')) throw new ReadError('rpc_error');
      attempt.result = cleanResult(method, payload.result, blockClock);
      return attempt.result;
    } catch (error) {
      attempt.error = error instanceof ReadError
        ? error.message
        : error?.name === 'TimeoutError' ? 'rpc_timeout' : 'rpc_error';
      if (error instanceof ReadError) throw error;
      throw new ReadError(attempt.error);
    }
  };
}

function decodeDecimals(value) {
  if (value?.length !== 66 || !word.test(value.slice(2))) return null;
  const parsed = BigInt(value);
  return parsed <= 255n ? Number(parsed) : null;
}

function decodeRound(value) {
  if (value?.length !== 322) return {};
  const [round, answer, startedAt, updatedAt, answeredInRound] = value.slice(2).match(/.{64}/g);
  const roundId = BigInt('0x' + round);
  const answered = BigInt('0x' + answeredInRound);
  const updated = BigInt('0x' + updatedAt);
  if (roundId >= 2n ** 80n || answered >= 2n ** 80n) return {};
  return {
    roundId: roundId.toString(),
    answer: BigInt.asIntN(256, BigInt('0x' + answer)).toString(),
    startedAtRaw: BigInt('0x' + startedAt).toString(),
    updatedAt: updated <= BigInt(Number.MAX_SAFE_INTEGER) ? Number(updated) : updated.toString(),
    answeredInRound: answered.toString(),
  };
}

export async function readFeed(policy, { fetchRpc = fetch, timeoutMs = 6_000 } = {}) {
  if (policy.rpcHost !== new URL(RPC_URL).hostname) throw new Error('RPC host is outside the M0 registry');
  return readEvmFeed(policy, { rpcUrl: RPC_URL, fetchRpc, timeoutMs });
}

export async function readEvmFeed(policy, { rpcUrl, fetchRpc = fetch, timeoutMs = 6_000, sequencerProxy } = {}) {
  const source = { proxy: policy.proxy, chainId: null, block: null, decimals: null, attempts: [] };
  const call = rpcCaller(rpcUrl, source.attempts, fetchRpc, timeoutMs, Boolean(sequencerProxy));
  const getBlock = tag => call('eth_getBlockByNumber', [tag, false]);
  const read = (name, tag, to = policy.proxy) => call('eth_call', [{ to, data: selectors[name] }, tag]);
  async function readAt(tag) {
    source.decimals = decodeDecimals(await read('decimals', tag));
    if (source.decimals == null || source.decimals === policy.decimals) {
      Object.assign(source, decodeRound(await read('round', tag)));
      if (sequencerProxy) source.sequencer = decodeRound(await read('round', tag, sequencerProxy));
    }
  }
  try {
    const chain = await call('eth_chainId', []);
    if (!quantity.test(chain) || BigInt(chain) > BigInt(Number.MAX_SAFE_INTEGER)) {
      throw new ReadError('rpc_error');
    }
    source.chainId = Number(BigInt(chain));
    if (source.chainId !== policy.chainId) return source;

    const block = await getBlock('latest');
    if (!block?.hash || !block.number) throw new ReadError('rpc_error');
    source.block = { ...block, pinning: 'hash' };
    try {
      await readAt({ blockHash: block.hash, requireCanonical: true });
    } catch (error) {
      if (!error.unsupportedBlockHash) throw error;
      source.block.pinning = 'number_with_hash_check';
      const verifyHash = async () => {
        const observed = await getBlock(block.number);
        if (!observed?.hash) throw new ReadError('rpc_error');
        if (observed.number !== block.number || observed.hash.toLowerCase() !== block.hash.toLowerCase()) {
          throw new ReadError('block_changed');
        }
      };
      for (const field of ['roundId','answer','startedAtRaw','updatedAt','answeredInRound','sequencer']) delete source[field];
      source.decimals = null;
      await verifyHash();
      await readAt(block.number);
      await verifyHash();
    }
  } catch (error) {
    if (!(error instanceof ReadError)) throw error;
    source.error = error.message;
  }
  return source;
}

const uint = value => BigInt(value).toString(16).padStart(64, '0');

export function controlled(mode, now) {
  return async (_url, request) => {
    const { id, method, params } = JSON.parse(request.body);
    if (mode === 'rpc' && method === 'eth_call') throw new DOMException('Sample RPC timeout', 'TimeoutError');
    let result;
    if (method === 'eth_chainId') result = '0x1';
    else if (method === 'eth_getBlockByNumber') result = { number: '0x42', hash: '0x' + 'a'.repeat(64) };
    else if (params[0].data === '0x313ce567') result = '0x' + uint(mode === 'configuration' ? 6 : 8);
    else {
      const updated = now - (mode === 'stale' ? 7201 : 3600);
      result = '0x' + [42, 234567890123, updated - 1, updated, 42].map(uint).join('');
    }
    return Response.json({ jsonrpc: '2.0', id, result });
  };
}

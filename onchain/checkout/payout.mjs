export const payoutTypes = {
  Payout: [
    { name: 'orderId', type: 'bytes32' },
    { name: 'revision', type: 'uint256' },
    { name: 'action', type: 'uint8' },
    { name: 'payer', type: 'address' },
    { name: 'operator', type: 'address' },
    { name: 'token', type: 'address' },
    { name: 'scopeHash', type: 'bytes32' },
    { name: 'evidenceHash', type: 'bytes32' },
    { name: 'operatorAmount', type: 'uint256' },
    { name: 'payerAmount', type: 'uint256' },
    { name: 'expiresAt', type: 'uint64' },
  ],
};

export function payoutDomain(chainId, verifyingContract) {
  return { name: 'Larklink DF Token Escrow', version: '1', chainId, verifyingContract };
}

export function payoutMessage(payout) {
  return Object.fromEntries(payoutTypes.Payout.map(({ name }) => [name, payout[name]]));
}

# Feed Policy Check Phase 0 Acceptance

4 December 2026 · Windows local · Controlled sample data

Request `HS-DF-E2E-SAMPLE`, order `DF-E2E-SAMPLE`, delivered report version 2. The [build record](build.json) identifies source commit `39ac321` and the verified source archive SHA-256. The [renderer runbook](../../../docs/products/M2_RENDERER_RUNBOOK.md) reproduces the evidence run.

| Check | Result |
| --- | --- |
| Root test suite | 25 passed, 0 failed, 2 skipped |
| Full DF and attestation rehearsal | 1 passed, 0 skipped. The simulated gateway submitted the attestation to the in-process Hardhat chain. |
| Delivered evidence | PDF, report JSON and AC-23 appendix hashes match the manifest. The manifest hash matches the chain attestation. |
| AC-22 | Replay returned `meets_policy` using the SHA-256-verified source archive and saved observation. |
| AC-23 | Four controlled scenarios were recorded and linked to distinct runs. The PDF was rendered and all three pages inspected. |
| Compatibility | The sample VND ledger matched two receipts totaling VND 3,000,000 and retained the financial record after the technical retention rehearsal. |
| Token checkout | 16 Hardhat tests passed, including five new escrow cases. A mobile-size Chromium session used two injected test-wallet accounts to open, fund, start, sign and settle a sample order on local Hardhat. |

## Evidence

- [Proof](proof.json) and [attestation test log](attestation-results.txt)
- [Delivered PDF](delivery/report-v2.pdf), [report JSON](delivery/report-v2.json), [AC-23 appendix](delivery/report-v2.ac23.json), and [manifest](delivery/report-v2.manifest.json)
- [Verified token payout](token-rehearsal-payout.json) from the mobile viewport rehearsal. Both simulated wallets signed over the hash of the exact delivered manifest in this bundle. The receipt verifier confirmed 5 mock USDT to the operator and rejected a different manifest file.

The payment rehearsal used local test wallets. Public Sepolia, physical-device MetaMask and external Telegram delivery remain separate acceptance activities.

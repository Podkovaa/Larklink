# On‑chain integration for Larklink

This folder contains the smart‑contract and tooling that enable the **Chainlink External Adapter (CRE)** workflow, the **escrow per‑order** logic and the **report‑hash recorder** used by the Larklink Feed Policy Check pilot.

## Structure
```
onchain/
├─ README.md                # Overview (this file)
├─ package.json             # Node / Hardhat dependencies
├─ hardhat.config.js        # Minimal Hardhat configuration
├─ config/
│   └─ sepolia.json        # Network & contract addresses for Sepolia
├─ contracts/
│   ├─ RewardEscrow.sol    # Escrow per‑order with EIP‑712 settlement
│   └─ ReportRecorder.sol # Simple contract that stores a manifest hash
├─ scripts/
│   └─ deploy.js           # Hardhat deployment script (Escrow + Recorder)
└─ test/
    └─ RewardEscrow.test.js # Basic tests for the escrow flow
```

## How it fits the Larklink flow
1. **Feed checks** (step E) are performed off‑chain as before.
2. After the pilot finishes, the **manifest** (PDF, JSON, AC‑23 evidence) is generated and its SHA‑256 hash is calculated.
3. The hash is sent to the `ReportRecorder` contract (CRE → EVM Write) on Sepolia (or production network). This creates a public, immutable proof that can be verified by the client.
4. The client creates an **order** on the `RewardEscrow` contract, depositing the agreed USDT/LINK amount.
5. When the client and operator both sign the EIP‑712 settlement message, the escrow releases the reward to the operator.
6. All relevant transaction hashes, contract addresses and states are stored in the Larklink backend (state.json, logs) for audit.

## Next steps
- Run `npm install` inside `onchain/` to pull Hardhat + OpenZeppelin.
- Deploy the contracts to Sepolia using `npx hardhat run scripts/deploy.js --network sepolia`.
- Update `plugins/larklink/claim-reward.js` to call `RewardEscrow.settleOrder` with the two signatures.
- Update the pilot to generate the manifest and invoke the `ReportRecorder.storeHash` function via a Chainlink External Adapter.

---
*All contract code follows the OpenZeppelin v5 patterns and includes the necessary SafeERC20, EIP‑712 and replay‑attack protections.*
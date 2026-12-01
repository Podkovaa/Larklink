# Larklink Plugin

A tiny **Node.js CLI plugin** that guides you through the *full* Larklink Feed Policy Check pilot for a **new client (KH)**.

- **Run once** per client – the plugin records progress in `state.json`.
- Each step is **interactive** (via `inquirer`) and **idempotent** – you can stop/re‑start at any time.
- After the pilot finishes, the plugin can **claim the reward** automatically.
- Future UI can be built on top of the same state‑file logic.

## 📦 Installation

```bash
# From the repository root
cd C:\Workspace\Larklink
npm install ./plugins/larklink   # installs the plugin locally
```

This creates a global‑like binary `larklink` (thanks to the `bin` field in `package.json`).

## 🚀 How to use

```bash
# Start the pilot for a new client
larklink
```

The script will:
1. **Check / start** the API server (`http://localhost:3000`).
2. Prompt you for the **client name** → creates a personalized `profile.json`.
3. **Intake** – creates the order (`requestId`).
4. **Sign** the pilot and mark it **ready**.
5. Run the **four CLI checks** (normal, stale, RPC error, config mismatch) and store their `runId`s.
6. Execute the **API client** (`client‑demo.mjs`) – it automatically posts AC‑23, drafts the report, approves and delivers.
7. (Optional) **Claim reward** – you can confirm now, or run the separate script `node claim-reward.js` later to claim the reward and generate a receipt.
8. All intermediate data (orderId, runIds, API key, reward Tx) are persisted in `plugins/larklink/state.json`.

You can open the state file at any time to see what has been completed:
```bash
cat plugins/larklink/state.json
```

## 🗂️ File structure

```
plugins/
└─ larklink/
   ├─ package.json          # npm metadata (inquirer dependency)
   ├─ index.js             # main CLI logic (the plugin)
   └─ state.json           # generated at runtime – stores clientId, orderId, step results, API key, reward info
```

The **state file** is the single source of truth for the UI layer you may build later – you can read/write it from a web front‑end, a VS Code web‑view, or any framework.

## 📑 What the plugin records (for tracing / audit)

| Field | Meaning |
|-------|---------|
| `clientId` | Identifier of the client (KH). |
| `orderId`  | `requestId` returned by **intake**. |
| `profilePath` | Path to the generated `profile.json`. |
| `steps` | Object where each key is `cli-<step‑name>` containing `runId` and the raw `observationResult`. |
| `apiKey` | Staging API token (used by the client script). |
| `reward` | Result of the reward claim (`txId`, amount, currency). |
| `timestamp` (per entry) | When the step finished (saved automatically). |

All these entries are also logged to **`logs/command-log.json`** via the shared `record‑step.ps1` helper, so you have a complete chronological audit trail.

## 🎨 UI‑future roadmap

Because the plugin stores everything in a plain JSON file, a UI can be built that simply reads/writes that file:
- **React / Vue web app** – watch `state.json` (via a backend service that proxies the file). 
- **VS Code Webview** – embed a panel that lists the steps with checkboxes, pulling data from the same file.
- **Progress dashboard** – show live status of each `runId` (e.g., fetch evidence JSON on demand).

The core logic (state handling, API calls, CLI orchestration) remains unchanged – you only need to render it differently.

---

### 🛠️ Development notes (for contributors)
- The plugin uses **Node 20** built‑in `fetch`; no extra HTTP library is required.
- `inquirer` is the only external dependency (prompt UI).
- To add new steps, edit `index.js` – follow the pattern of checking `state.steps[stepKey]` and persisting results.
- Remember to keep **commit attribution** (`Co‑Authored‑By: Claude Code <noreply@anthropic.com>`) when committing plugin updates.

Enjoy the streamlined pilot flow! 🎉

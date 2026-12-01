# Larklink Feed Policy Check

**Independent Chainlink Integration & Support**

Larklink Feed Policy Check is a lightweight service that validates a customer's **Chainlink Data Feed** against a **custom policy** defined by the Founder. It produces:

* **A deterministic run ID** (`LC-M0-<uuid>`)
* **Evidence JSON** (including raw RPC data, timestamps, price formatting, age‑seconds, and policy match status)
* **A human‑readable PDF/CSV report**
* **An API endpoint** (`POST /v1/feed-policy-check`) for pilot‑v2 integration

The repository contains the full **core engine (M0)**, **CLI wrappers (M2)**, **API server (M1/M3)** and **end‑to‑end tests** required for the 30‑day pilot defined in the product’s **BUILD_PLAN_FEED_POLICY_CHECK.md**.

---

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Getting Started](#getting-started)
3. [Running the CLI (M0)](#running-the-cli-m0)
4. [Running the API Server (M1/M3)](#running-the-api-server-m1m3)
5. [Testing](#testing)
6. [Documentation Links](#documentation-links)
7. [Contributing](#contributing)
8. [License](#license)

---

### Architecture Overview

```
┌─────────────────────┐        ┌─────────────────────┐
│  CLI (M0) – run.mjs │        │  API (M1) – server.mjs│
│  ──► policy.mjs     │  HTTP  │  ──► policy.mjs      │
│  ──► rpc.mjs        │◄──────►│  ──► rpc.mjs         │
└─────────────────────┘        └─────────────────────┘
      │                               │
      ▼                               ▼
  evidence.json                evidence.json
  (SHA‑256)                    (SHA‑256)
```

* **M0** – core engine, runs locally, produces evidence JSON.
* **M1** – thin HTTP wrapper exposing the same logic as a service.
* **M2** – CLI for health‑check and integration‑check (bundled in the `L2` open‑source package).
* **M3** – client library used by customers.

All components share the same **policy schema**, **evidence format**, and **BUILD_PLAN**‑driven milestones.

---

### Getting Started

```bash
# Clone the repo (already present locally in this workspace)
cd C:\Workspace\Larklink

# Install dependencies (Node 20+ required)
npm ci   # uses the frozen lockfile
```

The repository is a **monorepo** – each `m*` folder is a runnable module. The `package.json` at the root defines the workspace.

---

### Running the CLI (M0)

```bash
# Run a policy check (demo policy is provided in demo-policy.mjs)
node ./products/larklink/m0/main.mjs run ./tmp/evidence ./products/larklink/m0/demo-policy.mjs
```

The command writes three files into `./tmp/evidence/<run‑id>/`:
* `pending.json` – request metadata
* `observation.json` – raw RPC source and timestamp
* `evidence.json` – final signed evidence (SHA‑256 hash printed on stdout)

You can recover an interrupted run with:
```bash
node ./products/larklink/m0/main.mjs recover <run‑id>
```

---

### Running the API Server (M1/M3)

```bash
# Start the local API (uses the same policy validation)
node ./products/larklink/m1/server.mjs
```

The server listens on `http://localhost:3000` and exposes:
* `POST /v1/feed-policy-check` – body = policy JSON
* `GET /v1/run/<runId>` – fetch stored evidence

Clients can use the **client library** (`m3/client.mjs`) which already ships with retry & back‑off logic.

---

### Testing

```bash
# Run the full test matrix (includes E2E, unit, and replay tests)
npm test
```

The test suite covers all **six pilot thước‑đo** (T1‑T8) and the idempotency contract.

---

### Documentation Links

* **Build plan** – `products/larklink/BUILD_PLAN_FEED_POLICY_CHECK.md`
* **Growth direction** – `products/GROWTH_DIRECTION.md`
* **Functional decomposition** – `products/larklink/FUNCTIONAL_DECOMPOSITION.md`
* **Research decisions** – `products/research/R-10_NGACH_SAN_PHAM.md` & `R-11_KIEM_CHUNG_TRUONG_SAN_PHAM.md`

---

### Contributing

1. Fork the repo.
2. Create a branch `feature/<name>`.
3. Ensure `npm test` passes.
4. Submit a PR – the PR description will automatically contain:
   ```
   🤖 Generated with [Claude Code](https://claude.com/claude-code)
   ```

Commit messages end with:
```
Co-Authored-By: Claude Code <noreply@anthropic.com>
```

---

### License

The code is released under the **MIT License**. See `LICENSE.md` for details.

---

*Prepared for the Founder of Larklink – all references follow the latest QĐ‑11 decisions.*
<div align="center">
  <h1>Larklink Feed Policy Check</h1>
  <p>Independent Chainlink integration and support for teams validating a feed in staging before launch.</p>
  <p>
    <a href="package.json"><img alt="CLI 0.2.0" src="https://img.shields.io/badge/CLI-0.2.0-095B58"></a>
    <a href="#install-the-cli"><img alt="Node.js 22.13+" src="https://img.shields.io/badge/Node.js-22.13%2B-339933?logo=nodedotjs&amp;logoColor=white"></a>
    <a href="#quick-start-with-docker"><img alt="Docker Compose" src="https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&amp;logoColor=white"></a>
    <a href="https://github.com/Podkovaa/Larklink/actions/workflows/ci.yml"><img alt="Tests and Docker build status" src="https://github.com/Podkovaa/Larklink/actions/workflows/ci.yml/badge.svg?branch=main"></a>
  </p>
  <p>
    <a href="#quick-start-with-docker">Run with Docker</a> ·
    <a href="products/larklink/m3/API_GUIDE.md">API guide</a> ·
    <a href="plugins/larklink/README.md">Operations guide</a>
  </p>
</div>

Larklink checks one **ETH/USD feed on Ethereum Mainnet** against a staging policy. It records what happened in each acceptance scenario and produces a versioned handoff with the run IDs and evidence needed to review the results.

## Key features

- **Agree on the feed policy before running checks.** Record the network, feed address, unit, freshness threshold, and staging window. `CORE-01`, `CORE-02`, `DF-01`
- **Retry safely after a lost response.** The API uses request-scoped keys. Resending the same payload and idempotency key returns the same run ID. `INT-01`, `PLT-02`
- **Track distinct failure cases.** Separate stale prices, RPC errors, configuration mismatches, and invalid data. Use the AC-23 matrix to record observed behavior in the client application. `DF-02`, `DF-03`, `PLT-04`
- **Deliver versioned reports.** Export an English PDF, JSON report, and AC-23 appendix. Use run IDs, evidence IDs, SHA-256 hashes, and build metadata to review the results. `CORE-03`, `DF-04`, `PLT-03`
- **Close out each request.** Reconcile VND bank transfers in a separate ledger, close the request, revoke keys, and apply the retention period. `INT-03`, `CORE-05`

## Stack and architecture

| Component | Role |
| --- | --- |
| Node.js and npm | `larklink` CLI, HTTP API, and Ops workspace |
| SQLite via `node:sqlite` | Requests, policies, runs, evidence, and report versions |
| Chainlink Data Feeds and Ethereum JSON-RPC | On-demand feed reads pinned to a block |
| Python and ReportLab | PDF rendering from a stored report version |
| Docker Compose | One image for API and Ops with a shared technical data volume |

```mermaid
flowchart LR
    Client[Client staging application] -->|Request a check| API[Feed Check API]
    API -->|Read at a fixed block| Feed[Chainlink ETH/USD via Ethereum RPC]
    API -->|Runs and evidence| DB[(Technical SQLite store)]
    Operator[Operator] --> Ops[Larklink Ops and CLI]
    Ops <-->|Requests and reviews| DB
    Ops --> Report[PDF, JSON, and AC-23 appendix]
```

## Quick start with Docker

1. Install Git and Docker Desktop in Linux container mode, or Docker Engine with Compose v2. Run `docker version` and `docker compose version` to verify the setup.
2. Clone the repository using a GitHub account with access.

   ```bash
   git clone https://github.com/Podkovaa/Larklink.git
   cd Larklink
   ```

3. Copy the Ops environment template. Run the key generator once for each of the four `_KEY` fields. Add a different key to each field and set the actor names in `docker/ops.env`.

   ```bash
   cp docker/ops.env.example docker/ops.env
   docker run --rm node:24.15.0-bookworm-slim node -e 'console.log(require("node:crypto").randomBytes(32).toString("base64url"))'
   ```

   In PowerShell, copy the template with `Copy-Item docker/ops.env.example docker/ops.env`.

4. Build from a clean checkout so the manifest identifies the source commit. In PowerShell, replace the `export` line with `$env:LARKLINK_REVISION = (git rev-parse HEAD)`.

   ```bash
   export LARKLINK_REVISION="$(git rev-parse HEAD)"
   docker compose build api
   docker compose up --no-build --wait
   docker compose ps
   ```

5. Open [Ops](http://127.0.0.1:4322/) and sign in with the operator key. Start with the [sample staging profile](products/larklink/pilot/staging-local.sample.json). The API listens on `http://127.0.0.1:4311` and serves `POST /v1/feed-checks` and `GET /v1/feed-checks/{runId}`. [Local rehearsal](products/larklink/pilot/README.md) · [API guide](products/larklink/m3/API_GUIDE.md)

> [!WARNING]
> Keep `docker/ops.env`, API keys, and customer data out of Git. Compose publishes both ports on `127.0.0.1`. For client staging, use the approved HTTPS path to the API and keep Ops internal. [Security boundary](governance/SECURITY_BOUNDARY.md) · [Staging handoff](products/larklink/m3/STAGING_HANDOFF.md)

<details>
<summary>Configuration, data persistence, and moving the image</summary>

| Variable | Purpose |
| --- | --- |
| `LARKLINK_REVISION` | Full Git commit recorded in the image build manifest |
| `LARKLINK_M2_OPERATOR_KEY`, `LARKLINK_M2_VIEWER_KEY`, `LARKLINK_M2_FOUNDER_KEY` | Separate Ops keys for operators, read-only users, and the Founder |
| `LARKLINK_M2_OPERATOR_ACTOR`, `LARKLINK_M2_FOUNDER_ACTOR` | Actor names recorded on authenticated actions |
| `LARKLINK_SETTLEMENT_KEY` | Settlement confirmation key for Ops and an authorized finance CLI session |

```bash
docker compose logs --tail 100 api ops
docker compose exec api larklink --help
docker compose down
```

`docker compose down` preserves SQLite in the `technical` volume. Run one API worker per SQLite store. Keep the receipts ledger in separate restricted storage and follow the [CORE-05 backup and retention procedure](artifacts/qa/2026-12-01_LARKLINK_M2/README.md). `docker compose down --volumes` deletes the volume and its data.

The image contains `/opt/larklink-build.json` and `/opt/larklink-source.zip` for verifying the commit, runtime, and SHA-256 during evidence replay. Use `docker save` and `docker load` to move the image to another Docker host with the same architecture.

```bash
# Build host
docker save -o larklink-image.tar larklink:local

# Destination host with a checkout and its own Ops configuration
docker load -i larklink-image.tar
docker compose up --no-build --wait
```

The image archive contains the application and build metadata. Transfer configuration and operational data through approved storage. [Artifact lineage](governance/ARTIFACT_LINEAGE.md)

</details>

## Install the CLI

Use Node.js **22.13 or later**, npm, and Python 3 with ReportLab. Evidence replay also requires a `tar` implementation with ZIP support. Run these commands from the repository root.

```bash
npm pack --ignore-scripts
npm install --global --offline --no-audit --no-fund ./larklink-plugin-0.2.0.tgz
larklink --help
```

Use `LARKLINK_M2_PYTHON` to select a Python interpreter and `LARKLINK_M2_FONT` and `LARKLINK_M2_FONT_BOLD` to set TrueType fonts for PDF output. [CLI commands and plan examples](plugins/larklink/README.md)

## Repository structure

```text
plugins/larklink/       CLI package and operations guide
products/larklink/      Feed runtime, API, Ops, reports, and DF pilot workflow
Functions/             Specifications, function IDs, and acceptance criteria
governance/            Product scope, security, and artifact lineage
artifacts/qa/           Acceptance evidence and historical sample reports
onchain/               Contracts and CRE workflow for attestation rehearsals
docker/                Ops settings template and image manifest generator
```

## Roadmap and contributing

The pilot covers one feed in one staging flow. The next planned rehearsals cover VAL valuation reports, RES reserve feed checks, and CRE workflow simulations. [Deployment plan](products/DEPLOYMENT_PLAN.md)

Write project material and customer deliverables in English. Reference the applicable function IDs, use sample or anonymized test data, and run `npm test` and `npm run test:cli` before opening a PR. [Repository instructions](AGENTS.md) · [Functional decomposition](Functions/Larklink%20Feed%20Policy%20Check/FUNCTIONAL_DECOMPOSITION.md)

## License

The repository currently has no published source license. Contact the repository owner about permission to use or redistribute the code.

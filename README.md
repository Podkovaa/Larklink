# Larklink

![Tests](https://github.com/Podkovaa/Larklink/actions/workflows/ci.yml/badge.svg)
![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)
![Node](https://img.shields.io/badge/node-%E2%89%A522.13-green)

**Larklink** is an independent Chainlink integration and support service. The flagship pilot, **Feed Policy Check**, verifies how one application workflow consumes a Chainlink Data Feed (ETH/USD on Ethereum Mainnet) before launch: two sides agree a versioned policy, run four acceptance scenarios with a customer engineer, and hand over an evidence pack for the release decision.

## Quick start

```sh
npm install
npm test                       # acceptance tests (m0–m4) + DF pilot e2e
docker compose up api          # Feed Check API on :4311 (HTTP 401 without a key)
docker compose up ops          # Operator workspace on :4322
```

## Repository layout

| Path | Contents |
|---|---|
| `products/` | Service code and acceptance tests: `m0` feed reads · `m1` API · `m2` operator/reports · `m3` client · `m4` CLI · `pilot` settlement & lifecycle |
| `Functions/` | Functional decomposition; function IDs (PLT, CORE, AC-23…) link specs, code and evidence |
| `docs/governance/` | System spec, security boundary, Founder authority, artifact lineage |
| `docs/products/` | Deployment plan and growth direction |
| `artifacts/` | Dated evidence records (approvals, QA, release, monitoring) |
| `integrations/` | Third-party integration notes |
| `onchain/` | Feed attestation contracts and scripts |
| `docker/`, `compose.yaml`, `Dockerfile` | Local and deployment setup |
| `output/` | Customer-facing deliverables (capability statements) |
| `.github/workflows/ci.yml` | Docker build + tests + compose smoke checks |

## Documentation

- [System specification](docs/governance/LARKLINK_SYSTEM_SPEC.md)
- [Security boundary](docs/governance/SECURITY_BOUNDARY.md)
- [Deployment plan](docs/products/DEPLOYMENT_PLAN.md)
- [API guide](products/larklink/m3/API_GUIDE.md) and [AC-23 acceptance matrix](products/larklink/m3/AC-23_MATRIX.md)

## Legal & Trademark

**Larklink** is a service mark of Ninh Quang Thành. Use of the Larklink name or branding for a competing service or product requires prior written permission. Derivative works of this repository must retain the original copyright notice in `LICENSE` as required by the MIT License.

Larklink is an independent service. It is not affiliated with, endorsed by, or certified by Chainlink Labs. "Chainlink" and related marks belong to their respective owners; references in this repository are nominative, to identify the technology the service integrates, and follow the published [Chainlink brand assets guidelines](https://chain.link/brand-assets).

## License

[MIT](LICENSE)

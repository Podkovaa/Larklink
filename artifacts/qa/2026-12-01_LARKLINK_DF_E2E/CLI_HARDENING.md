# QA · larklink-plugin 0.2.0

1 December 2026. Windows workspace based on `e25018f` with local changes, Node `v24.15.0`, npm `11.12.1`, ReportLab `4.4.9`, Playwright, and Chrome. Sample request `HS-DF-E2E-SAMPLE`; CLI order `DF-CLI-SAMPLE`.

| Command | Outcome | Coverage |
| --- | --- | --- |
| `npm test` | **26/26 passed**, none skipped | M0–M4, AC-22, browser PDF download, INT-03, CORE-05, E2E backend |
| `npm run test:cli` | **1/1 passed** | Pack, offline install into a path with spaces, `larklink df` via npm bin, full workflow and compatibility commands |

CLI testing covered concurrent intake, role-based access, resuming after a run was accepted but its matrix row rejected, request isolation, four controlled AC-23 cases, JSON/PDF/appendix exports, partial then matched VND receipts, duplicate bank receipt protection, mandatory report linking before closeout, and key revocation.

The tested `larklink-plugin-0.2.0.tgz` contained 30 files. npm integrity was `sha512-7w9TACOdYWNVqQeLfJYf139mikh6SaKTemtVKocUgU5ee+uQbb1OxXN41CMDUXfk8O42hkkzftR6s2nIt7QRBg==`. The package test verified exclusion of legacy state, databases, fixtures, and runtime logs. Credentials and receipts were sample data.

The local technical workflow passed. Pending checks were macOS, iPhone/iPad if included in client scope, and AC-23 on approved client HTTPS staging.

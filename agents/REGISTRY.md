# Agent Registry

> Source of truth cho mọi agent của OPC. Khi thêm agent: tạo 5 file contract → thêm dòng vào đây → thêm dòng vào `governance/AGENT_PERMISSION_MATRIX.md`.

## Registry

| Agent ID | Department | Status | Version |
|---|---|---|---|
| RND-001 | R&D | planned | 0.1 |
| QUANT-001 | Quant | planned | 0.1 |
| PRODUCT-001 | Product | planned | 0.1 |
| ENG-001 | Engineering | planned | 0.1 |
| QA-001 | QA | planned | 0.1 |
| RISK-001 | Risk | planned | 0.1 |
| SEC-001 | Security | planned | 0.1 |
| LEGAL-001 | Legal/Compliance | planned | 0.1 |
| MEDIA-001 | Media/Content | planned | 0.1 |
| SALES-001 | Sales | planned | 0.1 |
| SUPPORT-001 | Support | planned | 0.1 |
| FINOPS-001 | Finance/Ops | planned | 0.1 |

> **Founder không phải agent** → không nằm trong registry (xem `governance/FOUNDER_AUTHORITY.md`).

## Các trường đầy đủ của một agent

Khi build agent thật (sau Phase 0), mỗi agent phải có:

| Field | Mô tả |
|---|---|
| `owner` | Founder (chủ sở hữu) |
| `version` | Phiên bản agent |
| `capabilities` | Năng lực (từ `ROLE.md`) |
| `permissions` | Quyền (từ `PERMISSIONS.md` + matrix) |
| `tools` | Công cụ được cấp |
| `dependencies` | Phụ thuộc (agent/artifact/service khác) |
| `status` | planned / active / retired |

## Status

- `planned` — contract đã định nghĩa, chưa build logic agent.
- `active` — agent đang chạy.
- `retired` — ngừng dùng.

> **Phase 0**: tất cả agent ở `planned` (đúng tinh thần "chưa cần AI thông minh").

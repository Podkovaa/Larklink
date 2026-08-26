# Governance — OPC Operating System

Đây là **layer quy tắc** của OPC. Nó nằm TRÊN mọi Agent (kể cả thư viện `agency-agents/`).

`governance/` chứa các artifact điều hành, KHÔNG chứa logic agent. Còn `departments/` là sơ đồ tổ chức (taxonomy) các phòng ban.

## Index

| File | Nội dung |
|---|---|
| [OPC_OPERATING_MODEL.md](OPC_OPERATING_MODEL.md) | Mô hình vận hành "1 model 2 tiers" + 3 asset + backlog P1 |
| [FOUNDER_AUTHORITY.md](FOUNDER_AUTHORITY.md) | Founder = final authority, quyền RELEASE duy nhất |
| [AGENT_CONTRACT.md](AGENT_CONTRACT.md) | Schema chuẩn cho mọi agent contract |
| [AGENT_PERMISSION_MATRIX.md](AGENT_PERMISSION_MATRIX.md) | Ma trận Read/Write/Execute/Approve/Release |
| [PRODUCT_LIFECYCLE.md](PRODUCT_LIFECYCLE.md) | State machine của Product Factory (3 gates) |
| [SECURITY_BOUNDARY.md](SECURITY_BOUNDARY.md) | Credential boundary, secret mgmt, kill switch, fail-closed |
| [AGENCY_AGENTS_MAPPING.md](AGENCY_AGENTS_MAPPING.md) | Quy trình adopt agent từ `agency-agents/` |

## Nguyên tắc

1. **Constitution ([`../CLAUDE.md`](../CLAUDE.md)) là nguồn cao nhất.** Mọi file ở đây phải nhất quán với nó.
2. **Artifact First** — mọi quyết định thiết kế phải được lưu thành file, không nằm trong context hội thoại.
3. **Không sửa Constitution nếu chưa có Founder approval.** Agent chỉ được *đề xuất*.

# Governance — OPC Operating System

Đây là **layer quy tắc** của OPC. Nó nằm TRÊN mọi Agent (kể cả thư viện `agency-agents/`).

`governance/` chứa các artifact điều hành, KHÔNG chứa logic agent. Còn `departments/` là sơ đồ tổ chức (taxonomy) các phòng ban.

## Master document

| File | Nội dung |
|---|---|
| [OPC_SYSTEM_SPEC.md](OPC_SYSTEM_SPEC.md) | **MASTER — Systematic Investment Management System**: định vị (quản lý quỹ/vốn prop), kiến trúc Capital→Portfolio→Hedge→Risk→Execution, 5 strategy Tier-1 (S01–S05) spec + research protocol + promotion gates. Chưa cấp vốn cho strategy nào. |

## Index (active)

| File | Nội dung |
|---|---|
| [FOUNDER_AUTHORITY.md](FOUNDER_AUTHORITY.md) | Founder = final authority, quyền RELEASE duy nhất |
| [AGENT_CONTRACT.md](AGENT_CONTRACT.md) | Schema chuẩn cho mọi agent contract |
| [AGENT_PERMISSION_MATRIX.md](AGENT_PERMISSION_MATRIX.md) | Ma trận Read/Write/Execute/Approve/Release |
| [AGENT_LIFECYCLE.md](AGENT_LIFECYCLE.md) | Vòng đời agent (planned/active/retired) |
| [AGENCY_AGENTS_MAPPING.md](AGENCY_AGENTS_MAPPING.md) | Quy trình adopt agent từ `agency-agents/` |
| [ARTIFACT_LINEAGE.md](ARTIFACT_LINEAGE.md) | Lineage/versioning của artifact |
| [CREDENTIAL_CAPABILITY_MODEL.md](CREDENTIAL_CAPABILITY_MODEL.md) | Mô hình năng lực credential (Rule #7) |
| [LEGAL_TRIAGE_RFC.md](LEGAL_TRIAGE_RFC.md) | RFC legal triage (VN/US ưu tiên) |
| [LOGGING_CONVENTION.md](LOGGING_CONVENTION.md) | Chuẩn log |
| [SECURITY_BOUNDARY.md](SECURITY_BOUNDARY.md) | Credential boundary, secret mgmt, kill switch, fail-closed |
| [SERVICE_PERMISSION_MATRIX.md](SERVICE_PERMISSION_MATRIX.md) | Ma trận quyền service |
| [TOOL_PERMISSION_MATRIX.md](TOOL_PERMISSION_MATRIX.md) | Ma trận quyền tool |

## Lịch sử quyết định (giữ)

| File | Nội dung |
|---|---|
| [FUND_OS_RESEARCH_REVIEW_2026-09-07.md](FUND_OS_RESEARCH_REVIEW_2026-09-07.md) | Review định vị + N1–N8 (ngày 2026-09-07) — lịch sử dẫn tới OPC_SYSTEM_SPEC |

## Archive (superseded — hết hiệu lực theo định hướng mới)

Thư mục [archive/](archive/) chứa các doc của giai đoạn product-era / framing cũ — **không còn hiệu lực**, giữ để tra cứu lịch sử:
`OPC_OPERATING_MODEL.md` (D1–D26) · `FUND_OS_ASSESSMENT.md` · `FUND_OS_GAP_ANALYSIS.md` · `FUND_OS_ARCHITECTURE_V2.md` (các quyết định còn giá trị đã được dồn vào OPC_SYSTEM_SPEC §12–§13).

## Nguyên tắc

1. **Constitution ([../CLAUDE.md](../CLAUDE.md)) là nguồn cao nhất.** Mọi file ở đây phải nhất quán với nó.
2. **Artifact First** — mọi quyết định thiết kế phải được lưu thành file, không nằm trong context hội thoại.
3. **Không sửa Constitution nếu chưa có Founder approval.** Agent chỉ được *đề xuất*.
4. **Mọi strategy phải qua gate** Research→Backtest→OOS→Stress→Paper→Small Capital→Production; Risk Engine có quyền veto độc lập (OPC_SYSTEM_SPEC §8).

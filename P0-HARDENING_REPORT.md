# P0-HARDENING Report — Architecture Hardening

> Ngày: 2026-08-25 · Baseline: `opc-foundation-v0.1` + `opc-phase0-v0.1` · Tag đề xuất: `opc-phase0-v0.2`
> Mục tiêu: khóa boundary Agent → Tool → Service → Trading Core → Exchange TRƯỚC Phase 1.
> Constraint: KHÔNG sửa Constitution, KHÔNG sửa `CLAUDE.md`, KHÔNG build trading/execution/MCP/marketplace/payment/social.

## 1. Kết quả 6 task

| Task | Output | Trạng thái |
|---|---|---|
| **P0-H01** Service + Tool Permission Model | `governance/SERVICE_PERMISSION_MATRIX.md`, `governance/TOOL_PERMISSION_MATRIX.md` | ✅ |
| **P0-H02** Artifact Lineage | `governance/ARTIFACT_LINEAGE.md` (metadata schema) | ✅ |
| **P0-H03** Legal Triage RFC | `governance/LEGAL_TRIAGE_RFC.md` (chờ Founder approve) | ✅ RFC |
| **P0-H04** Product Quality Profile | `governance/PRODUCT_QUALITY_PROFILE.md` | ✅ |
| **P0-H05** Credential/Capability Model | `governance/CREDENTIAL_CAPABILITY_MODEL.md` | ✅ |
| **P0-H06** Lifecycle/status semantics | `governance/AGENT_LIFECYCLE.md` + chuẩn hoá 24 file contract | ✅ |

## 2. Điểm cốt lõi đã khóa

- **3 lớp permission tách bạch:** Agent ≠ Tool ≠ Service. Không còn đường "Agent → Exchange".
- **AI tuyệt đối không** `place_order` / `cancel_order` / `read_credential` / `withdraw` / `transfer` (xem `CREDENTIAL_CAPABILITY_MODEL.md`).
- **Chỉ Execution Service** được place/cancel order; **chỉ Secret Manager** chạm credential.
- **Artifact có lineage + metadata** (artifact_id, product_id, parent_artifacts, status, approved_by…).
- **Status enum duy nhất** `planned / active / retired`; "Phase applicability" là trục riêng (không còn "active/dormant" gây nhầm).

## 3. Deviations / Issues

- Không deviation so với Constitution. Không sửa `CLAUDE.md`, không sửa `opc-foundation-v0.1`.

## 4. Proposed changes cần Founder approval

| # | Đề xuất | File | Ảnh hưởng |
|---|---|---|---|
| 1 | **Legal Triage** (pre-build, sau PRD) | `governance/LEGAL_TRIAGE_RFC.md` | Cần Founder quyết: có thêm vào lifecycle không? Nếu có → cập nhật `PRODUCT_LIFECYCLE.md`; chỉ sửa `CLAUDE.md` nếu Founder muốn thành Constitution rule. |
| 2 | **Product Quality Profile** thay "score cố định" | `governance/PRODUCT_QUALITY_PROFILE.md` | Giữ nguyên hard gate + threshold của `CLAUDE.md` §5; chỉ thay đổi phạm vi áp dụng theo SKU type. (không phải sửa Constitution) |

## 5. Definition of Done — cập nhật (sau hardening)

Bổ sung vào DoD Phase 0:

- [x] Service Permission Model + Tool Permission Model (`P0-H01`)
- [x] Artifact Lineage + metadata schema (`P0-H02`)
- [x] Legal Triage RFC (`P0-H03` — chờ approve)
- [x] Product Quality Profile (`P0-H04`)
- [x] Credential/Capability Model (`P0-H05`)
- [x] Agent lifecycle semantics (`P0-H06`)

## 6. Trạng thái

**P0-HARDENING hoàn tất.** Không bắt đầu Phase 1 tự động — chờ Founder approve (đặc biệt là P0-H03 Legal Triage).

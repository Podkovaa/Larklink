# Product Lifecycle State Machine

> Nguồn: `CLAUDE.md` §4. Đây là state machine của Product Factory. Không hard-code lifecycle vào từng agent.
> Bổ sung **P0-H03 — Legal Triage (pre-build)**: APPROVED bởi Founder 2026-08-25.

## States (tuần tự)

```
IDEA
 ↓
RESEARCH
 ↓
PRD
 ↓
LEGAL_TRIAGE      ──(BLOCKED)──▶ STOP / REDESIGN
 │                 ─(HIGH)──────▶ Founder review / mitigation
 ↓
TECH FEASIBILITY
 ↓
BUILD_GATE        ──(DROP)──▶ REJECTED
 ↓ (BUILD)
BUILD
 ↓
QUANT
 ↓
RISK             ──(BLOCK)──▶ BLOCKED
 ↓
SECURITY         ──(BLOCK)──▶ BLOCKED
 ↓
QA               ──(BLOCK)──▶ BLOCKED
 ↓
LEGAL (full)     ──(BLOCK)──▶ BLOCKED
 ↓                ─(FLAG)──▶ REVIEW_REQUIRED
BETA_GATE        ──(BLOCK)──▶ BLOCKED
 ↓ (BETA)
BETA
 ↓
RELEASE_GATE     ──(HOLD)───▶ HOLD
 ↓ (RELEASE)
FOUNDER_APPROVAL
 ↓
RELEASED
 ↓
MONITORING       ──(incident)──▶ REVIEW_REQUIRED (loop về QUANT/LEGAL)
```

## Legal Triage (pre-build) vs Full Legal Review (release)

| | Legal Triage | Full Legal Review |
|---|---|---|
| Khi nào | Sau PRD, trước Tech Feasibility | Trước Beta Gate |
| Trả về | `LOW` / `MEDIUM` / `HIGH` / `BLOCKED` | `PASS` / `FLAG` / `BLOCK` |
| Mục đích | Có đáng đầu tư build tiếp không | Có được release không |
| Quyền của agent | Chỉ research + phân loại rủi ro | Gate cứng (PASS/FLAG/BLOCK) |

> **Triage KHÔNG phải "AI lawyer phán quyết pháp lý".** Nó là: research + jurisdiction + source → risk classification → **Founder decision**.

## Legal Triage verdicts

| Verdict | Ý nghĩa |
|---|---|
| **LOW** | rủi ro thấp → continue |
| **MEDIUM** | continue with conditions |
| **HIGH** | Founder review / mitigation |
| **BLOCKED** | BLOCKED FOR CURRENT PRODUCT DESIGN (không vĩnh viễn — mở lại khi product đổi market / business model / distribution / functionality / jurisdiction) |

## States đặc biệt (terminal / exception)

| State | Ý nghĩa | Cách thoát |
|---|---|---|
| **BLOCKED** | Bị chặn bởi Risk/Security/QA/Legal | Sửa vấn đề → quay lại bước bị block |
| **REJECTED** | Idea bị DROP ở Build Gate | Kết thúc (có thể mở idea mới) |
| **HOLD** | Đủ điều kiện nhưng chưa release | Founder quyết định release sau |
| **REVIEW_REQUIRED** | Legal FLAG → cần human legal review | Có documented qualified legal review |

## Gates & người quyết định

| Gate | Sau bước | Quyết định | Ai quyết |
|---|---|---|---|
| **Triage** | PRD (Legal Triage) | LOW / MEDIUM / HIGH / BLOCKED | Legal Agent (triage) → Founder decision |
| **GATE A — Build** | FEASIBILITY | BUILD / DROP | Founder (tham vấn R&D + Product) |
| **GATE B — Beta** | LEGAL (full) | BETA / BLOCK | Risk + Security + Legal đều PASS → Founder duyệt |
| **GATE C — Release** | BETA (evaluation) | RELEASE / HOLD | Founder (Final Legal/Product Check trước đó) |

## Luật gate

- **Legal Triage** quyết định "có nên tiếp tục build không"; **Full Legal Review** quyết định "có được release không". Hai thứ khác nhau.
- **Không có Legal PASS → không release.**
- **Founder KHÔNG override BLOCK** nếu thiếu documented qualified legal review.
- Mỗi lần chuyển state phải ghi artifact tương ứng (xem `artifacts/`).

## Product Quality Profile (chạy ở QUANT → LEGAL)

Profile theo SKU type + threshold trong `CLAUDE.md` §5 (xem `governance/PRODUCT_QUALITY_PROFILE.md`). Không override hard gate.

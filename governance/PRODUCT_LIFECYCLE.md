# Product Lifecycle State Machine

> Nguồn: `CLAUDE.md` §4. Đây là state machine của Product Factory. Không hard-code lifecycle vào từng agent.

## States (tuần tự)

```
IDEA
 ↓
RESEARCH
 ↓
PRD
 ↓
FEASIBILITY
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
LEGAL            ──(BLOCK)──▶ BLOCKED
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
| **GATE A — Build** | FEASIBILITY | BUILD / DROP | Founder (tham vấn R&D + Product) |
| **GATE B — Beta** | LEGAL | BETA / BLOCK | Risk + Security + Legal đều PASS → Founder duyệt |
| **GATE C — Release** | BETA (evaluation) | RELEASE / HOLD | Founder (Final Legal/Product Check trước đó) |

## Luật gate

- **Không có Legal PASS → không release.**
- **Founder KHÔNG override BLOCK** nếu thiếu documented qualified legal review.
- Mỗi lần chuyển state phải ghi artifact tương ứng (xem `artifacts/`).

## Product Quality Score (chạy ở QUANT → LEGAL)

Chấm 8 chiều, ngưỡng tối thiểu trong `CLAUDE.md` §5. Score không override hard gate.

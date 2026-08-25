# Agent Lifecycle & Status Semantics

> **P0-H06.** Làm rõ `planned` / `active` / `retired`, bỏ ambiguity "Phase active".

## Status (enum duy nhất)

| Status | Ý nghĩa |
|---|---|
| `planned` | contract đã định nghĩa, chưa build logic agent |
| `active` | agent đang chạy (logic đã build) |
| `retired` | ngừng dùng |

- Chỉ 3 giá trị. Dùng DUY NHẤT trong `agents/REGISTRY.md`.

## Phase applicability (trục riêng — KHÔNG phải status)

- `Phase applicability` = phòng ban đảm nhiệm ở phase nào (`1` / `2` / `2.5` / `3` / `khi có user`).
- KHÔNG dùng `active` / `dormant` để mô tả phase — vì gây nhầm với status.

## Ví dụ đúng

| Agent | Status | Phase applicability |
|---|---|---|
| `RND-001` | `planned` | `1` |
| `MEDIA-001` | `planned` | `3` |
| `SALES-001` | `planned` | `2.5` |

## Đã chuẩn hoá

- Các file contract đã đổi `Phase: X (active/dormant)` → `Phase applicability: X`.
- Trạng thái `planned` giữ nguyên ở Registry (Phase 0 chưa build agent).

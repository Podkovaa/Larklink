# RFC: Pre-Build Legal Triage

> **P0-H03.** Trạng thái: **APPROVED** · Approved by: Founder · Date: 2026-08-25.
> Đã implement vào [`PRODUCT_LIFECYCLE.md`](PRODUCT_LIFECYCLE.md). KHÔNG sửa Constitution. KHÔNG sửa `CLAUDE.md`.

## Vấn đề

Lifecycle cũ đặt `LEGAL` ở cuối. Nếu product model có vấn đề pháp lý nghiêm trọng, ta phát hiện sau khi đã build + quant → lãng phí thời gian & tiền.

## Đề xuất (đã approve)

Thêm **Legal Triage** NGAY SAU `PRD`, TRƯỚC `TECH FEASIBILITY`:

```
IDEA → RESEARCH → PRD → LEGAL TRIAGE → TECH FEASIBILITY → BUILD GATE
```

Legal Triage KHÔNG phải full legal review — chỉ phân loại rủi ro sơ bộ:

| Verdict | Ý nghĩa | Ví dụ |
|---|---|---|
| **LOW** | rủi ro thấp → continue | risk calculator cá nhân |
| **MEDIUM** | continue with conditions | indicator bán subscription |
| **HIGH** | Founder review / mitigation | automated trading + customer API + AI decisioning |
| **BLOCKED** | không được triển khai (bản thiết kế hiện tại) | mô hình có dấu hiệu cấm rõ |

> **BLOCKED ≠ vĩnh viễn.** Nếu product đổi market / business model / distribution / functionality / jurisdiction → mở lại triage.

## Bản chất (khóa chặt)

- **Legal Triage** quyết định "có đáng đầu tư build tiếp không".
- **Full Legal Review** (ở Release Gate) quyết định "có được release không" — vẫn là `PASS / FLAG / BLOCK`.
- Triage KHÔNG phải "AI lawyer phán quyết pháp lý": research + jurisdiction + source → risk classification → **Founder decision**.

## Quyết định Founder (APPROVED 2026-08-25)

- [x] Thêm **Legal Triage** vào lifecycle → đã cập nhật `PRODUCT_LIFECYCLE.md`.
- [x] Legal Triage do **Legal Agent** chạy (chế độ "triage" nhẹ, không thay full review).
- [x] Constitution KHÔNG đổi — không cần ghi vào `CLAUDE.md`.

## Không làm

- Không sửa `CLAUDE.md`. Không đổi Constitution.

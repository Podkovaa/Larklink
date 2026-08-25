# RFC: Pre-Build Legal Triage

> **P0-H03.** Trạng thái: **RFC — chờ Founder approve.**
> KHÔNG sửa Constitution. KHÔNG sửa `CLAUDE.md`.

## Vấn đề

Lifecycle hiện tại đặt `LEGAL` ở cuối (sau Quant/Risk/Security/QA). Nếu product model có vấn đề pháp lý nghiêm trọng, ta chỉ phát hiện sau khi đã build + quant → lãng phí thời gian & tiền.

## Đề xuất

Thêm **Legal Triage** NGAY SAU `PRD`, TRƯỚC `TECH FEASIBILITY`:

```
IDEA → RESEARCH → PRD → LEGAL TRIAGE → TECH FEASIBILITY → BUILD GATE
```

Legal Triage KHÔNG phải full legal review — chỉ phân loại rủi ro sơ bộ:

| Verdict | Ý nghĩa | Ví dụ |
|---|---|---|
| **LOW** | rủi ro thấp, triển khai bình thường | risk calculator cá nhân |
| **MEDIUM** | cần lưu ý ở full review | indicator bán subscription |
| **HIGH** | phải review kỹ | automated trading + customer API + AI decisioning |
| **BLOCKED** | không được triển khai | mô hình có dấu hiệu cấm rõ |

## Ảnh hưởng

- `BLOCKED` → dừng ngay ở triage, không tốn Quant/Engineering.
- `HIGH` → vẫn build, nhưng Legal full review là gate bắt buộc (đúng lifecycle hiện tại).
- `LOW`/`MEDIUM` → tiếp tục; full Legal review vẫn chạy ở cuối như cũ.

## Quyết định cần Founder

- [ ] Đồng ý thêm **Legal Triage** vào lifecycle?
  - Nếu có → cập nhật `governance/PRODUCT_LIFECYCLE.md` (thêm state + 1 gate triage).
  - Chỉ sửa `CLAUDE.md` nếu Founder muốn ghi thành Constitution rule.
- [ ] Legal Triage do agent nào chạy? (đề xuất: Legal Agent, chế độ "triage" nhẹ, không thay full review)

## Không làm

- Không tự sửa `CLAUDE.md`.
- Không đổi Constitution khi chưa Founder approve.

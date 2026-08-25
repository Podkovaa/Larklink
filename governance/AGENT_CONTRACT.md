# Agent Contract Schema

Mọi agent của OPC **phải có contract**. Contract = bộ 5 file trong folder phòng ban, cộng với dòng tương ứng trong [AGENT_PERMISSION_MATRIX.md](AGENT_PERMISSION_MATRIX.md).

## Bộ 5 file bắt buộc

| File | Nội dung | Ngôn ngữ |
|---|---|---|
| `README.md` | Định hướng con người: phòng ban làm gì, phase nào | Tiếng Việt |
| `ROLE.md` | Mission, responsibilities, scope boundary | English (spec) |
| `INPUTS.md` | Danh sách inputs (artifact/interface) | English |
| `OUTPUTS.md` | Danh sách outputs (artifact/interface) | English |
| `PERMISSIONS.md` | `CAN` / `CANNOT` + dòng matrix | English |

## `PERMISSIONS.md` — chuẩn `CAN` / `CANNOT`

Mỗi agent phải khai báo rõ:

```markdown
## CAN
- <được phép làm gì>

## CANNOT
- <bị cấm làm gì>

## Matrix
Read: <scope> | Write: <scope> | Execute: <scope> | Approve: <scope> | Release: No
```

## Nguyên tắc bắt buộc cho mọi contract

1. **`Release: No`** cho mọi agent. Chỉ Founder có `Release: YES`.
2. **`CANNOT modify Constitution / governance`** luôn có mặt.
3. **Không agent nào được bypass Risk Engine** (Constitution Rule #2).
4. **Legal Agent** phải ghi rõ: *"not a substitute for qualified legal counsel"*.

## Đăng ký agent mới

Khi thêm agent mới: tạo 5 file contract → thêm dòng vào `agents/REGISTRY.md` → thêm dòng vào `AGENT_PERMISSION_MATRIX.md` → cập nhật `AGENCY_AGENTS_MAPPING.md` nếu có nguồn từ `agency-agents/`.

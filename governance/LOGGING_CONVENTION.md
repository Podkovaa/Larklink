# Logging Convention

> Áp dụng cho toàn bộ system, đặc biệt trading core. Mục tiêu: audit trail + truy vết release/execution.

## Nguyên tắc

1. **Không bao giờ log secret** (API key, token, credentials) — redact trước khi ghi.
2. **Mọi quyết định execution phải có log** (audit trail): signal, risk decision, order, fill, reject.
3. **Log phải đủ để tái hiện** "tại thời điểm X, hệ thống làm gì, vì sao".

## Mức log (thống nhất)

| Mức | Dùng khi |
|---|---|
| `ERROR` | Fail, exception, incident |
| `WARN` | Bất thường nhưng không fail (vd: market data chậm) |
| `INFO` | Sự kiện quan trọng (gate PASS/BLOCK, release, order) |
| `DEBUG` | Chi tiết dev (không bật ở production) |

## Định dạng (gợi ý)

```
<TIMESTAMP> <LEVEL> <component> <event> <context>
```

## Log quan trọng bắt buộc

- Gate verdict (Build/Beta/Release) — ai quyết, kết quả, lý do.
- Risk decision (approve/block) và lý do.
- Kill switch trigger.
- Fail-closed trigger (NO TRADE + lý do).
- Release record (transaction) — trỏ tới `artifacts/release/`.

## Ghi chú

- Logging không thay thế artifact: **log là transient, artifact là persistent** (Artifact First).

# Binance Integration

> **Vai trò:** Exchange + Market + Execution venue (qua Exchange Adapter).

## Exchange Abstraction

```
Product → Execution Interface → Exchange Adapter → Binance
```

- Chỉ implement **Binance Spot** ở Phase 1, nhưng adapter sẵn sàng Bybit / OKX.

## Security (bắt buộc — CLAUDE.md §2.7, §8)

| Quy tắc | Chi tiết |
|---|---|
| Không cấp withdrawal/transfer | Constitution Rule #7 |
| Testnet trước mainnet | bắt buộc |
| IP whitelist | chỉ IP xác định |
| Least privilege | quyền tối thiểu |
| Sub-account riêng | tách tài khoản, số dư giới hạn |
| Key rotation | xoay key định kỳ |
| Không lộ key cho LLM | Secret Manager là ranh giới duy nhất |

> Binance khuyến nghị: testnet, IP restriction, least privilege, không bật withdrawal cho agent trading.

## Phase 0

- Chỉ định nghĩa boundary. Chưa code execution, chưa tạo API key.

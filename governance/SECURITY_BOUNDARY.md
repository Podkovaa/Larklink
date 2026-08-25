# Security Boundary & Credential Architecture

> Nguồn: `CLAUDE.md` §2, §6 (Rule #7, #10, #11). Làm NGAY ở Phase 0, không để tới Phase 1.

## 1. Credential Boundary (bất biến)

```
AI Agent
   │  (KHÔNG BAO GIỜ thấy raw credential)
   ▼
Trading Service (deterministic)
   ▼
Execution Service
   ▼
Secret Manager   ← nơi DUY NHẤT chứa API secret
   ▼
Exchange
```

- Agent chỉ được gọi **approved tool/interface**. Không được đọc raw credentials.
- **Secret Manager** là ranh giới: API key/secret chỉ nằm ở đây, cấp theo least privilege, có key rotation.

## 2. Secrets & Permissions

| Quy tắc | Chi tiết |
|---|---|
| Không cấp withdrawal/transfer | Constitution Rule #7 |
| Isolation per customer/account | credentials tách theo từng account, không lộ cho LLM |
| Least privilege | chỉ cấp quyền tối thiểu cần thiết |
| IP whitelist | chỉ cho phép IP xác định |
| Key rotation | xoay vòng key định kỳ |
| Testnet trước mainnet | bắt buộc |

## 3. Kill Switch (Constitution Rule #10)

Mọi automated trading product **phải có kill switch chạy độc lập**, không phụ thuộc AI:
- Tắt được execution ngay lập tức bằng một hành động riêng.
- Không đi qua LLM/AI layer.

## 4. Fail-Closed (Constitution Rule #11)

Khi dữ liệu/control/state thiếu hoặc mâu thuẫn → **NO TRADE**:

| Tình huống | Hành động |
|---|---|
| Market data unavailable | NO TRADE |
| Position state unknown | NO TRADE |
| Risk engine unavailable | NO TRADE |
| Exchange account state inconsistent | NO TRADE |
| Duplicate execution detected | STOP |

## 5. Exchange Abstraction (CLAUDE.md §2.7)

```
Product → Strategy/Signal Interface → Trading Core → Risk Engine → Execution Interface → Exchange Adapter → Binance
```

- Chỉ implement Binance Spot ở Phase 1, nhưng kiến trúc sẵn sàng Bybit/OKX.
- Product chỉ ra intent/signal; Trading Core quyết execution.

## 6. MCP = optional integration, không phải core

- MCP chỉ là **interoperability layer** (xem `integrations/mcp/`).
- Không xây business logic phụ thuộc MCP.
- Không build MCP TradingView ở Phase 0 — chỉ định nghĩa boundary.

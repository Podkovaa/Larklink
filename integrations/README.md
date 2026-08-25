# Integrations

> Nơi định nghĩa boundary cho các integration bên ngoài. **Phase 0 chỉ định nghĩa boundary — chưa build.**

## Nguyên tắc

1. **Exchange abstraction** (CLAUDE.md §2.7): `Product → Strategy/Signal Interface → Trading Core → Risk Engine → Execution Interface → Exchange Adapter → Exchange`. Không để product phụ thuộc trực tiếp một exchange.
2. **MCP = optional interoperability, KHÔNG là core.** Business logic không phụ thuộc MCP.
3. **Security boundary** (xem `governance/SECURITY_BOUNDARY.md`): agent không thấy raw credential.

## Các thư mục

| Thư mục | Nội dung |
|---|---|
| `tradingview/` | Visualization + Strategy + Signal Interface |
| `binance/` | Exchange Adapter (Binance Spot trước) |
| `mcp/` | MCP = optional integration interface |

# MCP Integration

> **MCP = optional interoperability layer, KHÔNG phải core architecture.**

## Nguyên tắc (CLAUDE.md §2.3)

- MCP nằm ở **integration/agent layer**, không nằm ở core trading logic.
- Nếu MCP đổi, Trading Technology vẫn chạy.
- `MCP-ready` về kiến trúc, nhưng **business KHÔNG phụ thuộc MCP bên thứ ba**.

## Các đường (không loại trừ nhau)

```
AI Trading System
   ├── Native API
   ├── Webhook
   ├── MCP
   └── Other integrations
```

## Phase 0

- **Chưa build MCP TradingView.**
- Chỉ định nghĩa: MCP là optional interface. Việc adopt MCP nào sẽ qua Security + Legal review (như mọi external integration).

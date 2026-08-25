# TradingView Integration

> **Vai trò:** Visualization + Strategy + Signal Interface (KHÔNG phải Execution Interface).

## Đường chính thức / ổn định

```
Pine Script (invite-only) → Alert → Webhook → Trading Core
```

- Bán **invite-only Pine Script** (script đóng source, tác giả kiểm soát access — TradingView xác nhận là cách chính thức cho paid scripts).
- TradingView Alert → Webhook → Execution Engine → Binance. **Không cần TradingView MCP để có automation.**

## Đường thử nghiệm / AI

```
TradingView Desktop → MCP → AI Agent
```

- Các TradingView MCP hiện tại đều **unofficial/community**, dùng API nội bộ/undocumented hoặc CDP. **Không lấy làm dependency cứng của commercial core.**

## Constraint của TradingView (khi bán invite-only script)

- Không misleading performance claims, không guarantee, không fake backtest, không leak future data.
- Strategy description phải minh bạch; không spam; tôn trọng IP; chỉ bán invite-only/paid-space, không bán private scripts.

> Đây là lý do Legal Agent + Product QA là gate trước release.

## Phase 0

- Chỉ định nghĩa boundary. Chưa build MCP TradingView, chưa viết Pine Script.

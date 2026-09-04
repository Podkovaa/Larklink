# OPC Desk OS — Chuẩn tham chiếu Bot Trading Production (Baseline v0.1)

> Ngày: 2026-08-26 · Tag: `opc-desk-os-arch-v0.1` · Trạng thái: **REFERENCE / INPUT THIẾT KẾ** (chưa phải quyết định ràng buộc)
> Vai trò: Agent (em) tổng hợp từ research bot trading crypto + xác minh Binance/OKX; bổ trợ cho `governance/DESK_OS_RFC.md`. Founder chốt khi đưa vào spec.

---

## 1. Mục đích

Baseline này để: (a) benchmark các module pj03/pj04/OPC với chuẩn production; (b) dùng làm input khi soạn M1 spec; (c) làm nền cho Crypto Trading Bot Architecture V2 của toàn dự án. Không thay RFC, không sửa Constitution.

---

## 2. Nguyên tắc chuẩn production (tóm tắt từ research)

1. **Bot ≠ strategy.** Trading system là pipeline nhiều lớp; strategy chỉ là một module sinh signal.
2. **Pipeline 10 lớp:** Market Data → Feature → Regime → Strategy/Signal → Portfolio/Sizer → Risk Engine → Execution → Reconciliation → Journal → Monitoring. Kèm vòng feedback: Journal → Analytics → Strategy/Risk feedback.
3. **Strategy tạo Signal object, không tạo order.** Signal (symbol/direction/setup/confidence/entry/stop/target) → Portfolio quyết định size → Risk có quyền nói NO → Execution quyết định loại lệnh.
4. **Risk là deterministic, không phải AI.** Daily loss/exposure/max position/drawdown/liquidity/kill switch. Strategy hay AI nói BUY vẫn có thể bị DENY.
5. **Statistical edge ≠ tradable edge.** Ví dụ research: reversal gross ~1.3 bp/trade nhưng chi phí round-trip ~5 bp → net âm. Phải trừ fee + spread + slippage + latency + impact trước khi kết luận có edge.
6. **Regime-gated strategy selection.** Trend ON khi BULL, Grid ON khi RANGE, tắt khi regime ngược. Strategy selection phụ thuộc regime là kiến trúc cao hơn if-else đơn lẻ.
7. **State machine + fail-safe.** Các trạng thái DATA_READY → REGIME_READY → SIGNAL_READY → RISK_CHECK (PASS/EXECUTE/MANAGE/EXIT) · exchange mất kết nối → DEGRADED → RECOVERY · risk violation → KILL SWITCH → HALT. Khớp Constitution Rule #10/#11 (fail-closed).
8. **Event-driven, không poll.** CANDLE_CLOSE → Feature → Regime → Strategy; ORDER_FILLED → Position/Risk/Portfolio update.
9. **Reconciliation liên tục:** System state vs Exchange state → detect lệch (vd bot nghĩ 0.50, sàn 0.47) → reconcile. Retail bot hay bỏ qua.
10. **Journal mọi trade:** signal/regime/entry/exit/size/risk/fees/slippage/MFE/MAE/PnL/R/reason → analytics (n lớn mới có ý nghĩa).
11. **Monitoring health + alert human:** websocket/REST status, latency, order rejection, position mismatch, PnL, drawdown, exposure.
12. **AI = reasoning layer phía trên deterministic system**, không được bypass Risk/kill switch/exposure/execution safety.

---

## 3. Phân loại bot & hệ quả cho Desk OS

| Nhóm | Edge | Cảnh báo từ research | Hệ quả Desk OS |
|---|---|---|---|
| DCA | Accumulation/discipline | Không phải alpha; downtrend dài = automated bag holding | Không dùng làm trụ lời; chỉ tích sản hỗ trợ |
| Grid | Mean reversion (range) | Chết khi trend mạnh; inventory + unrealized loss | Bật/tắt theo regime (chỉ RANGE) |
| Trend/Momentum | Bắt xu hướng | Gần hướng SET-006 nhất; chờ giá chứng minh | Desk futures đầu (P0) — theo D18 |
| Mean Reversion | Về mean | Edge bp-level dễ bị cost nuốt | Chỉ khi cost model thật sự rẻ + n đủ |
| Arbitrage | Chênh lệch giá | Latency/vốn rải/funding/partial fill | P3 khi vốn ≥ $2k |
| Market Making | Spread/liquidity | Inventory + adverse selection phức tạp nhất | P4 khi vốn ≥ $10k |
| AI/Agentic | Reasoning/decision-support | KHÔNG phải strategy riêng; là lớp trên quant core | Đúng kiến trúc OPC (deterministic core + AI reasoning) |

> Kỷ luật cốt lõi: **edge sau cost mới là edge bán/chạy được** — mọi desk phải qua backtest reproducible + cost model + paper trước live (D19).

---

## 4. Mapping module hiện tại (pj03/pj04/OPC) với chuẩn production

| Chuẩn production | pj04 (Futures) | pj03 (Spot) | Việc cần làm | Ưu tiên |
|---|---|---|---|---|
| Market Data | ✅ MDE (WS+REST+reconcile+health, 18 tests) | ✅ có | Giữ; mở rộng OKX sau | — |
| Feature Engine | ✅ indicators (EMA/RSI/ATR/ADX Wilder...) | ✅ indicators.py | Chuẩn hoá 1 nguồn feature chung | P2 |
| Regime Engine | ⚠️ trong spec 12 tầng, cần xác nhận implement | ⚠️ regime_agent có, chưa chuẩn hoá | Chốt định nghĩa regime + dùng để gate desk | **P1** |
| Strategy/Signal | ✅ SET-006 pure + signal/entry/SL/TP/trail | ⚠️ logic rải agents/config | Strategy module versioned (D13) | **P1** |
| Portfolio/Sizer | ❌ chỉ cap | ❌ | Sizing theo risk (risk/trade ÷ stop distance) + exposure cap | **P1** |
| Risk Engine | ❌ chưa có engine độc lập | ⚠️ risk/* implement nhưng CHƯA wire (R2) | Build RiskEngine + wire vào signal path | **M1** |
| Execution | ⚠️ paper only, chưa mainnet | ❌ execution rỗng | Adapter Binance trước (OKX sau); testnet → mainnet gate | **M1–M2** |
| Reconciliation | ⚠️ account polling testnet, cần expected-vs-actual | ❌ | Build state reconciliation | **M1** |
| Journal | ✅ journal JSONL append-only | ⚠️ DB schema nhưng zero INSERT | Chuẩn hoá journal chung cho Desk OS | **M1** |
| Monitoring/Alert | ✅ Telegram notify | ⚠️ Telegram var chưa dùng | EOD aggregator + health monitor + scheduler | **M1** |
| Kill Switch | ❌ code-only (D14) | ⚠️ class in-process chưa ai instantiate | Executable: in-process gate + watchdog + Telegram | **M1** |

> Kết luận: **pj04 gần chuẩn nhất** (MDE + journal + parity + notify). Thiếu tập trung toàn hệ: Portfolio/Sizer, Risk+kill-switch, Reconciliation, Monitoring/EOD — đúng nhóm red flag P1-01, phải đóng trước khi bất kỳ desk live (M1).

---

## 5. Reference flow Desk OS (áp chuẩn research)

```
EVENT (candle close / trade / funding / order)
  -> Market Data -> Feature -> Regime
  -> Strategy (bật theo regime) -> Signal object
  -> AI reasoning (score/filter — KHÔNG quyết định lệnh)
  -> Portfolio / Sizer (risk/trade, exposure, max pos)
  -> RISK ENGINE (NO allowed) <-- Kill switch / fail-closed
  -> Execution (market/limit/TWAP... retry/reconcile)
  -> Exchange (Binance / OKX)
  -> Fills -> Reconciliation -> Journal -> Analytics
  -> Strategy / Risk feedback
```

Trạng thái: `DATA_READY → REGIME_READY → SIGNAL_READY → RISK_CHECK → PASS/EXECUTE → POSITION → MANAGE → EXIT → CLOSED` · sự cố: `→ DEGRADED → RECOVERY` · vi phạm: `→ KILL SWITCH → HALT`.

---

## 6. Exchange layer — Binance & OKX chỉ là Execution Provider (đã xác minh nguồn)

### 6.1 Xác minh 2026-08-26 (web)
- **OKX Agent Trade Kit**: có thật — MCP server chính thức (github `okx/agent-trade-kit`) nối AI agents với spot/swap/futures/options/grid bots; tài liệu OKX + FAQ. Permissions: read_only / trade / withdraw; credentials giữ local, không expose cho LLM; signing local; có demo.
- **Binance Ai Pro**: có thật — AI trading account riêng, AI API key KHÔNG có quyền withdrawal/transfer; backtesting + market data cho AI; chạy trên OpenClaw.
- **Binance Agent OS**: có thật — developer platform nối AI agents với trading/market data/wallet/payment/on-chain.

### 6.2 Kiến trúc OPC giữ nguyên + học pattern
1. OPC xây **Trading OS riêng**; Binance/OKX (Ai Pro/Agent OS/Agent Trade Kit) chỉ là **Execution/Capability Layer** — không lấy làm core (research cũng khuyến nghị vậy).
2. **ExchangeAdapter interface chung**: get_balance/get_positions/get_market_data/create_order/cancel_order/modify_order/get_open_orders/get_order_status/get_funding_rate/get_open_interest → BinanceAdapter, OKXAdapter. Strategy không biết đang trade sàn nào.
3. **Pattern security học từ sàn**: (a) tài khoản/sub-account RIÊNG cho bot, key chỉ read_only+trade, bind IP, không withdraw — khớp Rule #7; (b) secret không bao giờ vào LLM, signing local; (c) testnet/demo → mainnet; (d) permission-aware (tool chỉ expose theo quyền key) — chuẩn cho việc OPC cấp tool cho agent.
4. **Không để AI trực tiếp tạo order** — ngay cả sàn cũng cảnh báo AI-generated actions có thể gây real trade + loss (hallucination/latency/lỗi kỹ thuật). AI đề xuất → Policy quyết định → Execution thực thi.
5. Ghi chú kỹ thuật: khi Engineering viết adapter phải verify chi tiết endpoint/permission bằng docs chính thức mới nhất (Binance/OKX), + Security review.

---

## 7. Hệ quả chiến lược với vốn $500

1. Research xác nhận DCA/Grid **không phải alpha** — không nên kỳ vọng chúng kiếm lời đều; vai trò là hỗ trợ/range-play có regime gate.
2. Mean reversion bp-level dễ chết vì cost → không ưu tiên ở vốn nhỏ.
3. Trend (SET-006) đúng hướng nhưng edge đang marginal (+0.07/+0.14R) → giữ kỷ luật: paper → gate → small live, không vội tăng vốn.
4. MM/ARB cần vốn + hạ tầng lớn → P3/P4 (đã ghi RFC §4/§5).
5. Kỳ vọng thực tế phase đầu: học vận hành + negative evidence cũng là tài sản (D3); KPI nhấn risk/discipline/adherence hơn P&L tuyệt đối.

---

## 8. Việc tiếp theo (gắn RFC M1)

1. Khi Founder approve `DESK_OS_RFC.md` §11 → M1 spec soạn theo baseline này: Journal/NAV/EOD, Reconciliation, RiskEngine + Kill switch executable, Sizer cho desk đầu.
2. Adapter: thiết kế interface chung; Binance trước, OKX sau — Founder chốt dùng thư viện (okx-sdk/CCXT) hay tự implement REST/WS.
3. Xác minh official docs khi build adapter (Engineering + Security).

---

## 9. Sources (xác minh 2026-08-26)

- OKX Agent Trade Kit: https://github.com/okx/agent-trade-kit · https://www.okx.com/learn (Agent Trade Kit)
- Binance Ai Pro: https://www.binance.com/en/support/announcement (Introducing Binance Ai Pro Beta) · Binance Academy (Binance Ai Pro guide)
- Binance Agent OS: https://www.binance.com/en/blog/ecosystem (Built for AI Agent Integration) · Binance Academy (How Binance Agent OS Is Changing Crypto Trading)

---

> Nguyên tắc: Agent đề xuất, Founder chốt. Baseline này là tài liệu tham chiếu — chỉ có hiệu lực thiết kế khi Founder đưa vào spec sau khi approve RFC.
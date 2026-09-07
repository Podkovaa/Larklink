# OPC SYSTEM SPEC — Systematic Investment Management System (Tier-1 v1.0)

> Ngày: 2026-09-07 · Tag: `opc-system-spec-v1.0` · Trạng thái: **DRAFT cho Founder review — thay thế framing product-era (D26) cho bộ máy vận hành; chưa cấp vốn cho strategy nào**
> Nguồn tích hợp: `STRATEGY_UNIVERSE_MARKET_NEUTRAL_2026-09-07.md` (R&D tiếp nhận) · `FUND_OS_RESEARCH_REVIEW_2026-09-07.md` (định vị + N1–N8) · tài liệu kỹ thuật Tier-1 do Founder cung cấp (S01–S05) · các tài liệu OPC còn hiệu lực (mục §14).
> Nguyên tắc bất biến (Constitution): deterministic core owns truth/risk · AI chỉ Recommend · Risk Engine veto độc lập · kill switch/fail-closed · không leverage/martingale · Artifact First · mọi chiến lược qua gate Research→Backtest→OOS→Stress→Paper→Small Capital→Production. Không "BACKTEST → LIVE".

---

## 1. Định vị & phạm vi

OPC (hiện tại) = **công ty quản lý quỹ/vốn hoạt động systematic — kiếm lợi nhuận từ quản lý dòng tiền, vốn và đầu tư (prop trước; external để xa)**. KHÔNG kinh doanh/bán sản phẩm Trading Technology (hết hiệu lực so với D26/product-era).

- Chạy **Binance-first** (spot + USD-M futures), kiến trúc sẵn sàng venue khác (OKX/Bybit) qua **ExchangeAdapter**.
- Đơn vị vận hành: **OPC CAPITAL → Capital Allocation → Strategy Pool (S01–S05) → Portfolio Engine → Hedge Engine → Risk Engine → Execution Engine → Venues**.
- Giai đoạn hiện tại = **RESEARCH & BACKTEST** (TASK-001…010): KHÔNG code execution live.

## 2. Nguyên tắc chung (áp mọi strategy)

1. **1x per leg** trong research — không vay/borrow leverage tăng notional; martingale = OFF; trung bình giá khi lỗ = OFF. Futures vẫn cần margin/collateral; không giả định spot balance tự thành futures collateral (cross-product collateralization = research item riêng).
2. **Reserve ≥ 20%** deployable: AUM C → Deployable = C×(1−R). Delta-neutral spot/perp 1x: N + N collateral ⇒ Capital ≈ 2N ⇒ N ≤ Deployable/2.
3. **Funding interval KHÔNG hard-code 8h**: engine đọc động funding interval + cap/floor + mark/index theo từng contract (Binance có thể thay đổi dưới điều kiện cực đoan).
4. **P&L đầy đủ**: Gross − fees − funding − slippage − spread − financing − transfer/withdrawal − opcost = Net; đồng thời tách Realized/Unrealized/Carry/Execution/Hedge/Residual-Beta/Fees/Funding. Không chỉ lưu net_profit.
5. **Risk metrics bắt buộc**: Return/AnnReturn/AnnVol/Sharpe/Sortino/MaxDD/Calmar/PF/Expectancy/WinRate/AvgWin/AvgLoss; Gross/Net/Avg/Peak exposure; LiquidityUtil/Turnover/Fee÷Gross/Funding÷Gross; TailLoss/VaR/ES/StressLoss. Market-neutral thêm: Residual Beta, Hedge Error, Basis/Funding/Venue exposure.
6. **"Neutral ≠ risk-free"**: đánh giá mọi strategy theo Market + Basis + Funding + Liquidity + Execution + Counterparty/Venue + Operational + Model risk.
7. **Threshold trong doc này là research gates để test sensitivity — KHÔNG phải config sản xuất.** Sau khi có dữ liệu thật, thay bằng empirical thresholds của OPC.

## 3. Kiến trúc hệ thống (canonical)

~~~text
                      OPC CAPITAL (prop; reserve ≥ 20%)
                                │
                       CAPITAL ALLOCATION
                                │
        ┌───────────────────────┼────────────────────────┐
        ▼                       ▼                        ▼
   DIRECTIONAL               CARRY                  RELATIVE VALUE
   (S01 SET-006)        (S02 Funding · S03 Basis)   (S04 Stat Arb · S05 Cross-Venue)
        │                       │                        │
        └───────────────────────┼────────────────────────┘
                                ▼
                        PORTFOLIO ENGINE            HEDGE ENGINE
                        (allocation · correlation ·   (delta/beta · deadband
                         gross/net · capital util)      rebalance)
                                └──────────┬────────────┘
                                           ▼
                                    RISK ENGINE
                          (market · liquidity · venue · pre-trade ·
                           portfolio · kill switch) — VETO độc lập
                                           ▼
                                    EXECUTION ENGINE
                          (order manager · fill reconciliation ·
                           atomicity · rate-limit/backoff)
                                           ▼
                          ExchangeAdapter → Binance / OKX / Bybit
~~~

- **Strategy KHÔNG tự quyết vốn.** Strategy chỉ nói "có opportunity" → Portfolio Engine cấp $X → Risk Engine chốt risk tối đa $Y → Hedge Engine chốt exposure còn lại Z → Execution mới được execute (Decision Object §11).
- AI/agent nằm phía trên: Research (opportunity/estimate), KHÔNG được quyết định risk/vốn.

## 4. Strategy Universe & Tier

4 nhóm: CARRY (funding/basis/lending/staking) · ARBITRAGE (cross-X/perp-perp/CEX-DEX/stat-arb/liquidation-MEV) · VOLATILITY (options) · ALPHA (trend/momentum/MR/cross-sectional/regime).

| Tier | Nội dung | Khi nào |
|---|---|---|
| **1** | S01 Trend · S02 Funding · S03 Basis · S04 Stat-Arb · S05 Cross-Venue | Spec này (P0/P0/P0/P0/P1) |
| **2** | Cross-sectional stat-arb · Staking+hedge · Options vol/gamma · LP+hedge | Sau Portfolio/Hedge engine + Tier-1 sạch |
| **3** | CEX-DEX/MEV · Liquidation bots · HFT · Options MM · DeFi leverage | Chưa có moat — chỉ research |

## 5. Tier-1 Strategy Specs

### S01 — SET-006 Directional Trend (alpha, net long/short)
- Return: market trend + regime filter + breakout/momentum alpha (không hedge mặc định; optional partial beta hedge).
- Sizing: Position Notional = Risk Budget / Stop Distance %.
- Giữ nguyên signal logic SET-006 hiện tại (Donchian breakout + BTC regime + breadth + ATR) khi đánh giá; test exit độc lập (A hiện tại / B profit-EMA / C EMA50 / D swing-low trail / E ATR trail).
- Risk (research): trade ≤ 0.5% NAV; open risk ≤ 2% NAV; soft DD 5%; hard DD 8% → NEW ENTRY OFF, exit theo deterministic policy.
- Data: spot+futures OHLCV/volume/trades/high-low/funding/OI/mark/index/spread proxy; TF 1m–1D; ≥ 3 năm (2021→nay). PASS: OOS expectancy>0, PF≥1.2, Sharpe≥0.75, không 1 năm chiếm >50% P&L, dương ≥2 regime, MaxDD≤8%. STRONG PASS: PF≥1.4, Sharpe≥1.0, ≥3 regimes. FAIL: expectancy≤0 / PF<1.0 / edge biến mất sau fee/slippage / 1 regime tạo gần hết P&L / kết quả không ổn định theo param.

### S02 — Spot–Perp Funding Arbitrage (carry, delta-neutral)
- LONG spot + SHORT perp; hedge ratio 1.00 theo **delta/notional** (không đếm lệnh); chỉnh theo contract multiplier/fee/fills/inventory.
- Net P&L = Spot P&L + Perp P&L + Funding − fees − slippage − financing. Funding P&L = Perp Notional × Funding Rate (short nhận funding khi rate dương).
- **Entry không chỉ vì funding>0**: Expected Net Carry ≥ threshold (vd ≥0.10%/7d tương đương ann ≥5% sau chi phí) trong đó Net Carry = Expected Funding − entry/exit costs − expected reversal − execution buffer. Funding interval động.
- Exit: carry tương lai < threshold / funding âm kéo dài / hedge error vượt / basis stress / thanh khoản kém / venue risk — không dùng price stop làm exit chính.
- Capital: 1x conservative, capital ≈ 2N; isolated margin, effective leverage 1x, excess collateral buffer. Risk: allocation ≤ 25% deployable; single-asset matched ≤ 10% NAV; residual delta ≤ 0.5% NAV; hedge error ≤ 0.25% NAV; free collateral ≥ 50% margin. Emergency: mismatch > 1% NAV → PAUSE + REPAIR.
- Stress bắt buộc gồm **leg failure 1 chiều** (spot filled/perp chưa, và ngược lại), funding ±0.05%/interval, interval change, basis ±2%, liquidity −50%, exchange outage.
- PASS: net ann >3%, Sharpe>1.0, positive net carry after all costs, MaxDD<3%, hedge error<0.5% NAV, không stress nào >5% NAV loss. STRONG: ann>5%, Sharpe>1.5, MaxDD<2%, carry dương ≥70% rolling 30D. FAIL: hết lợi nhuận sau fee/slippage / reversal gây loss / hedge error lấn carry / leg failure / chỉ sống 1 bull regime.

### S03 — Spot–Futures Basis Arbitrage (carry, delta-neutral)
- LONG spot + SHORT fixed-maturity future; hedge theo notional. Basis = (F−S)/S; ann = basis×365/DTE; log version ln(F/S)×365/DTE — tính cả hai.
- **Không vào chỉ vì basis cao**: Net Basis = AnnBasis − financing − fees − slippage − buffer > gate (test 3/5/7/10% ann để tìm ngưỡng kinh tế).
- Exit: giữ tới convergence/expiry; sớm khi net basis còn lại < min / thanh khoản kém / gần settlement / hedge error.
- **Không backtest delivery futures bằng continuous-contract** — phải tái dựng contract thật tradable tại từng timestamp (contract-level klines + expiry metadata; /dapi cho coin-margined nếu dùng).
- Risk: allocation ≤ 25% deployable; 1 maturity ≤ 10% NAV; basis stress 2%; collateral buffer ≥ 50%; DTE concentration ≤ 30% (đa dạng Near/Next/Quarter nếu thanh khoản cho phép).
- Stress quan trọng nhất: **basis nới rộng trước khi hội tụ** (vị thế đúng kinh tế nhưng MTM lỗ lớn tạm thời).
- PASS: net ann>3%, Sharpe>1.0, carry dương ≥2 năm, MaxDD<5%, không basis blowout. FAIL: gross basis đẹp nhưng net ≤ 0 sau financing/fee/slippage; chỉ dựa 1 maturity/1 giai đoạn ngắn.

### S04 — Statistical Arbitrage / Pairs (relative value, beta-neutral)
- **Bắt đầu PERP A + PERP B** (cùng derivatives venue; tách biệt khỏi S02 để test riêng câu hỏi relative pricing). β bằng rolling regression ln A = α + β ln B + ε (hoặc Cov/Var). Spread = lnA − β lnB; z = (S−μ)/σ.
- Entry |z|≥2.0 (test 1.5/2.0/2.5/3.0), không tối ưu threshold trên full data. Exit z→0 (hoặc |z|<0.5); time-stop > 3× half-life; emergency: cointegration vỡ.
- **Bắt buộc kiểm tra stationarity**: ADF/KPSS/Engle-Granger/Johansen + rolling stability; chỉ dùng rolling estimation — cấm future data vào β/μ/σ/cointegration.
- Risk: pair ≤ 5% NAV; tổng stat-arb ≤ 20% NAV; residual BTC/ETH beta ≤ 0.10; trade loss ≤ 0.5% NAV; DD ≤ 5%; **kiểm soát factor concentration** (SOL/ETH, BNB/ETH, AVAX/SOL có thể là 1 alt-beta factor).
- Stress quan trọng nhất: **correlation regime change** (corr→1 / →0), spread ×2/×3, cointegration vỡ, funding differential nới, liquidity −50%, mất 1 leg.
- PASS: OOS expectancy>0, PF≥1.2, Sharpe≥0.75, ≥2 regimes, half-life/holding ổn định. STRONG: Sharpe≥1.2, PF≥1.4, nhiều pair OOS, **corr thấp với S01** (điều kiện sống còn về diversification).

### S05 — Cross-Exchange Funding/Basis (relative value, market-neutral) — P1
- Trade funding/basis differential giữa 2 venue với **collateral/inventory pre-positioned** (KHÔNG giả định transfer tức thời). Hedge 1:1 theo notional/delta, chỉnh multiplier/USDT diff/mark/index/basis.
- Net = Funding_A − Funding_B + basis convergence − fees − slippage − transfer/rebalance − borrowing. Gate: net spread > 5% ann (research); exit khi spread < threshold / mean-revert / venue risk / withdrawal đóng / liquidity / collateral imbalance.
- **Venue Adapter riêng cho từng sàn — không hard-code logic Venue B vào code Binance.**
- Risk: allocation ≤ 10% deployable; venue ≤ 5% NAV; asset ≤ 5% NAV; collateral utilization ≤ 50%; reserve ≥ 50%; **venue withdrawal disabled → NEW POSITION OFF**.
- Stress: outage/freeze từng venue, funding reversal, interval change, index divergence, collateral haircut, stablecoin depeg, API/network. Metric chốt: **max loss khi 1 venue không khả dụng**.
- PASS: net ann>5%, Sharpe>1.0, positive net spread, venue-outage stress < 3% NAV, collateral < 50%, ≥ 2 năm. STRONG: ann>8%, Sharpe>1.5, corr thấp với S01/S02. FAIL: lợi nhuận biến mất sau rebalance cost / phụ thuộc transfer tức thời / outage gây catastrophic exposure / spread không ổn định / capacity quá thấp.

## 6. Portfolio & Cross-Strategy

- Không chấm theo strategy Sharpe — chấm **Portfolio Sharpe** với covariance: Portfolio Risk = sqrt(w'Σw).
- Bắt buộc tạo **correlation matrix S01–S05**; quan tâm corr(S01,S02/S03/S04). Strategy lợi nhuận cao nhưng corr 0.8 với S01 giá trị diversification thấp.
- Allocation khởi điểm research: S01 35% · S02 20% · S03 15% · S04 15% · S05 5% · Cash 10%. KHÔNG optimize chỉ theo Sharpe (xét vol/DD/corr/liquidity/capacity/stress).
- Portfolio limits (research guardrail, chưa phải production policy): Gross ≤ 150% NAV · Net directional ≤ 40% NAV · neutral ≤ 100% NAV · strategy risk ≤ 2% NAV mỗi strategy · aggregate open risk ≤ 6% NAV · soft DD 5% / hard DD 8% · cash ≥ 20% · 1 venue ≤ 50% · 1 asset ≤ 30%.

## 7. Hedge Engine & Execution

- **Hedge Engine** (component mới, deterministic): input positions/prices/beta/delta/funding/basis/vol/corr → output target/current hedge, hedge error, required rebalance. Ví dụ target BTC delta +20k, current +27k ⇒ hedge −7k khi |error| > threshold.
- **Deadband rebalance** (vd ±0.5%) — không rebalance liên tục để fee không ăn hết carry.
- **Atomicity — pair = 2 legs, state machine**: INIT → LEG_A_PENDING → LEG_A_FILLED → LEG_B_PENDING → BOTH_FILLED. LEG_A_FILLED + LEG_B_FAILED ⇒ hedge ngay; không để strategy chạy tiếp như pair đã hoàn thành.
- Backtester yêu cầu: multi-leg, partial fills, slippage, maker/taker, funding, margin, liquidation, expiry, depth, latency, execution failure, hedge delay. **Không mặc định fill tại close** — phải hỗ trợ bid/ask/spread/market impact (nền: Binance depth + bookTicker).

## 8. Research protocol & Promotion

- **Experiment matrix mỗi strategy**: A Gross (no fee/slip) · B Realistic (fee+spread+funding) · C Conservative (fee×1.5, slip×2, latency, partial) · D Stress (fee×2, slip×5, funding/liquidity shock) · E Execution failure (1 leg delay/fail, API interruption). PASS chỉ khi sống được ngoài Test A.
- **Walk-forward** (không random split): Train→Validation→OOS→Roll (vd F1: Train 22–23/Val 24/OOS 25; F2: 23–24/25/26). S02/S03 thêm regime split (funding thấp/vừa/cao/âm; basis compression/expansion).
- **Promotion pipeline**: RESEARCH → BACKTEST → OOS → STRESS → PAPER → SHADOW → SMALL CAPITAL → PRODUCTION. Gate từng chặng có tiêu chí (vd OOS: no look-ahead/survivorship/leakage; Paper→Small: tracking error <20%, funding dự báo vs thực tế trong tolerance, hedge error <0.5%, không operational failure; Small→Prod: net dương, execution ổn định, stress OK, uptime >99%).
- **Kill conditions** ACTIVE→RESTRICTED(DD>soft/liquidity/funding quality)→PAUSED(hedge failure/exchange/model anomaly/regime bất thường)→RETIRED(OOS edge mất/alpha decay/capacity/risk-adjusted không đạt).
- **Decay monitoring**: Edge Decay Ratio = Realized Edge / Expected Edge (>0.8 healthy; 0.5–0.8 warning; 0.3–0.5 restricted; <0.3 retired candidate). Threshold là initial — calibrate bằng simulation.
- **Final PASS matrix** (PRODUCTION_CANDIDATE): OOS expectancy dương · PF>1.0 · realistic costs · stress · walk-forward · no look-ahead · liquidity · execution · failure mode · hedge error · portfolio correlation · capacity · monitoring · kill switch.

## 9. Data & API

- Schema đề xuất (bảng tối thiểu): MarketData(timestamp/exchange/symbol/market_type/bid/ask/mid/mark/index/last/volume/OI/funding_rate/funding_interval); Position(strategy/portfolio/exchange/symbol/side/qty/entry/mark/notional/delta/margin/upnl/rpnl); Hedge(hedge_id/target_delta/current_delta/ratio/error/...); Trade(leg_id/order_id/fee/slippage/status); StrategyP&L(gross/funding/basis/alpha/hedge/fee/slippage/net).
- Research DB tables: strategy_definitions/versions/signals/trades/positions/pnl/metrics; funding_history/basis_history/OI_history/orderbook_snapshots/market_prices; hedge_events/hedge_errors; portfolio_snapshots/capital_allocations/risk_snapshots/stress_results.
- Binance: spot /api/v3/* (exchangeInfo, klines, depth, trades, bookTicker, order) + futures /fapi/v1/* (exchangeInfo, klines, depth, fundingRate, fundingInfo, premiumIndex, openInterest, leverageBracket, symbolConfig, commissionRate, order) + account /fapi/v3/account,balance; WebSocket kline/bookTicker/depth/markPrice; dapi cho delivery/coin-margined.
- **Rate limit (429) + error handling là phần của production design** (backoff), không phải phụ.

## 10. Strategy Contract & Decision Object

~~~text
interface Strategy:
  initialize(); discover_opportunity(); calculate_expected_return();
  calculate_required_capital(); calculate_target_position();
  calculate_hedge(); check_entry(); check_exit(); calculate_risk();
  handle_market_event(); handle_fill(); handle_failure(); generate_metrics();
~~~

Strategy chỉ trả Decision Object, KHÔNG bypass Portfolio/Risk/Execution:
~~~json
{ "strategy_id":"S02", "symbol":"BTCUSDT", "opportunity":"FUNDING_ARBITRAGE",
  "expected_net_return":0.071, "holding_period_hours":168,
  "spot_notional":40000, "futures_notional":40000, "hedge_ratio":1.0,
  "expected_funding":0.009, "expected_cost":0.002, "max_loss":0.012, "confidence":0.82 }
~~~

## 11. Implementation order (agent) — theo sprint, không code 5 strategy cùng lúc

1. **TASK-001**: common market-data schema. 2. TASK-002: S02 funding collector. 3. TASK-003: S02 historical funding dataset. 4. TASK-004: spot/perp synchronized dataset. 5. TASK-005: S02 gross/net P&L simulator. 6. TASK-006: fees+slippage historical. 7. TASK-007: one-leg execution failure sim. 8. TASK-008: S02 walk-forward. 9. TASK-009: S02 stress matrix. 10. TASK-010: outputs s02_funding_arb_research.md + results.json + trades.parquet + stress.json. **S03 chỉ bắt đầu khi S02 có research result đủ sạch.**

- Định nghĩa hoàn thành Tier-1 research: 5 Strategy Specs + 5 Historical Datasets + 5 Backtest Engines + 5 OOS Reports + 5 Stress Reports + 5 Capacity Reports + 5 Execution Models + Portfolio Correlation Matrix + Capital Allocation Model + Portfolio Risk Model + Hedge Engine + Strategy Promotion Gate.

## 12. Tích hợp & ánh xạ vào OPC hiện tại (phần PHÙ HỢP)

| Điểm trong spec | Ánh xạ OPC hiện có | Ghi chú |
|---|---|---|
| Deterministic Risk veto / kill switch / fail-closed | Constitution #1/#2/#10/#11 + SECURITY_BOUNDARY + D14 | Giữ nguyên — Risk Engine = veto độc lập |
| AI recommend only, không quyết risk | Constitution #13 + FOUNDER GATE + FUND_OS L0 | Giữ |
| Reserve ≥ 20% / không leverage / martingale OFF | D17 + D22 + FUND_OS_ARCH §6 | Nhất quán |
| ExchangeAdapter / Binance-first | DESK_OS_BOT_STANDARDS §6 + pj04 exchange-agnostic (DOC-17) | Giữ — S05 thêm Venue Adapter riêng |
| Strategy promotion gate / evidence ladder | D1 + FUND_OS G1/G2 + Quality gates | Spec làm chi tiết hoá D1 |
| SET-006 = S01 | pj04 strategies (SET-006) + D13 | Giữ signal; S01 là fund-layer view |
| Funding/basis/short knowledge | pj04 docs DOC-01 (futures knowledge base) | Tận dụng làm R&D nền |
| NAV/EOD, metrics | FUND_OS L6 (G5) | Spec bổ sung chi tiết P&L/metrics |
| Data/backtest infra | pj04 (core shared) + artifacts/research,quant | Spec định nghĩa schema chuẩn |

## 13. Những điểm CHƯA phù hợp / cần điều chỉnh (note + lý do)

| # | Điểm trong tài liệu nguồn | Vì sao chưa áp nguyên bản | Xử lý |
|---|---|---|---|
| C1 | Repo tree `opc/strategies/…`, `opc/portfolio/…` đặt code trong 1 repo | Trái mô hình hiện tại: OPC = governance/control plane; code trading nằm ở pjNN (pj04 core); D24 (mỗi module repo riêng, merge khi ổn định). Gộp 1 repo = chết governance | Giữ conceptual layout; physical layout theo pj04 + Registry/Integration Ledger |
| C2 | Strategy ID S01–S05 song song SET-00x | D13: strategy phải versioned module (SET-###). Hai hệ ID = nhầm lẫn | Quy ước: **S0x = fund-layer ID**; khi strategy đạt Paper/Small-capital sẽ đăng ký **SET-###** (S01⇄SET-006 giữ sẵn). Ghi vào registry khi tích hợp |
| C3 | Các rating "phù hợp 9/10" (research trước) | Là ý kiến nguồn, chưa qua evidence ladder — OPC chỉ cấp vốn theo spec PASS/OOS | Bỏ ratings làm căn cứ; dùng PASS/FAIL §5 |
| C4 | "S05 P1" + cross-venue ngay từ spec | Cần ≥2 venue live + Execution Router (G4) + collateral pre-position; chưa có hạ tầng | S05 = P1, chỉ research dataset khi đủ 2 venue data |
| C5 | Backtest "Binance-first" nhưng delivery futures/DEX/options nhắc trong spec | Options/DEX = Tier 2/3, không thuộc Tier-1 này | Giữ Tier-1 = spot + USD-M perp/delivery Binance |
| C6 | Threshold cố định (3–8% DD, Sharpe 0.75–1.5…) | Là research gates — nguy cơ bị đọc thành target | Nhấn mạnh §2.7: empirical calibration sau khi có data |
| C7 | Tài liệu viện dẫn Coinbase/Galaxy/AIMA/CME không kèm URL/ngày | Convention OPC (Research/Legal): Source+Date | Bổ sung citation trước khi dùng làm căn cứ chính thức |
| C8 | Lending/Staking/LP/options (universe mở rộng) | Pháp lý (tín dụng) + smart-contract/validator + chưa có infrastructure | Tier 2/3 + Legal triage từng cấu trúc trước khi dùng |
| C9 | "neutral exposure ≤ 100% NAV" dùng "exposure" mơ hồ | Cần định nghĩa Gross/Net/Residual theo §2 | Spec §6 đã định nghĩa; khi code dùng schema thống nhất |

## 14. Doc consolidation — tài liệu cũ hết hiệu lực theo định hướng mới

> Nguyên tắc: phần GIỮ vẫn đúng (quyết định kỹ thuật/security/constitution) được dồn vào doc này hoặc giữ nguyên; phần product-era/song song định hướng mới được **xoá hoặc archive**. Danh sách đề xuất — chờ Founder duyệt trước khi thao tác (đề xuất ở chat).

- **XOÁ (product-era, mâu thuẫn định hướng mới):** `PRODUCT_LIFECYCLE.md`, `PRODUCT_QUALITY_PROFILE.md`, `P1_PRODUCTIZATION_REVIEW.md`, `P1_POC_ARCHITECTURE_REVIEW.md`, `P1_IMPLEMENTATION_PLAN.md`, `DESK_OS_RFC.md`, `DESK_OS_ROADMAP.md`, `DESK_OS_BOT_STANDARDS.md` (nội dung standards đã dồn/ánh xạ §12; DESK = framing 6 desk product-era).
- **SUPERSEDED (chuyển archive/ghi chú hết hiệu lực, giữ để tra cứu lịch sử):** `OPC_OPERATING_MODEL.md` (D1–D26 — D5/D13/D14/D17/D22 giữ giá trị → sẽ tách vào doc mới hoặc giữ bản cũ kèm note), `FUND_OS_ASSESSMENT/GAP_ANALYSIS/ARCHITECTURE_V2` (đã bị doc này supersede), `FUND_OS_RESEARCH_REVIEW_2026-09-07.md` (giữ làm lịch sử quyết định).
- **GIỮ:** `CLAUDE.md` (Constitution — cần cập nhật §1 định vị, chờ Founder duyệt riêng) · `FOUNDER_AUTHORITY` · `SECURITY_BOUNDARY` · `AGENT_*` · `AGENCY_AGENTS_MAPPING` · `CREDENTIAL_CAPABILITY_MODEL` · `LOGGING_CONVENTION` · `LEGAL_TRIAGE_RFC` · `SERVICE/TOOL_PERMISSION_MATRIX` · `ARTIFACT_LINEAGE` · `DESK_OS`(nếu giữ tên thì đổi) · legal artifacts.
- **Cập nhật:** `governance/README.md` index → trỏ doc này làm master; đổi `DESK_OS_*` nếu giữ; thêm trạng thái "superseded" lên đầu các doc archive.

> **Lưu ý bảo toàn:** Đây là doc tích hợp tổng. Không có strategy nào được cấp vốn/live vì tài liệu này. Threshold = research gates. Thứ tự thực thi: Founder duyệt §14 (danh sách xoá/archive) + duyệt doc này → mới bắt đầu TASK-001 (S02).

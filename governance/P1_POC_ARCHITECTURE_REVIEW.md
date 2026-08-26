# P1-01 — POC Architecture Review: pj03 (AI Crypto Trading Agent)

> Task: `P1-01` (Backlog P1 — `OPC_OPERATING_MODEL.md` §7) · Ngày: 2026-08-26 · Tag: `opc-p1-01-v0.1`
> Đối tượng: `C:\Workspace\pj03-AI CRYPTO TRADING AGENT` (pj03 = POC/LAB tier, D9)
> Phương pháp: **READ-ONLY** — 4 review agents song song (core/entry · strategies/backtest · risk/execution · ops/testing). Không sửa, không refactor, không chạy app/test tại pj03.
> Input: `P1-02 Productization Review` (candidate-based, KHÔNG assume SKU đầu tiên).

---

## 1. Executive summary

pj03 ("aitos — AI Crypto Trading OS") là POC **R&D-first đúng định nghĩa**: nền deterministic tốt, risk layer [REUSABLE], nhưng **chưa có sản phẩm nào đạt chuẩn product-grade** — không có gì đạt [PRODUCT-GRADE]. Điểm mạnh: decision thuần Python, risk engine + kill-switch gates đã implement và có test, fee/slippage có trong backtest, MCP = 0 dependency, credentials không lộ vào LLM. Điểm gãy: **chưa wire RiskEngine vào live path, kill switch chưa độc lập executable, fail-open defaults, zero versioning, backtest không reproducible, skills-hub LLM có quyền wallet/payment**.

Kết luận P1-01: **ITERATE trước khi productize** — danh sách red flag dưới đây là input bắt buộc cho P1-02, đặc biệt 4 mục PHẢI xử lý trước khi có bất kỳ execution code nào.

---

## 2. Component map — POC → OPC pipeline

| OPC pipeline stage | Trạng thái pj03 | Bằng chứng |
|---|---|---|
| Data | ✅ implemented | `data/market_data.py` (BinancePublicClient read-only), `data/research/` (CoinGecko/DefiLlama) |
| Indicator | ✅ implemented | `data/indicators.py` (EMA/RSI/ROC/ATR/ADX Wilder, config-driven) |
| Strategy | ⚠️ **embedded, chưa có module** | `strategies/trend_pyramid/` rỗng; logic nằm rải trong `agents/` + `config/strategy.yaml` + `backtest/engine.py` → chưa đạt "products are replaceable" (Constitution #9) |
| Signal | ✅ implemented, **không persist** | `signal_agent.decide` pure; quyết định không bao giờ ghi DB |
| Risk | ⚠️ **implemented, CHƯA wire** | `risk/*` chỉ được dùng bởi `backtest/engine.py` + tests; `main.py` không import `risk.*`; `run_scan` in BUY thẳng từ SignalAgent (main.py L214–231) |
| Execution | ❌ missing | `execution/` rỗng; không signed client, không order placement, không webhook; DB `orders` (client_order_id UNIQUE) = schema-only, zero writers |
| Monitoring | ❌ missing | task stubbed (main.py L527–528); `scheduler/` rỗng; WS `stream_kline` unwired |
| AI/MCP | ⚠️ LLM có, MCP **absent (khớp invariant)** | LLM = `claude -p` subprocess (research + thesis only); zero MCP dependency |
| Product layer | ❌ none | CLI-only; `dashboard/` rỗng (streamlit pin nhưng không ai import) |

**Execution-chain invariant (OPC §2.5):** hiện chỉ tồn tại `Product(main) → Signal`. Risk nằm NGOÀI chuỗi; Execution/Exchange/Binance chưa tồn tại. Chưa có gì đặt được lệnh (không có signed request) nên **chưa vi phạm invariant** — nhưng **khoảng trống Signal→Risk là mầm mống bypass phải đóng trước khi thêm execution code**.

---

## 3. Classification

| Component | Class | Lý do |
|---|---|---|
| `data/indicators.py`, `data/market_data.py` | [REUSABLE] | Pure, config-driven, có test |
| `risk/*` (engine, kill_switch, exposure, position_sizer, models) | [REUSABLE] | Pure, deterministic, 9+ scenario tests (oversized/malformed/market-data), gate order theo DOC-03; **chỉ thiếu live wiring** |
| `agents/scanner.py`, `signal_agent.py`, `regime_agent.py`, `technical_agent.py` | [REUSABLE] | Decision thuần code, honest fallback, Pydantic contracts |
| `core/config.py`, `core/logging.py` | [REUSABLE] | Config immutable + log redaction (chưa versioned) |
| `backtest/engine.py`, `metrics.py`, `benchmark.py`, `portfolio.py` | [REUSABLE] | Deterministic, fee+slippage mọi fill, có RiskEngine gating; chỉ bị chặn bởi data/reproducibility |
| `backtest/*` còn lại (regime_series, model_comparison, factor_attribution, report, research) | [EXPERIMENTAL/R&D] | Research tooling; stub "optimistic" được disclose (`backtest/report.py:71`); strategy chưa validated |
| `agents/research_agent.py`, `agents/llm.py`, `data/research/*` | [EXPERIMENTAL/R&D] | LLM layer + dry-run; News provider = scaffold |
| `execution/`, `scheduler/`, `dashboard/`, `strategies/` | [EXPERIMENTAL/R&D] | Empty placeholders |
| **PRODUCT-GRADE** | **— (không có)** | Toàn bộ repo pre-first-commit, pre-Phase-3 |

---

## 4. Red flags vs Constitution (map theo rule)

| # | Mức | Phát hiện | Bằng chứng |
|---|---|---|---|
| **R12** | 🔴 CRITICAL | **Zero versioning & zero persistence:** git 0 commits (mọi file untracked); DB schema có nhưng **không có INSERT nào** → quyết định/signal/position không bao giờ được persist; backtest report chỉ ra console + logs gitignored | `git log` empty; `database/schema.sql`; grep INSERT = 0 hits |
| **R11** | 🔴 CRITICAL | **Fail-OPEN defaults:** `KillSwitchState` mặc định `market_data_available=True, dd_pct=0.0` → caller bỏ sót state nhận `ALLOWED`; breadth swallow lỗi per-symbol → default 0.5 (main.py L82–83) — fail-open trên *decision input* | `risk/kill_switch.py:19–25`; `main.py:82–83` |
| **R7** | 🔴 CRITICAL | **Skills-hub LLM có quyền wallet/payment:** `.agents/skills/` (gitignored) chứa `binance-agentic-wallet` (send/swap/limit/cancel/withdraw), `payment-assistant` (Binance Pay, api_key/secret), fiat/onchain-pay — LLM-invocable qua `baw`/`binance-cli` đọc CÙNG env `BINANCE_API_KEY/SECRET` → bypass execution-chain, không risk engine trên đường này | `.agents/skills/`; `.gitignore:31` |
| **R10** | 🔴 HIGH | **Kill switch không độc lập executable:** chỉ là class in-process không ai instantiate; không monitor loop, không CLI/service/cron ngoài main process; Telegram vars load nhưng không bao giờ dùng | `risk/kill_switch.py`; `core/config.py:45–46` |
| **R2** | 🟠 HIGH | **Risk bypass structural:** `run_scan` in BUY/TradeProposal từ SignalAgent không qua `RiskEngine.evaluate_proposal`; `TradeProposal` (schemas L65–80) không ai consume. Vô hại hôm nay (không order) nhưng phải đóng trước execution | `main.py:210–231` |
| **R8** | 🟠 HIGH | **Chưa đủ evidence cho bất kỳ claim:** BTC-only expectancy NEGATIVE (−0.28 → −0.43R); portfolio +0.15–0.26R nhưng OOS n=1–4 (1 symbol), aggregate n=43–114; 3y runs chỉ 0–22 trades; same command 20 phút trước khác 136 vs 261 trades (logs app.jsonl L89/L94) | `logs/app.jsonl`; subagent backtest |
| **R12** | 🟠 HIGH | **Backtest không reproducible:** data live `now_ms` (window trượt), universe = top-N hiện tại theo 24h vol (symbol đổi trong ngày), không snapshot/versioning, survivorship bias (delisted coin không vào history) | `main.py:251,303,56–65`; `backtest/regime_series.py:17–21` |
| R2/R11 | 🟠 MED | **Trailing-stop intraday lookahead (optimism):** `_manage` trail stop bằng 4H bars qua close ngày-i TRƯỚC khi check `low <= stop` → stop-out intraday có thể bị nâng trước | `backtest/engine.py:206,273–285` |
| R1 | 🟢 OK | Determinism: decisions pure Python, LLM chỉ viết narrative/thesis; prompt cấm order/sizing; LLM fail → `unavailable` không bịa; backtest dùng dry-run fallback | `agents/prompts/research.txt:2`; `research_agent.py:125` |
| R7 | 🟢 OK | Credentials: keys chỉ đọc vào `Config.env`, redact trong log, không vào LLM prompt; `.env` gitignored; `.env.example` cấm withdrawal | `core/logging.py`; `.env.example:3` |
| — | 🟠 MED (hardening) | `claude -p` subprocess **kế thừa toàn bộ env process** → shell-level secrets có thể lộ cho LLM process; logging JSONL không rotation/retention; requirements unpinned (`>=`); không CI committed | `agents/llm.py:43` |

---

## 5. Evidence ladder (chuẩn validation OPC §4)

| Rung | Trạng thái | Ghi chú |
|---|---|---|
| Research → reproducible experiment | ❌ FAIL | Live data, sliding window, live universe, không snapshot |
| In-sample | ⚠️ partial | train 2023 có nhưng chưa versioned |
| OOS | ⚠️ partial | OOS 2024/2025/2026 cố định hypothesis — chưa phải WFA thật (không refit/re-select per fold; F3 kết thúc "today") |
| Regime coverage | ⚠️ partial | breakdown theo regime entry có; chưa có ma trận bull/bear/sideways/high-vol/low-vol; breadth proxy lệch định nghĩa (top-20 vs hardcoded list) |
| Fee + slippage | ✅ có | taker 0.1% + slippage 0.1% mọi fill (`backtest/engine.py:252,313,321`); chỉ taker, flat-bps |
| Execution assumptions | ⚠️ partial | fill tại close 1D; stop khi `low <= stop`; không intra-bar path, không partial fill, không lot/minNotional |
| Risk | ⚠️ có nhưng unwired | RiskEngine gating có trong backtest; live path không dùng |

---

## 6. Kết luận P1-01

**Đánh giá tổng thể:** POC nền tảng tốt (deterministic core + risk layer [REUSABLE]) nhưng **chưa đủ điều kiện productization**. Không có component nào [PRODUCT-GRADE]; evidence ladder chặn ở rung reproducibility.

**4 việc PHẢI làm trước khi có bất kỳ execution code nào (input cho P1-02 / P1-BUILD):**
1. **Wire RiskEngine + KillSwitch vào live path** (Signal → Risk → mới tới Execution) — đóng mầm mống bypass R2.
2. **Loại bỏ/cô lập `.agents/skills/`** trước khi có bất kỳ live key nào — đóng lỗ hổng R7 (LLM wallet/payment authority).
3. **Sửa fail-open defaults** (`KillSwitchState`) thành fail-closed — đóng R11.
4. **Bắt đầu versioning + persistence**: commit đầu tiên của pj03, data/artifact pipeline (frozen kline, fixed date range, hash config+code+data, persist kết quả) — đóng R12.

**Không vi phạm hiện hữu** của Constitution: R1 determinism, R7 credential boundary (Python path), MCP optional — đều đạt.

---

## 7. Open questions — chờ Founder (nhóm lại từ 4 review)

**A. Phạm vi sản phẩm (cho P1-02/P1-05):**
1. SKU flagship claim nào: BTC-only (expectancy âm) hay multi-symbol portfolio (+0.15–0.26R)? Chọn cái nào để validate tiếp?
2. Strategy có tách thành module `strategies/trend_pyramid/strategy.py` versioned (SKU-bound) không — thay vì nằm implicit trong `agents/` + config?

**B. An toàn runtime (trước execution):**
3. Kill switch "independently executable" nghĩa cụ thể: watchdog process/CLI riêng freeze trading khi main process chết, hay in-process + operator console?
4. Có approve fail-closed defaults cho `KillSwitchState` không (đổi default → ALLOWED phải explicit)?
5. `claude -p` kế thừa full env — chấp nhận hay scrub secrets khỏi subprocess env?
6. Execution sau này: tự host Python + CONFIRM gate trong process, hay dựa TradingView webhook (OPC §2.6)? Stop đặt exchange `STOP_LOSS_LIMIT` hay virtual?

**C. Evidence pipeline (trước release):**
7. Approve data/artifact pipeline (fixed date ranges, frozen dumps, hash, persist results) như điều kiện tiên quyết để strategy ra khỏi R&D?
8. Có đổi label `--task validate` thành "multi-period OOS của fixed gates" (chưa phải WFA thật) cho tới khi có parameter re-selection?
9. Chấp nhận 1D-close cadence + trailing-stop optimism là limitation được document, hay đầu tư intra-bar stop simulation?
10. Có bắt buộc ma trận regime coverage (min trade count per regime) làm input Release Gate không?

**D. Vận hành:**
11. Scan/signal có bắt đầu ghi `signals`/`journal` ngay (audit trail) hay đợi Phase 5 state machine?
12. Streamlit dashboard trong scope Phase 1 hay defer?
13. Env source of truth: `execution.yaml` vs `.env BINANCE_API_ENV` — cái nào thắng? (hiện `main.py` hardcode `base_urls["prod"]`)
14. Thời điểm commit đầu tiên của pj03 + áp dụng CONFIG VERSION n+1?

---

> **Nguyên tắc:** file này là artifact P1-01 — Agent chỉ tổng hợp + đề xuất; mọi quyết định (A–D) chờ Founder chốt, ghi vào Decision Log `OPC_OPERATING_MODEL.md` §4. Không tự ý mở P1-02 trước khi Founder approve.

---

## 8. Addendum — Founder decisions (2026-08-26)

Trả lời open questions §7 — chi tiết tại `OPC_OPERATING_MODEL.md` §4 (D10–D13):

| Câu hỏi | Quyết định Founder |
|---|---|
| SKU claim (A1) | **Multi-symbol portfolio** (+0.15–0.26R) — D10 |
| `.agents/skills/` (B2) | **Purge ngay, chờ Security review** — D11 (đã xóa khỏi agent workspace) |
| POC repo + versioning (D4) | **`Podkovaa/product-lab`** (private), push core trước; sau này mỗi sản phẩm 1 mục/folder riêng — D12 |
| Strategy layer (A2) | **Có** — module versioned `strategies/` + update path cho user — D13 |
| Kill switch hình thức (B3) | **Chưa chốt** — đã giải thích 2 hình thức (in-process gate / watchdog riêng / kết hợp); quyết định trước P1-BUILD |

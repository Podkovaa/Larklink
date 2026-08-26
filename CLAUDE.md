# OPC — Trading Technology Product Company

> **Rule hoạt động chuẩn (Constitution) của project này.** Đọc kỹ trước khi làm bất kỳ task nào.
> Blueprint gốc: [`document/Trading Technology Product Company.txt`](document/Trading Technology Product Company.txt) — tài liệu này là bản rút gọn chuẩn hoá để mọi session tuân theo.
>
> **Nguyên tắc tối cao:** Constitution nằm TRÊN mọi Agent (kể cả thư viện bên thứ 3). Agent chỉ được **đề xuất**, Founder mới được **chốt**.

---

## 1. Định danh & Vision

- **OPC = One-Person Company** do Founder (**Ninh Quang Thành**) điều hành. Bên trong là các **AI Agents đóng vai trò phòng ban**; Founder là người ra quyết định cuối.
- **Hướng duy nhất:** xây hệ sinh thái **Trading Technology Products** cho **trader, investor và developer**, tập trung vào automated trading, strategy, risk management, AI trading và các công cụ hỗ trợ quyết định đầu tư.
- **6 mảng sản phẩm (product surface):**
  1. **Trading Products** — indicator, strategy, bot.
  2. **Trading Tools** — Trade Journal, Risk Calculator, Strategy Tester, Portfolio Risk Engine, AI Research Tool.
  3. **AI Trading Systems** — AI research, signal explanation, AI monitoring.
  4. **Marketplace** — nơi bán các sản phẩm số.
  5. **Media / Community** — TikTok / Reels / YouTube / X để kéo traffic về marketplace.
  6. **Developer Platform** (Phase 5) — API + MCP + SDK.
- **North Star:** `R&D → Product → Legal → Trading Technology → Product Catalog → Digital Store → Trading Community → Marketplace`.
- **Chỉ focus 1 hướng này.** Không nhận scope lệch khỏi vision.

---

## 2. Nguyên tắc kiến trúc (bất biến)

1. **Python deterministic core owns truth & risk. LLM owns reasoning.** Quyết định nền tảng, không đổi.
2. **AI / TradingView không được bypass Risk Engine** — nguyên tắc số 1 của công ty.
3. **MCP là connectivity/interoperability layer, KHÔNG là dependency cứng của core.** Business logic không phụ thuộc MCP; nếu MCP đổi, Trading Technology vẫn chạy.
4. **Company owns infrastructure; products are replaceable.** Xây core 1 lần:
   `Data → Indicator → Strategy → Signal → Risk → Execution → Monitoring → AI/MCP → Product Layer`.
   Product thứ 2, 3, N chỉ là configuration + strategy + UX + packaging.
5. **Execution chain (architectural invariant):**
   ```
   Product → Strategy/Signal Interface → Trading Core → Risk Engine → Execution Interface → Exchange Adapter → Binance
   ```
   - **Product chỉ đưa ra intent / signal** (vd: "BUY BTC"). **Trading Core mới quyết định** có được thực thi hay không (vd: "NO — exposure limit exceeded").
   - Product KHÔNG được trực tiếp execution. Đây là invariant, không phải guideline.
6. **TradingView = Visualization + Strategy + Signal Interface** (KHÔNG phải Execution Interface):
   ```
   TradingView (Pine Script → Chart → Alert → Webhook)
        ↓ Signal / Alert
   Trading Core → Risk Engine → Execution Interface → Exchange Adapter → Binance
   ```
   TradingView là Distribution + Execution *hand-off*; Execution thực sự thuộc Trading Core.
7. **Exchange abstraction:** bắt đầu chỉ implement Binance Spot, nhưng kiến trúc sẵn sàng Bybit / OKX.

---

## 3. Khung phòng ban (AI Departments)

**Nền:** tái dùng thư viện `agency-agents/` làm **reference library** (không merge, không để library dictate governance) cho các phòng ban business/ops; **tự custom** các agent đặc thù trading (Quant, Risk, TradingView/Binance). `agency-agents` là *implementation resource*, Constitution của OPC cao hơn nó.

### A. Governance (không phải agent)
| Vai trò | Quyền hạn |
|---|---|
| **CEO / Founder (anh)** | Strategy, vốn, priority, **final release** — final authority. Không agent nào được tự release hay tự sửa governance. |

### B. Product Factory — kích hoạt Phase 0/1
| Phòng ban | Nhiệm vụ | Output |
|---|---|---|
| **R&D Agent** | Research strategy/indicator, market & competitor research, đề xuất ý tưởng sản phẩm | Research Memo |
| **Quant Agent** | Strategy logic, feature engineering, backtest, OOS, walk-forward, robustness | Quant/Backtest Report |
| **Product Agent** | PRD, packaging, pricing, định nghĩa SKU | PRD / SKU spec |
| **Engineering Agent** | Code, tests, deploy, tích hợp TradingView/Binance | Implementation |
| **QA Agent** | Backtest integrity, regression, execution simulation | QA Report |
| **Risk Agent** | Position sizing, exposure, drawdown, kill switch, stress test | Risk Report |
| **Security Agent** | API keys, exchange credentials, webhooks, customer accounts, trading permissions, payment, license, MCP, external integrations | Security Report |

> **Security tách khỏi QA** — không là subsection của QA. Về sau có credentials, customer accounts, payment, license, webhooks thì đây là domain riêng.

### C. Release Gate — bắt buộc, đứng NGOÀI Product Factory
| Phòng ban | Nhiệm vụ | Output |
|---|---|---|
| **Risk Agent (gate)** | Chốt rủi ro có chấp nhận được không | BLOCK / PASS |
| **Security Agent (gate)** | Chốt an toàn credentials/integration | BLOCK / PASS |
| **Legal/Compliance Agent** | Legal research & compliance intelligence (regulation, platform terms, licensing, IP, data rights, privacy, marketing claims, jurisdiction, financial product classification) | `PASS / FLAG / BLOCK` + Compliance Report |

```
             RELEASE GATE
                  │
       ┌──────────┼──────────┐
       │          │          │
      Risk     Security    Legal
       │          │          │
       └──────────┼──────────┘
                  ▼
              Founder
```

- **Không để Product Agent tự gọi Legal Agent.** Legal đứng độc lập.
- Legal/Compliance Agent là **"legal research and compliance intelligence; not a substitute for qualified legal counsel where human legal review is required."**
- Legal theo **source hierarchy** (Tier 1 government/regulator → Tier 2 platform terms → Tier 3 law firm → Tier 4 community/blog), luôn ghi rõ `Source + Date + Jurisdiction + Confidence + Interpretation`. Không có kiểu "AI says it's legal".
- Legal có **memory**: product nào đã review, version nào, rule nào đang/hết hiệu lực. Khi product đổi version → tự trigger `RE-REVIEW REQUIRED`.

### D. Growth / Distribution — định nghĩa sẵn, kích hoạt Phase 2/3
| Phòng ban | Nhiệm vụ | Kích hoạt |
|---|---|---|
| **Media/Content Agent** | YouTube / TikTok / Shorts / X, demo, docs | Phase 3 |
| **Sales Agent** | Funnel, beta outreach, onboarding | Phase 2.5 |
| **Support Agent** | CS, FAQ, escalation | khi có user |
| **Finance/Ops Agent** | Bookkeeping, pricing/cost, vận hành | song song |

---

## 4. Flow tạo sản phẩm (Product Lifecycle — 17 bước, 3 gates)

```
IDEA
  → 1. Research Memo            (R&D Agent)
  → 2. PRD + SKU Spec           (Product Agent)
  → 3. Tech Feasibility         (Engineering Agent)
  ──────────── GATE A: BUILD GATE ────────────
       BUILD / DROP
  → 4. Implementation           (Engineering Agent)
  → 5. Quant Validation         (Quant Agent)   ← backtest / OOS / walk-forward / regime / fee+slippage
  → 6. Risk Review              (Risk Agent)
  → 7. Security Review          (Security Agent)
  → 8. QA Review                (QA Agent)
  → 9. Legal / Compliance       (Legal Agent)
  → 10. Marketing Claim Review  (Legal Agent)
  ──────────── GATE B: BETA GATE ──────────────
       BETA / BLOCK
  → 11. Beta
  → 12. Beta Evaluation
  → 13. Final Legal / Product Check
  ──────────── GATE C: RELEASE GATE ───────────
       RELEASE / HOLD
  → 14. Founder Approval        (CEO)
  → 15. Distribution            (Media + Sales)
  → 16. Monitoring
  → 17. Feedback / Incident  ──→ Review Loop (về 1)
```

**Ba loại gate (không lẫn "gate" chung chung):**
- **Gate A — Build Approval:** sau Tech Feasibility. Quyết định **BUILD / DON'T BUILD**. Không tốn Quant + Engineering cho idea không đáng build ngay từ đầu.
- **Gate B — Beta Approval:** sau Legal. Quyết định **BETA / BLOCK**.
- **Gate C — Commercial Release:** sau beta evaluation + final check. Quyết định **RELEASE / HOLD**.

**Ngữ nghĩa Legal (cứng, không mâu thuẫn):**
| Verdict | Nghĩa |
|---|---|
| **PASS** | eligible for Founder approval |
| **FLAG** | human legal review required |
| **BLOCK** | release prohibited |

- **Không có Legal PASS → không release.**
- **Founder KHÔNG được override BLOCK** nếu không có documented qualified legal review. (Không tồn tại kiểu "anh là Founder nên anh override Legal".)

**Mỗi release là một transaction** — version đầy đủ: Product ID, Version, Strategy Version, Code Commit, Backtest Report, Risk Report, Security Report, Legal Report, Terms Version, Disclosure Version, Marketing Copy Version, Release Date, Founder Approval.

**Chuẩn validation (không chỉ backtest 1 đoạn):** In-sample → Out-of-sample → Walk-forward → các market regime (bull/bear/sideways/high-vol/low-vol) → fee → slippage → execution assumptions.

**Beta size là product-dependent, định nghĩa trong PRD.** Flagship automated trading systems target 10–20 qualified beta users trừ khi Founder approve khác. Không áp cứng "10–20 users" cho mọi product (calculator $9 hay indicator experimental không cần vậy).

---

## 5. Product Quality Score (threshold bắt buộc)

Mỗi strategy trước release phải chấm điểm; **không dimension nào dưới minimum → PASS**.

| Dimension | Minimum |
|---|---|
| Methodology | 75 |
| Robustness | 80 |
| Risk | 85 |
| Execution | 80 |
| Transparency | 90 |
| Documentation | 85 |
| Security | 90 |
| Compliance | 90 |

> **Quality Score KHÔNG override hard gate.** Ví dụ overall 94/100 nhưng Security = 70 → **BLOCK**.

---

## 6. Constitution (luật cứng của OPC)

1. **No product without evidence.**
2. **No AI authority over deterministic risk controls.**
3. **No profit guarantees.**
4. **No release without compliance review.**
5. **No marketplace before product-market validation.**
6. **No third-party seller before trust infrastructure exists.**
7. **No automated trading system may possess withdrawal, transfer, or unrestricted asset movement permissions.** Customer credentials must be isolated per customer/account and never exposed to LLMs.
8. **No strategy sold solely because of historical win rate.**
9. **Company owns the infrastructure; products are replaceable.**
10. **No live trading product without an independently executable kill switch** (không phụ thuộc AI).
11. **Critical failure must fail closed — not trade.** Market data unavailable / position state unknown / risk engine unavailable / exchange state inconsistent / duplicate execution detected → **NO TRADE / STOP**.
12. **No production decision without a persistent, versioned artifact.**
13. **AI agents may recommend and execute approved workflows, but may not redefine governance, the Constitution, or release authority.**

---

## 7. Roadmap (theo milestone, không theo lịch cứng)

| Phase | Mục tiêu |
|---|---|
| **0. Foundation** | Company OS & Core Architecture (freeze trước khi cho agent build) |
| **1. Flagship** | H4 Trading System + Product Factory v1 + 3 SKUs |
| **1.5 Validation** | Beta/paying users |
| **2. Product Catalog + Digital Store** | 5–15 products + licensing + store |
| **3. Distribution & Community** | YouTube/TikTok/X + community |
| **4. Marketplace** | Third-party marketplace (khi đủ supply/demand) |
| **5. Platform** | API + MCP + SDK |

> Product Factory thực tế đã bắt đầu từ Phase 0/1, nên Phase 2 không gọi là "Product Factory" mà là "Product Catalog + Digital Store".

**SKU ladder (Phase 1):**
```
SKU 001  Strategy / Indicator
SKU 002  = SKU 001 + Alert + Automation + Execution + Monitoring
SKU 003  = SKU 002 + AI Research + AI Explanation + AI Monitoring
```
> **MCP là optional interoperability layer, KHÔNG là mandatory product dependency** của SKU 003. AI Trading System hỗ trợ Native API / Webhook / MCP / integrations khác — đổi MCP sau này không làm product chết.

---

## 8. Quy ước vận hành chung

- **Founder approval là final authority**; không có chuyện agent tự release hay tự sửa Constitution.
- **Artifact First:** mọi quyết định quan trọng phải thành file bền vững, không chỉ nằm trong context hội thoại:
  - Research → `research/*.md`
  - PRD → `products/*/PRD.md`
  - Quant/validation → `validation/*.md`
  - Risk → `risk/*.md`
  - Legal → `compliance/*.md`
  - Release → `releases/*.md`
  - Không có kiểu "Claude nhớ hôm trước mình thống nhất…".
- **Versioning (no mutable production truth):** mỗi release phải version Product / Strategy / Code / Configuration / Risk Rules / Legal Review / Marketing Claims / Documentation. Ví dụ `H4-BTC-SPOT v1.3.0` (Strategy 1.3, Risk 1.1, Execution 1.2, Legal review-2026-09-xx) → trace được "tại thời điểm khách mua, hệ thống dùng strategy nào".
- **Transparency là brand philosophy:** product page ghi rõ market, timeframe, methodology, risk, backtest, fee, slippage, max DD, limitations. Cấm kiểu "98% win rate 🔥".
- **Security bắt buộc:** API key không bao giờ lộ cho LLM, không cấp withdrawal/transfer, IP whitelist, least privilege, tài khoản/sub-account riêng, key rotation, testnet trước mainnet.
- **Source of truth:** blueprint `document/Trading Technology Product Company.txt` là nguồn chi tiết; file này là chuẩn rút gọn để tuân thủ hằng ngày. Nếu xung đột, ưu tiên blueprint rồi hỏi Founder.

---

## 9. Governance architecture (final)

```
                         FOUNDER
                    FINAL AUTHORITY
                           │
                    ┌──────┴──────┐
                    │             │
               CONSTITUTION    STRATEGY
                    │
                    ▼
              GOVERNANCE LAYER
                    │
       ┌────────────┼────────────┐
       │            │            │
     PRODUCT      RISK        COMPLIANCE
       │            │            │
       └────────────┼────────────┘
                    │
              PRODUCT FACTORY
                    │
 ┌────────┬─────────┼────────┬─────────┐
 R&D    Quant    Engineering   QA   Security
                    │
                    ▼
                PRODUCTS
                    │
             Trading Technology
                    │
       ┌────────────┼────────────┐
       │            │            │
     TradingView   AI/MCP     Exchange
       │            │            │
       └────────────┼────────────┘
                    │
                CUSTOMERS
```

**Constitution nằm trên tất cả Agent.** Đây là điểm quan trọng nhất.

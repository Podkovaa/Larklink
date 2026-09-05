# OPC Operating Model — "1 Model, 2 Tiers"

> Ngày: 2026-08-25 · Nguồn: chốt của Founder (brainstorming Phase 1 Readiness)
> Quan hệ: bổ sung cho `CLAUDE.md` §4/§7 và `PHASE0_FINAL_REPORT.md` §4. **KHÔNG sửa Constitution.**
> Vị trí: đây là *artifact điều hành* — bản ghi mô hình vận hành, không phải quy tắc cứng (hard rule).

---

## 1. Luận điểm cốt lõi: "lấy ngắn nuôi dài"

OPC là **1 mô hình, 2 tầng** — **KHÔNG** phải 2 mô hình song song.

Nếu coi là 2 mô hình song song → phải quản lý 2 constitution, 2 backlog, 2 governance → loãng.
Nếu coi là 1 factory mà vertical đầu tiên (Trading Technology) chạy *trước* ở chế độ R&D → gọn về một spine.

```
                 OPC (dài)
       Product Factory + Company OS
                    │
                    │  sở hữu vertical đầu tiên
                    ▼
        TRADING TECHNOLOGY  (vertical #1)
                    │
     ┌──────────────┴───────────────┐
     ▼                              ▼
 POC / LAB                     OPC PRODUCT FACTORY
 (R&D-first)                   (product-grade)
     │                              │
     │   Productization Review      │
     └─────────────────────────────►│
                                    ▼
                             Product Catalog
                                    │
                                    ▼
                              Digital Store
```

| Tầng | Repo | Mục tiêu | Không phải |
|---|---|---|---|
| **LAB (ngắn)** | POC repo = `C:\Workspace\pj03-AI CRYPTO TRADING AGENT` (pj03) | Discover → Experiment → Validate → Generate Evidence | không bị ép tuân thủ toàn bộ production architecture của OPC |
| **FACTORY (dài)** | OPC repo = `C:\Workspace\OPC` → `Podkovaa/opc` | Govern → Productize → Release → Sell → Operate | không phải nơi thử nghiệm strategy lung tung |

---

## 2. Productization Review — cây cầu bắt buộc

Concept chính thức của architecture, **không phải workflow tạm thời**.

Một POC **không tự động** trở thành product.

```
POC
 │
 ├─ Evidence đủ?
 ├─ Risk đủ?
 ├─ Security đủ?
 ├─ Legal Triage?
 ├─ Product economics?
 ├─ Distribution?
 │
 ▼
PRODUCTIZATION REVIEW
 │
 ├── REJECT
 ├── ITERATE
 └── ACCEPT
        │
        ▼
  OPC Product Factory
```

---

## 3. Ba loại asset — quản trị, không mặc nhiên có giá trị

"Lấy ngắn nuôi dài" nuôi bằng **BA loại asset**, không phải một (tiền).

| Asset | Nguồn | Nuôi cái gì |
|---|---|---|
| **Capital** | P&L từ trading | Runway dài |
| **Evidence** | Strategy đã validate | SKU của Product Factory |
| **Audience** | Build-in-public | Trust + kênh distribution *trước khi có product* |

> **Capital có thể đỏ. Evidence và Audience tích lũy bền vững.** Một tháng trading âm vẫn sinh ra negative-evidence (cải thiện R&D) + content (case study thất bại). Downside của mô hình ngắn bị chặn dưới đối với mô hình dài.

Nhưng cả ba **phải được quản trị như asset** — không tự động có giá trị:

- **Capital**: `+P&L → runway` / `-P&L → learning cost`. Phân biệt *learning cost* (đầu tư cho evidence) vs *operating loss* (đầu cơ trước evidence).
- **Evidence**: không phải "cứ backtest là có giá trị". Phải qua: `Research → reproducible experiment → OOS → WFA → regime → cost/slippage → execution → risk` → mới là **product-grade evidence**.
- **Audience**: không phải "follower = asset". Phải tiến hóa: `View → Follower → Relevant audience → Trust → Lead → Customer`.

---

## 4. Decision Log (chốt bởi Founder — 2026-08-25)

| ID | Quyết định | Nội dung |
|---|---|---|
| **D1** | R&D-first | **R&D-first + Conservative Capital Deployment** (KHÔNG Capital-first). `Strategy → product-grade validation → paper/testnet → small capital → live evidence → productization`. Lý do: edge chuẩn hóa → IP/product; edge giữ bí mật → khó productize. Constitution đã nghiêng hướng này → **không cần sửa Constitution**. |
| **D2** | Legal Triage #1 | Legal Triage **"trade + sell"** là ưu tiên số 1, **trước** cả Capital-vs-R&D. Quyết định product boundary trước khi đầu tư sâu vào architecture SKU. Xem §5. |
| **D3** | Build-in-Public | Bắt đầu **ngay, nhẹ** — là *R&D Content*, **KHÔNG** phải Phase 3 Distribution. POC chỉ cần `CONTENT_LOG`: `Experiment → Result → Insight → Content candidate`. Negative result = research evidence + process improvement + content + credibility. |
| **D4** | Product Flywheel | `Product → User → (Revenue / Feedback / Behavior) → R&D input → Next product`. Product #5 có sẵn architecture/agents/templates/legal patterns/pricing/customer/distribution. |
| **D5** | Governance scaling | **"Governance must scale slower than evidence, but never below the risk required by the product."** Governance đủ để kiểm soát rủi ro, nhưng không trở thành lý do trì hoãn validation. Từ Phase 1: chuyển từ *"build the organization"* sang *"use the organization to discover whether someone will pay"*. |
| **D6** | Market Intelligence | `OPC_MARKET_INTELLIGENCE/` phục vụ Product Factory, **không research vô hạn**. Mỗi case phải trả lời *"Founder này làm gì mà OPC áp dụng được?"* — không chỉ *"kiếm bao nhiêu tiền"*. |
| **D7** | No-code-first | **Không** bắt đầu Phase 1 bằng code Trading System. Task đầu là **P1 Architecture Review** (POC → map component → experimental/reusable/product-grade → output `PRODUCTIZATION_REVIEW.md`). |
| **D8** | FOUNDER GATE | Thêm gate **APPROVE / ITERATE** giữa P1-05 (Product Definition) và Build. Product Definition là nơi **Founder** chốt business direction, **không phải Agent**. Khác Gate A (build feasibility). |
| **D9** | POC repo xác định | POC/LAB tier = **pj03** (`C:\Workspace\pj03-AI CRYPTO TRADING AGENT`); FACTORY tier = OPC repo (`C:\Workspace\OPC` → `Podkovaa/opc`). Chốt 2026-08-26 — đóng open item #1, **P1-01 được phép chạy**. |
| **D10** | SKU claim flagship | **Multi-symbol portfolio** (+0.15–0.26R) là claim của flagship SKU. BTC-only (expectancy âm −0.28→−0.43R) → giữ làm research, **KHÔNG** phải claim bán. Input P1-02/P1-05. Chốt 2026-08-26. |
| **D11** | `.agents/skills/` purge | **Purge ngay** (đã xóa khỏi agent workspace 2026-08-26, chờ **Security review**) — 18 Binance skills (wallet/payment/trading) là bypass execution-chain. **Không tái thêm skill LLM nào trước khi Security Agent review.** |
| **D12** | POC repo trên GitHub | POC repo = **`Podkovaa/product-lab`** (private). Push **core trước**; sau này mỗi sản phẩm = **1 mục/folder riêng** (hoặc repo riêng nếu cần). Chốt 2026-08-26. |
| **D13** | Strategy versioned module | Strategy tách thành **module versioned trong `strategies/`** (SKU-bound) + **update path cho user** (versioning strategy, theo `CLAUDE.md` §8). Chốt 2026-08-26. |
| **D14** | Kill switch hình thức | **Kết hợp cả hai:** in-process gate check từng lệnh (lớp chính) + **watchdog lightweight riêng** (lớp dự phòng khi main process chết + thao tác tay) + **Telegram alert**. Chưa build ngay (chưa có execution) nhưng **bắt buộc thiết kế đúng từ đầu khi build Execution (P1-BUILD)**. Chốt 2026-08-26. |
| **D15** | Vùng ưu tiên Legal Triage | Triển khai trước: **Việt Nam + Mỹ**; các vùng khác triage theo rollout sau. Chốt 2026-08-26 — **đóng open item #2, P1-03 input đủ**. |
| **D17** | Mô hình vốn | Toàn bộ là dự án cá nhân — vốn của Founder, **không kêu gọi vốn ngoài**. Vốn khởi đầu: **$500**. Chốt 2026-08-26 (xem `governance/DESK_OS_RFC.md`). |
| **D18** | Test thị trường trước | Chạy **Futures vốn nhỏ trước** (Binance; OKX sau) để test lợi nhuận, trước khi mở desk khác. Desk khác cần min vốn theo đề xuất (RFC §5). Chốt 2026-08-26. |
| **D19** | Lộ trình vốn live | **Paper/testnet → small live khi qua gate từng desk** (giữ D1). Chốt 2026-08-26. |
| **D20** | KPI | Agent soạn + đề xuất; **Founder duyệt cuối** sau chỉnh sửa (RFC §8). Chốt 2026-08-26. |
| **D21** | Ưu tiên & hạ tầng | Chạy **song song** Desk OS + Product Factory; build lên **VPS 24/7 + AI Agent điều phối**; satellites **pj03 (spot)** + **pj04 (futures)** tích hợp vào hệ thống tổng. Chốt 2026-08-26. |
| **D22** | Approve DESK_OS_RFC + cấp vốn theo rủi ro | Founder **APPROVE** `DESK_OS_RFC.md` (tag `opc-desk-os-v0.1`): xây **đủ 6 desk** (DCA/Grid/Trend/MR/Arb/MM); desk **rủi ro cao → vốn nhỏ hơn** để giảm rủi ro vốn, vẫn đóng góp profit tổng; desk dưới vốn tối thiểu kỹ thuật chạy paper/đợi. Chốt 2026-08-26. |
| **D23** | Tên module chuẩn | Folder/repo module đặt tên chuẩn: **pj04 Futures Engine · pj05 DCA · pj06 Grid · pj07 Trend/Momentum · pj08 Mean Reversion · pj09 Arbitrage (research) · pj10 Market Making (research)**; folder mới luôn `pjNN-<TÊN_SẢN_PHẨM>`, không hỏi lại. pj03 giữ tên (Spot Engine base). Chốt 2026-08-26 (xem `DESK_OS_ROADMAP.md`). |
| **D24** | Repo model | Mỗi sản phẩm **1 repo riêng**; sẽ **merge chung vào repo OPC khi sản phẩm chạy tốt + ổn định doanh số**; mỗi lần tích hợp vào hệ thống tổng OPC đều note Integration Ledger; control plane đặt trong OPC (master). Chốt 2026-08-26. |
| **D25** | Kickoff module | Roadmap chỉ **note thứ tự kickoff đề xuất**; **Founder tự implement từng sản phẩm khi phù hợp** — Agent không tự khởi động module mới khi chưa được yêu cầu. Chốt 2026-08-26. |
| **D26** | Reframe Fund OS | Áp dụng framing **AI-Native Crypto Fund Management OS** (prop, nội bộ): desk → Strategy Portfolio, control plane → fund layer, Binance/OKX = venues. Thứ tự: (2) gap analysis → (1)-nhẹ reference architecture v2 → (3) benchmark quỹ thật sau (khi cần). Chốt 2026-08-26 (xem `FUND_OS_ASSESSMENT.md`, `FUND_OS_GAP_ANALYSIS.md`, `FUND_OS_ARCHITECTURE_V2.md`). |

---

## 5. Legal Triage #1 — Product Classification Matrix

Ưu tiên số 1 của Phase 1. Không giả định 3 SKU (Indicator / Automated System / Signal Service) cùng legal risk profile.

| Dimension | Câu hỏi |
|---|---|
| Jurisdiction | Founder ở đâu? Customer ở đâu? |
| Product | Tool / indicator / automation / signal / education? |
| Execution | Customer tự execute hay system execute? |
| Custody | Có custody tiền không? |
| API | Có access trading account không? |
| Advice | Có personalized recommendation không? |
| Marketing | Có performance claims không? |
| Data | Market data được license thế nào? |
| Platform | Binance / TradingView / MCP terms? |
| Liability | Nếu bot loss tiền thì liability model? |

> **Jurisdiction đã chốt (Founder, 2026-08-25):** Founder tại **Hà Nội, Việt Nam**; sản phẩm build **global** (khách hàng toàn cầu). Hệ quả: **Legal Triage chạy per-jurisdiction** — mỗi khu vực triển khai là 1 lần triage/legal review riêng; Release Gate mở theo từng vùng đã review, không dùng chung 1 verdict cho mọi vùng (xem `FOUNDER_AUTHORITY.md` → Jurisdiction policy).
> **Vùng triển khai ưu tiên (chốt 2026-08-26, D15):** **Việt Nam + Mỹ** trước; các vùng khác triage theo rollout.

→ Verdict: `LOW / MEDIUM / HIGH / BLOCKED` (theo `LEGAL_TRIAGE_RFC.md` / `PRODUCT_LIFECYCLE.md`).

---

## 6. Roadmap — operating milestones (overlay, KHÔNG đổi Phase Constitution)

`CLAUDE.md` §7 là nguồn phase (P0–P5). Dưới đây là **granular milestones** cho P1–P2.

```
P0          Company OS
  │
  ▼
P1-R&D      Trading Technology Lab  (Strategy / Quant / Risk / Engineering / Evidence)
  │
  ▼
PRODUCTIZATION REVIEW  (Legal Triage / Product economics / Distribution hypothesis / Quality)
  │
  ▼
P1.5        First Product  (Beta / Customer / Payment / Feedback)
  │
  ▼
P2          Product Factory  (Product #2/3/4 → Catalog)
  │
  ▼
P3          Distribution Engine  (YouTube / X / TikTok / Community / Funnel)
  │
  ▼
P4          Marketplace
```

---

## 7. Backlog P1 — chốt (Founder 2026-08-25)

Sequence chính thức, có **FOUNDER GATE** trước Build:

```
P1-01  POC Architecture Review
  ↓
P1-02  Productization Review
  ↓
P1-03  Legal Triage
  ↓
P1-04  Distribution Discovery
  ↓
P1-05  Product Definition
  ↓
FOUNDER GATE  ──(NO)──▶ Iterate
  ↓ (YES)
P1-BUILD / PRODUCT ENGINEERING
  (= P1-06 Tech Arch → Quant → Risk → Security → Build → Beta)
```

Lý do thứ tự: **Legal Triage là hard constraint, Distribution Discovery là commercial constraint, sau đó mới chốt Product Definition.** Không validate một architecture mà sau đó Legal nói product model không được phép bán.

### Nguyên tắc per-task (khóa)

| Task | Nguyên tắc |
|---|---|
| **P1-01** | **Read-only.** Không refactor, không productionize. Output: `governance/P1_POC_ARCHITECTURE_REVIEW.md`. Phân biệt POC (experimental / R&D / có thể hack / tối ưu tốc độ thử nghiệm / evidence generation) vs OPC (product-grade / production / controlled / tối ưu reliability / product delivery). |
| **P1-02** | **Candidate-based, không assume H4 Automation là SKU đầu tiên.** Output: Product Candidate Matrix (`Candidate / Customer / Value / Evidence / Legal / Complexity / Distribution / Decision`). Nếu review cho thấy Indicator tốt hơn để validate thị trường → được chọn Indicator trước. |
| **P1-03** | **Product-specific triage, theo từng candidate** (không "Trading Technology có legal risk gì" chung chung). Mỗi candidate → `LOW / MEDIUM / HIGH / BLOCKED`. **Legal Triage phải influence product design**, không đứng cuối nói "không được". |
| **P1-04** | **ICP-specific** (không "trader nói chung"). Không marketing campaign, không build audience machine. Trả lời: `Who / Problem / Where / Existing alternatives / Willingness-to-pay / Channel / Product format`. Với trading: trust + security + transparency > feature. |
| **P1-05** | Chỉ chốt SKU sau khi biết technical + legal + commercial boundary. Ghi đủ: `PRODUCT_ID / SKU / TARGET_CUSTOMER / PROBLEM / VALUE / BOUNDARY / FEATURES / NON-FEATURES / DELIVERY / PRICING HYPOTHESIS / TECH ARCH / RISK MODEL / LEGAL BOUNDARY / SECURITY MODEL / EVIDENCE REQUIREMENTS / BETA CRITERIA / SUCCESS METRICS`. |
| **FOUNDER GATE** | Product Definition là nơi **Founder** quyết định business direction, **không phải Agent**. `APPROVE / ITERATE`. |

> **FOUNDER GATE ≠ Gate A (Build Gate).** FOUNDER GATE = chốt *business direction* (chọn SKU nào, bán cho ai) trước khi engineering. Gate A (trong `PRODUCT_LIFECYCLE.md`) = chốt *build feasibility* sau Tech Feasibility. Hai gate khác nhau, không thay thế nhau.

---

## 8. OPC_MARKET_INTELLIGENCE

Phục vụ Product Factory, không thành project nghiên cứu vô hạn.

```
OPC_MARKET_INTELLIGENCE/
  01_CHINA/   02_GLOBAL/
  03_CASE_STUDIES/   04_PRODUCT_MODELS/   05_PRICING/
  06_DISTRIBUTION/   07_CONTENT/   08_AI_STACK/   09_FAILURES/
  CASE_TEMPLATE.md   SOURCE_POLICY.md   INSIGHT_REGISTER.md
```

Mỗi case phải trả lời *"Founder này làm điều gì mà OPC của mình có thể áp dụng?"* — không phải chỉ *"kiếm bao nhiêu tiền"*. Source + Date + Jurisdiction + Confidence bắt buộc (theo source hierarchy của Legal).

> **Scaffold deferred** (chốt 2026-08-25): chưa tạo 9–12 folder rỗng. Khi P1-04 cần research case → tạo `OPC_MARKET_INTELLIGENCE/` và bắt đầu bằng **case đầu tiên**, rồi mở rộng structure theo nhu cầu thực tế. Đây là áp dụng trực tiếp D5 (governance scales slower than evidence).

---

## 9. Open items (chờ Founder)

1. ~~**POC repo access**~~ — **ĐÃ ĐÓNG (2026-08-26, D9):** POC repo = `C:\Workspace\pj03-AI CRYPTO TRADING AGENT` (pj03) → GitHub **`Podkovaa/product-lab`** (D12). OPC repo: `Podkovaa/opc`. **P1-01 hoàn tất** (`opc-p1-01-v0.1` → `governance/P1_POC_ARCHITECTURE_REVIEW.md`).
2. ~~**Legal Triage input**~~ — **ĐÃ ĐỦ (2026-08-26, D15):** Founder tại **Hà Nội, Việt Nam**; khách hàng **global**; triage chạy **per-region** (xem §5); **vùng ưu tiên = Việt Nam + Mỹ**, các vùng khác theo rollout. **P1-03 sẵn sàng chạy.**
3. ~~**Kill switch hình thức**~~ — **ĐÃ CHỐT (2026-08-26, D14):** kết hợp in-process gate + watchdog riêng + Telegram alert; build tại P1-BUILD (Execution).
4. **P1-02 Productization Review** — sẵn sàng chạy sau khi Founder approve (input: P1-01 + D10–D13).

> Đã chốt (không còn open): Distribution Discovery = P1-04; MI scaffold = defer đến khi P1-04 cần case.

---

> **Nguyên tắc bao trùm:** Constitution nằm TRÊN file này. Agent chỉ *đề xuất*; Founder chốt. File này là bản ghi chốt — khi Founder đổi quyết định, cập nhật Decision Log tại đây (không sửa ngầm trong hội thoại).

# OPC Desk OS — RFC (đề xuất cho Founder duyệt)

> Ngày: 2026-08-26 · Tag: `opc-desk-os-v0.1` (APPROVED) · Trạng thái: **APPROVED — Founder duyệt 2026-08-26** (kèm quyết định bổ sung D22 — xem §12)
> Vai trò: Agent (em) soạn **đề xuất**; Founder là người **chốt** (Constitution Rule #13). Không sửa `CLAUDE.md`.
> Bổ sung cho `governance/OPC_OPERATING_MODEL.md` (mô hình 1 mô hình 2 tầng) — mở rộng tầng vận hành vốn, KHÔNG đổi Constitution.

---

## 0. Tóm tắt (TL;DR)

OPC chuyển sang **2 chân**:
1. **Desk OS (mới)** — bộ máy tự doanh vốn cá nhân, vận hành như quỹ nội bộ: nhiều desk/chiến lược bổ trợ nhau (dài hạn + ngắn hạn, hedge rủi ro chéo), chạy 24/7 trên VPS, hằng ngày có EOD report Telegram, KPI theo tháng/quý.
2. **Product Factory (giữ nguyên)** — chạy song song; sau này tái dùng desk evidence làm SKU.

Quyết định đã chốt bởi Founder 2026-08-26 (D17–D21): vốn **100% cá nhân, khởi đầu $500**, không kêu gọi ngoài; **test thị trường bằng Futures vốn nhỏ trước** rồi mới mở desk khác; lộ trình **paper/testnet → small live khi qua gate**; KPI do Agent soạn, Founder duyệt; tích hợp **pj03 (spot) + pj04 (futures)** lên VPS 24/7 với AI điều phối.

RFC này = bộ khung + KPI đề xuất + **vốn tối thiểu từng sản phẩm** + lộ trình triển khai, chờ Founder duyệt trước khi build.

---

## 1. Quyết định mới (D17–D21, Founder chốt 2026-08-26)

| ID | Quyết định | Nội dung |
|---|---|---|
| **D17** | Mô hình vốn | Toàn bộ là dự án cá nhân — vốn của Founder, **không kêu gọi vốn ngoài**. Vốn khởi đầu: **$500**. |
| **D18** | Test thị trường trước | Chạy **Futures với vốn nhỏ trước** để test lợi nhuận, trước khi chạy các desk/sản phẩm khác. Các sản phẩm khác cần vốn tối thiểu bao nhiêu — Agent đề xuất để Founder cân đối (xem §5). |
| **D19** | Lộ trình vốn live | **Paper/testnet → small live khi qua gate từng desk** (giữ D1 + Constitution). |
| **D20** | KPI | Agent lên kế hoạch + đề xuất; **Founder duyệt cuối** sau khi chỉnh sửa. |
| **D21** | Ưu tiên & hạ tầng | Chạy **song song** Desk OS + Product Factory; tất cả build lên **cloud VPS chạy 24/7 tự động** với **AI Agent điều phối**; sản phẩm vệ tinh: **pj03 — Trading Spot**, **pj04 — Trading Futures** — tích hợp vào hệ thống tổng. |
| **D22** | Approve RFC + cấp vốn theo rủi ro | Founder **APPROVE DESK_OS_RFC** (2026-08-26): xây **đủ 6 desk** (DCA/Grid/Trend/MR/Arb/MM); desk **rủi ro cao → vốn nhỏ hơn** để giảm rủi ro vốn nhưng vẫn đóng góp profit tổng; desk dưới vốn tối thiểu kỹ thuật chạy paper/đợi (xem §5/§12). |

> D17–D22 đã bổ sung vào Decision Log của `OPC_OPERATING_MODEL.md` (2026-08-26, sau khi Founder approve).

---

## 2. Mô hình mục tiêu — OPC vận hành như quỹ tự doanh cá nhân

```
FOUNDER (vốn, chiến lược, release — final authority)
   |
   +-- CONSTITUTION | STRATEGY | RELEASE GATE (Risk/Security/Legal)
   |
   v
OPC Desk OS — control plane (risk budget, kill switch, capital allocation,
   EOD report, KPI tháng/quý, AI Agent điều phối task)
   |
   +-- DCA-Desk (dài) -- GRID-Desk (ngắn–trung) -- TREND-Desk (trung)
   +-- MR-Desk (ngắn) -- ARB-Desk (rất ngắn) -- MM-Desk (rất ngắn)
   |
   +--- execution engines = satellites ---+
        v                                v
   pj03 — Trading SPOT            pj04 — Trading FUTURES
   (Binance + OKX spot)           (Binance USDⓈ-M Perp — OKX sau)
        |
        v
VPS 24/7 + Telegram + Journal (persist)
```

**Điểm mấu chốt (không đổi):** deterministic core owns truth & risk, LLM owns reasoning (Rule #1). AI Agent điều phối = điều phối task/báo cáo/giám sát, **KHÔNG quyết định lệnh**. Mọi desk qua Risk Engine → Execution Interface → Exchange Adapter (Rule #2/#5). Mỗi desk có risk budget riêng + kill switch; cấp portfolio có tổng exposure/drawdown.

---

## 3. Hệ thống & ranh giới repo

| Thành phần | Vị trí | Vai trò |
|---|---|---|
| OPC (Company OS) | `C:\Workspace\OPC` | Governance, Decision Log, RFC, agent contracts, control plane mỏng (đề xuất) |
| pj03 — Trading Spot | `C:\Workspace\pj03-AI CRYPTO TRADING AGENT` | Execution engine SPOT; đóng red flag P1-01 |
| pj04 — Futures Engine | `C:\Workspace\pj04-FUTURE ENGINE` | Execution engine FUTURES: MDE + SET-006 paper, 118 tests, paper loop 24/7 |
| Control plane (điều phối chung) | **Chưa chốt vị trí** (open §11) | Scheduler cross-desk, risk/kill-switch cấp portfolio, EOD aggregator, KPI, NAV |

> Đề xuất: giữ **OPC repo sạch** (Company OS); control plane đặt nơi riêng khi Founder chốt §11. pj03/pj04 cần CLAUDE.md/README tuyên bố LAB tier + phục tùng Constitution OPC (gap X3).

---

## 4. Các desk & lộ trình mở (đề xuất — Founder chốt)

| Desk | Edge | Horizon | Instrument | Vốn cần | Phase mở (đề xuất) |
|---|---|---|---|---|---|
| FUTURES Trend (pj04 SET-006) | Bắt xu hướng | Trung | Perp (testnet → live nhỏ) | Thấp nhất | **P0 — NGAY** (test thị trường, D18) |
| SPOT DCA | Giảm giá vốn | Dài | Spot | Thấp | P1 — sau khi futures có dấu hiệu |
| SPOT Grid | Mean reversion | Ngắn–trung | Spot | Thấp–TB | P1 |
| SPOT Trend/Momentum | Bắt xu hướng | Trung | Spot | TB | P1–P2 |
| Mean Reversion (short) | Về mean | Ngắn | Futures/Spot | TB | P2 |
| Arbitrage (Binance↔OKX) | Chênh lệch giá | Rất ngắn | 2 sàn | Cao | P3 (≥ $2k) |
| Market Making | Spread/liquidity | Rất ngắn | Futures/Spot + fee tier | Rất cao | P4 (≥ $10k) — hoãn |

> Lý do futures-first (D18): test nhanh nhất “có lời thật không” trên vốn nhỏ; không cần spread 2 sàn, không cần inventory lớn. **Paper trước, live nhỏ sau gate** (D19).

---

## 5. Vốn tối thiểu đề xuất từng sản phẩm (Founder cân đối với $500)

> Đề xuất của Agent — Founder quyết cuối. Ước lượng theo thực tế vận hành (fee, min notional, biên an toàn), cập nhật sau tháng vận hành đầu.

| Sản phẩm / Desk | Vốn tối thiểu | Khuyến nghị | Ghi chú |
|---|---|---|---|
| FUTURES Trend (pj04) — test trước (D18) | **$100** | $150–200 | Paper/testnet trước; live ≤3x leverage, risk/trade ≤2%, 1 vị thế mỗi lần ở giai đoạn test |
| Spot DCA | $100 | $300+ | 1 coin 1 lưới cơ bản; nhiều bậc + nhiều coin cần $300+ |
| Spot Grid | $150 | $300–500 | 1–2 cặp; càng nhiều cặp càng cần buffer phí |
| Spot Trend/Momentum | $150 | $300 | tần suất thấp; cần đủ buffer cho drawdown |
| Mean Reversion | $200 | $400+ | spread ngắn ăn phí mạnh ở vốn nhỏ |
| Arbitrage Binance↔OKX | $2,000 | $5,000–10,000 | phí + chênh lệch mỏng; cần vốn ở 2 sàn + funding thủ công |
| Market Making | $10,000 | $20,000+ | cần fee tier + inventory + hạ tầng; **chưa làm ở quy mô $500** |

**Phân bổ $500 ban đầu (đề xuất):**

```
$500 (vốn khởi đầu, D17)
  ├─ $150  Futures live small (sau paper pass + Founder approve từng desk)
  ├─ $100  Reserve desk spot kế (DCA/Grid sau khi futures có dấu hiệu)
  ├─ $100  Buffer phí/slippage/drawdown (không bao giờ all-in)
  └─ $150  Chờ quyết định Founder sau 1 kỳ review (không cấp vốn tự động)
```

> Nguyên tắc: **cấp vốn theo tranche + qua gate + review quý** (D5/D19). Không desk nào tự động tăng vốn.
> Bổ sung D22 (Founder approve 2026-08-26): phân bổ theo **mức rủi ro desk** — desk rủi ro cao nhận **vốn nhỏ hơn**; ưu tiên giữ buffer; review quý điều chỉnh theo KPI + evidence.

---

## 6. Vòng vận hành

### 6.1 Daily loop (24/7 trên VPS)
`Desk rule → Trading Core → Risk Engine (gate) → Execution (pj03/pj04) → Monitoring → Journal (persist)`
- Desk chạy tự động theo rule đã duyệt; Agent giám sát exception, không tự sửa rule/tham số.
- Founder check-in bất kỳ lúc nào (dashboard/CLI đọc journal + trạng thái).
- **Cuối ngày (EOD) → Telegram** (bản mẫu §6.4).

### 6.2 Monthly review
- PMO/COO Agent tổng hợp KPI tháng → 1 trang báo cáo + đề xuất điều chỉnh → **Founder duyệt**.
- Nội dung: P&L/NAV tháng, từng desk (KPI §8), risk/exposure, incident, chi phí, bài học.

### 6.3 Quarterly review
- **Capital allocation**: desk giữ/tăng/giảm/đóng vốn theo composite (P&L chất lượng + risk adherence + evidence) — Founder quyết.
- Review pháp lý/vùng (nếu đổi mô hình), review strategy pipeline (Quant), kế hoạch quý tới.

### 6.4 EOD Telegram — bản mẫu đề xuất
```
📊 OPC EOD — 26/08
NAV: $502.4 (+0.5%) · Vốn: $500
FUTURES: +$3.2 (1 lệnh đóng, +0.6R) · open: BTCUSDT long 1 pos
DCA/GRID: chưa mở
Risk: exposure 12% (limit 30%) · DD hôm nay 0.4% (limit 8%)
⚠ Exception: 1 reconnect WS (tự phục hồi, 3s)
📌 Ngày mai: paper tiếp SET-006 · xem xét mở DCA khi futures ổn
```

---

## 7. Bộ máy & vai trò (đề xuất bổ sung vào registry)

| Vai trò | Loại | Nhiệm vụ | Ghi chú |
|---|---|---|---|
| PMO/COO Agent (mới) | Governance/Ops | Daily check-in, EOD soát, KPI tháng/quý, điều phối cross-desk | Không quyết định lệnh/vốn |
| Desk Ops Agent ×6 (mới) | Mỗi desk | Giám sát desk chạy đúng rule, exception, báo cáo | Không tự sửa rule |
| Engineering (mở rộng ENG-001) | Product | Adapter Binance+OKX, deploy VPS, scheduler, uptime | Build execution trong pj03/pj04 |
| Risk Agent (RISK-001, gate) | Gate | Risk budget từng desk + portfolio, kill switch, stress | BLOCK/PASS |
| FINOPS-001 (mở rộng) | Operations | NAV/booking, đối soát phí, tách vốn desk | |
| Security Agent (SEC-001) | Gate | API key, sub-account tách, testnet→mainnet, no-withdraw | |
| Legal Agent (LEGAL-001) | Gate | Re-triage khi đổi mô hình (prop → huy động), theo vùng | Trigger riêng |

> Thêm agent/role = cập nhật `agents/REGISTRY.md` + permission matrix theo quy trình, chờ Founder approve.

---

## 8. KPI đề xuất (Agent soạn — Founder duyệt cuối)

### 8.1 KPI cấp desk (M = tháng, Q = quý)
| KPI | Nhịp | Ngưỡng đề xuất (chỉnh sau tháng đầu) |
|---|---|---|
| Net P&L + Return on allocated capital | M, Q | theo desk |
| Expectancy (R) & Profit Factor | M (n≥30), Q | PF ≥ 1.1–1.3 (desk phụ thuộc) |
| Max drawdown vs risk limit | M, Q | **0 lần vượt limit** |
| Capital utilization | M | 40–80% |
| Rule adherence (signal→order khớp spec) | M | ≥99% (lệch phải có exception) |
| Chi phí (fee+slippage+funding)/P&L | M | <40% (desk phụ thuộc) |
| Kill-switch / incident ngoài kế hoạch | M | 0 |
| Sharpe / Calmar | Q | khi đủ n; không dùng win rate làm chuẩn (Rule #8) |

### 8.2 KPI cấp phòng ban
| Phòng ban | KPI chính (M/Q) |
|---|---|
| Quant/R&D | Số idea vào validation; promotion rate idea→desk; 100% backtest reproducible; evidence đúng chuẩn |
| Engineering | Uptime execution ≥99.5%; order failure rate; MTTR; deploy pass |
| Risk | Số breach limit = 0; kill switch test định kỳ; stress test đúng lịch |
| Security | Key rotation; audit; sub-account tách; 0 quyền withdraw/transfer của hệ thống |
| Ops/PMO | EOD đúng giờ ≥95%; incident log đầy đủ; họp KPI đúng lịch |
| FINOPS | NAV/P&L chốt sổ đúng hạn; đối soát phí |
| Legal | Triage/re-triage cập nhật khi đổi mô hình hoặc mở vùng mới |

> KPI là **công cụ quản trị nội bộ**, không phải marketing claim (Rule #3/#8).

---

## 9. Ràng buộc & giới hạn (không thương lượng)

1. Deterministic core quyết định; LLM/AI chỉ reasoning — AI điều phối không đặt lệnh (Rule #1/#2).
2. Fail-closed: data lỗi / risk engine lỗi / kill switch kích hoạt → NO TRADE (Rule #11).
3. Rule #7: hệ thống không có quyền withdraw/transfer; funding giữa desk/sub-account = thao tác thủ công theo SOP.
4. Kill switch executable (in-process gate + watchdog + Telegram) trước bất kỳ live nào (D14).
5. Testnet → mainnet với key riêng, sub-account tách; credentials không vào LLM.
6. $500 là vốn khởi đầu cá nhân; mọi số min-vốn §5 là đề xuất, Founder cân đối.
7. Futures có rủi ro liquidation: leverage ≤3x (đề xuất), risk/trade ≤2%, isolated margin, luôn SL.
8. Pháp lý: tự doanh vốn cá nhân nhẹ hơn huy động vốn, nhưng vẫn có thuế + platform ToS; nếu đổi sang quỹ/huy động → Legal re-triage trước (per-jurisdiction).

---

## 10. Lộ trình triển khai (đề xuất — gated)

```
M0  Founder approve RFC này (APPROVE / ITERATE)
  |
M1  Control plane khung: journal/NAV/EOD Telegram + risk/kill-switch portfolio
    + đóng red flag pj03 (reproducibility/fail-closed/versioning) & wire risk pj04
  |
M2  FUTURES desk: paper tiếp (SET-006) → Founder gate small live ≤ $150 (D18/D19)
  |
M3  SPOT desks (DCA/Grid) trên pj03 sau khi futures có dấu hiệu + Founder duyệt vốn
  |
M4  Monthly KPI review #1 → chỉnh KPI/threshold + quyết định tranche vốn tiếp
  |
M5  (Khi vốn đủ) ARB → MM + mở OKX; song song Product Factory dùng evidence
```

Founder giữ quyền: approve từng desk live, cấp vốn từng tranche, đóng/mở desk, sửa risk limit.

---

## 11. Open items (chờ Founder chốt)

1. Vị trí control plane code — OPC repo (mỏng) hay repo điều phối riêng (đề xuất: riêng, giữ OPC sạch)?
2. Futures desk đầu tiên — dùng pj04 SET-006 (đang paper, edge marginal +0.07/+0.14R) hay chờ strategy có edge vững hơn rồi mới live?
3. OKX — thêm ngay cho futures/spot, hay Binance trước (pj04 đang Binance) và OKX khi mở ARB/MM?
4. Vốn min từng desk (§5) — anh duyệt/điều chỉnh số nào?
5. KPI ngưỡng (§8) — duyệt bộ đề xuất, chỉnh sau tháng đầu?
6. PMO/COO Agent + 6 Desk Ops Agent — đồng ý thêm vào registry?
7. Leverage cap & risk/trade futures (đề xuất ≤3x, ≤2%) — chốt?

---

## 12. Founder APPROVE (2026-08-26) & quyết định bổ sung

- **APPROVED** toàn bộ khung Desk OS — tag `opc-desk-os-v0.1`. Founder nhấn: **vẫn xây đủ 6 desk** (các reality-check không loại desk nào); phần rủi ro cao thì **vốn nhỏ lại** để giảm rủi ro vốn, vẫn đóng góp profit tổng.
- **D22 — cấp vốn theo rủi ro:** desk rủi ro cao → vốn nhỏ hơn. Desk chưa đủ vốn tối thiểu kỹ thuật (ARB ≥ $2k, MM ≥ $10k) → chạy paper + đợi vốn tăng; **không ép chạy thật dưới ngưỡng an toàn**.
- Các mục §11 còn lại (vị trí control plane, desk futures đầu, OKX timing, min vốn §5, KPI ngưỡng §8, thêm PMO/Desk-Ops vào registry, leverage/risk-trade) → **mặc định theo đề xuất trong RFC**, sẽ xác nhận chốt từng mục **khi kickoff M1** trước khi build.
- Việc tiếp theo: (1) bổ sung Decision Log D17–D22 vào `OPC_OPERATING_MODEL.md` — **đã làm**; (2) soạn **M1 spec** theo `DESK_OS_BOT_STANDARDS.md` (Journal/NAV/EOD, Reconciliation, RiskEngine + Kill switch, Sizer desk đầu); (3) kích hoạt role mới theo quy trình (contract 5 file + registry + permission matrix) khi M1 cần.
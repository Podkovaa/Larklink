# OPC Fund OS — Reference Architecture v2: AI-Native Crypto Fund Management OS (trên Desk OS)

> Ngày: 2026-08-26 · Tag: `opc-fund-os-arch-v2` · Trạng thái: **REFERENCE MODEL (1)-nhẹ** — thay framing "bot", KHÔNG thay kiến trúc đã APPROVED; input cho M1 spec.
> Nguồn: `FUND_OS_ASSESSMENT.md` (verdict) · `FUND_OS_GAP_ANALYSIS.md` (bước 2) · `DESK_OS_RFC.md`/`ROADMAP`/`STANDARDS` · `CLAUDE.md`. Không sửa Constitution.

---

## 1. Tuyên bố định vị

OPC nội bộ vận hành như một **quỹ đầu tư crypto tự doanh (prop fund)** — không phải "AI trading bot". Bot chỉ là execution mechanism. Kiến trúc này định nghĩa **Fund Management OS** tối thiểu phù hợp quy mô cá nhân (D17: $500, không huy động vốn ngoài), với Binance/OKX chỉ là **venues**. Phần enterprise (OMS/EMS đầy đủ) là roadmap xa — không build ngay (D5).

---

## 2. Reference architecture (các tầng)

```
┌────────────────────────────────────────────────────────────┐
│  L0  FUND GOVERNANCE (trong OPC master)                   │
│      Investment Policy · Founder approval · Audit trail    │
│      Decision Log · Integration Ledger · Human override    │
├────────────────────────────────────────────────────────────┤
│  L1  STRATEGY PORTFOLIO (SET-001..N — các module pjNN)     │
│      Research Lab · SET dossiers · Strategy lifecycle      │
├────────────────────────────────────────────────────────────┤
│  L2  PORTFOLIO & CAPITAL (fund layer — M1 v1)              │
│      Portfolio Manager · Capital Allocation (D22 rules)    │
│      Exposure tổng · Correlation giữa SET                  │
├────────────────────────────────────────────────────────────┤
│  L3  RISK OFFICE (deterministic)                           │
│      RiskEngine (live wire) · Kill switch · Fail-closed    │
│      Portfolio risk · Venue/counterparty caps              │
├────────────────────────────────────────────────────────────┤
│  L4  INVESTMENT ENGINE (reuse standards §5)                │
│      Regime → Opportunity → Signal → AI score → Sizer      │
├────────────────────────────────────────────────────────────┤
│  L5  TRADING & OPERATIONS                                  │
│      OMS-lite · Execution Router · Reconciliation          │
│      Journal · Custody/credentials (Rule #7)               │
├────────────────────────────────────────────────────────────┤
│  L6  REPORTING & MONITORING                                │
│      NAV theo SET · EOD Telegram · Monthly KPI · Quarterly │
├────────────────────────────────────────────────────────────┤
│  AI  (xuyên ngang L1–L6, qua agent contracts)             │
│      Research · Portfolio · Risk · IC · Ops — Recommend    │
│      KHÔNG quyết định lệnh/vốn                             │
└────────────────────────────────────────────────────────────┘
         │
   Execution Router (khi ≥2 venue)
         │
   ┌─────┴─────┐
   v           v
 BINANCE      OKX      (Execution & Market Infrastructure Providers)
```

> Thứ tự quyền (bất biến): **AI/Strategy Recommend → Policy (L0) → Portfolio/Capital (L2) → Risk (L3) → Approval (Human/Rule) → Execution (L5) → Venue**. Deterministic core = system of record (Rule #1/#2/#13).

---

## 3. Ánh xạ tầng ↔ repo ↔ agent (OPC hiện tại)

| Tầng | Nằm ở | Agent OPC | Trạng thái |
|---|---|---|---|
| L0 Governance | `C:\Workspace\OPC` (governance/, Decision Log, ledger) | Founder + Legal/Security gate | CÓ |
| L1 Strategy Portfolio | pj03–pj10 (mỗi module 1 repo, D24) | R&D-001, QUANT-001 | MỘT PHẦN (chỉ pj04 SET-006 sống) |
| L2 Portfolio/Capital | OPC control plane (M1) | PMO (đề xuất) + QUANT-001 | THIẾU (G3) |
| L3 Risk Office | pj03/pj04 + control plane | RISK-001 | THIẾU wire (G6 BLOCKER) |
| L4 Investment Engine | pj03/pj04 (shared core) | ENG-001 + QA-001 | CÓ (standards flow) |
| L5 Trading & Ops | pj03/pj04 + adapter | ENG-001, FINOPS-001 | MỘT PHẦN (G7) |
| L6 Reporting | control plane + Telegram | PMO, FINOPS-001 | MỘT PHẦN (G5) |
| AI cross | qua contract từng agent | RND/QUANT/RISK/PMO... | planned (G6-Gap AI) |

---

## 4. Vai AI trong mô hình quỹ (map vào registry — không tạo org song song)

| Vai (fund) | Agent | Quyền |
|---|---|---|
| Research Analyst | R&D-001 | Nghiên cứu → hypothesis → strategy candidate |
| Portfolio Analyst | QUANT-001 | Allocation recommendation (cho L2) |
| Risk Analyst | RISK-001 | Exposure/correlation/drawdown/liquidity assessment |
| IC Assistant | PMO/COO (mới) | So sánh các SET → recommendation + báo cáo |
| Operations Agent | ENG-001 + FINOPS-001 | Execution/reconciliation/journal/reporting |

> Tất cả vai = **Recommendation**. Approval: Policy/Risk deterministic + Founder (Human) cho vốn/live. AI không cầm quyền đặt lệnh ngoài rule (Rule #1/#2).

---

## 5. SET dossier — hồ sơ chuẩn mỗi chiến lược (G2)

Mỗi SET trong Strategy Portfolio phải có (chuẩn hoá từ quality framework + P1-01 evidence ladder):

Thesis · Universe · Regime eligibility · Entry/Exit · Sizing · Risk budget · Capacity · Expected return/drawdown · Correlation với SET khác · Backtest reproducible · Walk-forward · OOS · Live performance · Version.

> Nơi lưu: `artifacts/quant/<SET>/` + vào Ledger khi tích hợp. SET chưa đủ hồ sơ = chưa được cấp vốn.

---

## 6. Capital Allocation (L2) — nguyên tắc v1 (M1)

1. **Không all-in 1 SET** — luôn có cash buffer (D22, RFC §5).
2. v1 = **rule đơn giản**: risk budget mỗi SET (D22: rủi ro cao → vốn nhỏ) + trần tổng exposure + trần 1 venue (G8) + cash ≥ ngưỡng.
3. v2 (sau khi journal đủ n): tối ưu theo expected return/vol/drawdown/correlation/capacity/regime dependency.
4. Mọi thay đổi allocation → Founder duyệt (quarterly review hoặc đột xuất).

---

## 7. Quan hệ với các tài liệu đã duyệt

| Tài liệu | Vai trò sau reframe |
|---|---|
| `DESK_OS_RFC.md` (APPROVED) | Giữ — là bản quyết định (vốn/desk/gate/D22) |
| `DESK_OS_ROADMAP.md` | Giữ — module + repo + tracks; labels đổi ngữ nghĩa (desk→strategy) |
| `DESK_OS_BOT_STANDARDS.md` | Giữ — chuẩn pipeline production (L4/L5) |
| `FUND_OS_GAP_ANALYSIS.md` | Danh sách gap (G1–G9) |
| `FUND_OS_ASSESSMENT.md` | Verdict + rủi ro |
| Constitution `CLAUDE.md` | Bất biến — không sửa |

---

## 8. Lộ trình áp dụng (gắn roadmap)

```
M1 (Track 0): G1 Investment Policy + G3 portfolio/allocation v1 + G5 NAV/EOD
             + G6/G7 BLOCKER (risk wire/kill switch/reconciliation)
             -> "fund layer" v1 chạy trên desk đầu (pj04 futures)
Track 2:      từng SET (pj05+) vào Strategy Portfolio qua gate + dossier (G2)
Track 3:      Execution Router (G4) khi 2 venue + venue caps (G8)
Sau M1:       data spine analytics (G9) -> allocation v2
```

---

## 9. Giới hạn & quyết định cần giữ

1. Prop cá nhân (D17); reframe KHÔNG mở cửa huy động vốn ngoài. Legal re-triage nếu đổi.
2. D5: governance tối thiểu đủ cho rủi ro — không xây 4 hệ thống enterprise ngay.
3. OMS/EMS đầy đủ, smart routing, MM/ARB = giai đoạn sau (vốn đủ ngưỡng).
4. Product Factory (bán SKU) vẫn là chân riêng — tài sản sinh ra từ fund (evidence, code, content) là input, không gộp bộ máy.

---

> Nguyên tắc: Agent đề xuất, Founder chốt. Architecture v2 là reference model — khi mở M1, em sẽ chi tiết hoá từng tầng thành spec theo gap G1–G9.
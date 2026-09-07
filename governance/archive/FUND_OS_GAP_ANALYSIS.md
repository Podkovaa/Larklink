# OPC Fund OS — Gap Analysis: Map hiện tại → AI-Native Crypto Fund Management OS (v0.1)

> Ngày: 2026-08-26 · Tag: `opc-fund-os-gap-v0.1` · Trạng thái: **GAP ANALYSIS (bước 2 theo đề xuất đã duyệt) — input cho `FUND_OS_ARCHITECTURE_V2.md`**
> Căn cứ: `FUND_OS_ASSESSMENT.md` (verdict PHÙ HỢP CAO) · `DESK_OS_RFC.md` (APPROVED) · `DESK_OS_ROADMAP.md` · `DESK_OS_BOT_STANDARDS.md` · `CLAUDE.md`. Không sửa Constitution.

---

## 1. Mục đích & phạm vi

Chuyển framing từ "AI Trading Bot" sang **AI-Native Crypto Fund Management OS** cho bộ máy nội bộ OPC (quỹ tự doanh cá nhân — D17). Tài liệu này map từng năng lực của mô hình quỹ với hiện trạng OPC, chỉ ra **thiếu gì / làm gì / khi nào / ai làm**, và là input để viết reference architecture v2. Không thay RFC/roadmap đã duyệt; tên repo pjNN giữ nguyên (D23).

---

## 2. Từ vựng chuyển đổi (bot → fund)

| Thuật ngữ cũ (bot) | Thuật ngữ mới (fund) | Ghi chú |
|---|---|---|
| Desk (DCA/Grid/Trend/MR/ARB/MM) | **Strategy Portfolio** (SET-001..N) | Repo pj05–pj10 giữ tên (D23); bản chất = chiến lược trong danh mục quỹ |
| Control plane | **Fund layer** (Policy + Portfolio/Capital + Governance) | Đặt trong OPC master (D24) |
| EOD report | **Báo cáo cấp quỹ (NAV/P&L attribution)** | Cùng pipeline, nâng cấp ngữ nghĩa |
| Quarterly capital review | **Capital Allocation review** | D22 giữ nguyên |
| Exchange (Binance/OKX) | **Venues — Execution & Market Infrastructure Providers** | Execution Router khi có ≥2 venue |
| Risk/QA/Security gate | **Risk Office / Policy Gate / Fund Governance** | Giữ cơ chế gate cũ |
| SET-006 bot | **Investment Strategy (SET-006)** trong danh mục | Đúng D13 |

---

## 3. Map chi tiết: năng lực mô hình quỹ ↔ hiện trạng OPC

Nhóm: **CÓ** (đã có dùng được) · **MỘT PHẦN** (có khái niệm/hiện trạng, cần hoàn thiện) · **THIẾU** (chưa có).

### 3.1 Investment Management
| Năng lực target | Hiện trạng OPC | Trạng thái | Việc cần làm | Ưu tiên | Khi nào |
|---|---|---|---|---|---|
| Investment Policy (mandate, mục tiêu, risk appetite, vốn, constraint) | Founder authority D1/D17 + FOUNDER_AUTHORITY | MỘT PHẦN | 1 tài liệu policy ngắn gom lại | CAO | M1 |
| Strategy Portfolio + hồ sơ SET chuẩn | 6 desk + SET-006 (D13) + quality profile | MỘT PHẦN | Mẫu SET dossier + điền từng SET | CAO | khi SET tích hợp |
| Research / Strategy Lab | R&D-001 + QUANT-001 (planned) + artifacts | MỘT PHẦN | Kích hoạt agent theo contract | TB | khi cần |
| Regime/Opportunity/Signal engine | Standards §5 + pj04 12-tầng | CÓ | Giữ | — | — |
| Portfolio Manager (fund-level) | Chưa có | THIẾU | Lớp portfolio: tổng exposure + tương quan giữa SET | CAO | M1 (v1) |
| Capital Allocation Engine (v1 rule) | Quarterly review + D22 | THIẾU (logic) | Rule v1: risk budget + correlation + D22 | CAO | M1 (v1) |

### 3.2 Risk Management
| Năng lực target | Hiện trạng OPC | Trạng thái | Việc cần làm | Ưu tiên | Khi nào |
|---|---|---|---|---|---|
| RiskEngine wire vào live path | pj03 risk/* unwired (R2); pj04 chưa có engine | THIẾU | Wire + test | CAO (BLOCKER) | M1 |
| Kill switch executable | D14 thiết kế, code-only | THIẾU | In-process gate + watchdog + Telegram | CAO (BLOCKER) | M1 |
| Portfolio risk (gộp các SET) | Chưa | THIẾU | Cùng lớp portfolio M1 | CAO | M1 |
| Venue/counterparty exposure cap | Chưa (Rule #7 nền) | THIẾU | Rule đơn giản; hoàn thiện khi 2 venue | TB | M1 basic |
| Liquidity/Operational risk | Monitoring sơ khai | MỘT PHẦN | Health monitor + EOD | CAO | M1 |

### 3.3 Trading & Operations
| Năng lực target | Hiện trạng OPC | Trạng thái | Việc cần làm | Ưu tiên | Khi nào |
|---|---|---|---|---|---|
| OMS-lite (signal→sizer→risk→execution) | Pipeline có trong standards | MỘT PHẦN | Sizer + wire chuẩn | CAO | M1–M2 |
| EMS / Execution Router | ExchangeAdapter Binance trước | MỘT PHẦN | Adapter Binance; router khi 2 venue | TB | M2/Track3 |
| Reconciliation | pj04 account polling | MỘT PHẦN | Expected-vs-actual | CAO | M1 |
| Journal chuẩn Desk OS | pj04 journal JSONL | CÓ (local) | Chuẩn hoá dùng chung | CAO | M1 |
| Custody/credentials | SECURITY_BOUNDARY + Rule #7 | CÓ | Giữ | — | — |

### 3.4 Fund Governance
| Năng lực target | Hiện trạng OPC | Trạng thái | Việc cần làm | Ưu tiên | Khi nào |
|---|---|---|---|---|---|
| Investment/Strategy/Capital approval | FOUNDER GATE + Release Gate + Decision Log | CÓ | Giữ | — | — |
| Risk limits + Policy enforcement | Constitution + matrix | CÓ | Giữ | — | — |
| Audit trail + Reporting | Artifact First + Rule #12 | CÓ | + INTEGRATIONS.md | CAO | M1 |
| Human override | Founder authority | CÓ | Giữ | — | — |

### 3.5 AI roles & Data
| Vai AI (target) | Agent OPC tương ứng | Trạng thái | Việc cần làm | Ưu tiên |
|---|---|---|---|---|
| Research Analyst | R&D-001 | planned | Kích hoạt | TB |
| Portfolio Analyst | QUANT-001 (+PMO) | planned | Kích hoạt | TB |
| Risk Analyst | RISK-001 | planned | Kích hoạt | CAO |
| IC Assistant / Reporting | PMO/COO (đề xuất) | planned | Tạo contract khi cần | TB |
| Operations Agent | ENG-001/Ops | planned | Kích hoạt theo M1 | CAO |
| Data spine (journal→analytics→allocation) | artifacts + journal | MỘT PHẦN | Analytics/reporting | TB | sau M1 |

---

## 4. Gap register (tóm tắt — nguồn cho M1 spec)

| # | Gap | Hành động | Owner | Output | Gate |
|---|---|---|---|---|---|
| G1 | Investment Policy | Soạn policy ngắn | PMO/Founder | `governance/INVESTMENT_POLICY.md` | Founder approve |
| G2 | SET dossier chuẩn | Mẫu + điền từng SET | Quant/R&D | `artifacts/quant/*` + `products/*` | tích hợp từng SET |
| G3 | Portfolio + Capital Allocation v1 | Rule: risk budget + correlation + D22 | Risk + Eng | control plane code | Risk gate |
| G4 | Execution Router | Venue routing (liquidity/fee/health) | Eng | adapter/router | 2 venue live |
| G5 | Báo cáo cấp quỹ | NAV theo SET + attribution | Ops/PMO | EOD/monthly | M1 |
| G6 | Wire RiskEngine + Kill switch + Sizer | Build + test | Eng/Risk | pj04/pj03 code | Risk+Security |
| G7 | Reconciliation + persistence | Expected-vs-actual | Eng | core | QA |
| G8 | Venue counterparty caps | Rule + theo dõi | Risk | risk rules | Risk |
| G9 | Data spine analytics | Journal đủ n → analytics | Quant/Ops | report | sau M1 |

> G6 là **BLOCKER** (red flag P1-01) — phải xong trước mọi live. G1/G3/G5 là cốt lõi của "fund layer" mới.

---

## 5. Giới hạn khi áp dụng

1. Prop cá nhân (D17) — không huy động vốn ngoài; chữ "fund" chỉ nội bộ.
2. Không over-engineer (D5): chỉ thêm tầng fund tối thiểu, phần enterprise (OMS/EMS đầy đủ, 4 hệ thống) là roadmap xa.
3. Allocation nâng cao cần evidence reproducible + journal đủ n — chưa có; v1 là rule đơn giản + Founder duyệt.
4. Không sửa Constitution; Product Factory vẫn là chân riêng.

---

> Nguyên tắc: Agent đề xuất, Founder chốt. Đây là bước (2) — bước tiếp theo: (1)-nhẹ `FUND_OS_ARCHITECTURE_V2.md`; (3) benchmark quỹ thật để sau khi cần.
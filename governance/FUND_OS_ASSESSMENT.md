# Đánh giá: Reframe sang AI-Native Crypto Fund Management OS (v0.1)

> Ngày: 2026-08-26 · Tag: `opc-fund-os-assessment-v0.1` · Trạng thái: **ASSESSMENT — trả lời Founder về ý tưởng reframe bot → fund**
> Căn cứ: `CLAUDE.md`, `OPC_OPERATING_MODEL.md`, `DESK_OS_RFC.md` (APPROVED, D17–D22), `DESK_OS_ROADMAP.md` (D23–D25), `DESK_OS_BOT_STANDARDS.md`. Không sửa Constitution.

---

## 1. Verdict

**PHÙ HỢP CAO — áp dụng làm reference model cho Desk OS** (đổi framing, không đổi bản chất). Lý do:
1. OPC đã quyết định vận hành **như quỹ nội bộ** (D17–D22): 6 desk bổ trợ nhau, NAV/EOD, KPI tháng/quý, capital allocation theo rủi ro. Ý tưởng này chỉ **gọi tên + đặt tầng đúng chỗ** cho những gì đang ngầm.
2. Phân tầng quyền lực `AI Recommend → Policy → Risk → Approval → Execution` **khớp nguyên văn** Constitution: deterministic core owns truth/risk (Rule #1/#2), kill switch (#10), fail-closed (#11), Founder là human authority (Rule #13, D1 capital).
3. "Binance/OKX chỉ là venues + Execution Router" khớp kiến trúc ExchangeAdapter đã chốt (standards §6) + Constitution §2.7 (exchange abstraction).
4. SET-006 thành "investment strategy trong Strategy Portfolio" khớp D13 (strategy module versioned) và convention SET-00x của pj04.

**3 lưu ý khi áp dụng (không chặn, nhưng phải giữ):**
- (a) Giữ framing **quỹ tự doanh cá nhân (prop)** — D17; nếu ngôn từ "fund" trượt sang quỹ huy động vốn ngoài → Legal re-triage ngay.
- (b) Tránh over-engineer: D5 (governance scale slower than evidence). Ở quy mô $500, adopt **tư duy + tầng tối thiểu**, không xây enterprise 4 hệ thống ngay.
- (c) Tách bạch: Fund OS = bộ máy nội bộ sinh evidence/NAV; **Product Factory** (bán SKU) vẫn là chân kia — không gộp 2 thứ thành 1.

---

## 2. Ánh xạ ý tưởng ↔ OPC hiện tại

| Ý tưởng Fund OS | OPC hiện tại đã có | Ghi chú |
|---|---|---|
| Investment Policy / Capital Governance | Founder authority (D1/D17, FOUNDER_AUTHORITY.md) | Chưa có 1 tài liệu policy gom lại |
| Capital Allocation Engine | Quarterly capital review (RFC §6.3) + D22 (rủi ro cao = vốn nhỏ) | Thiếu: tính allocation theo correlation/capacity/regime — nâng dần |
| Strategy Portfolio (SET-001..N) | 6 desk (pj05–pj10) + SET-006 (pj04) + D13 | Thiếu: hồ sơ chuẩn từng SET (thesis/universe/capacity/correlation...) |
| Market Research / Strategy Lab | R&D-001 + QUANT-001 (planned) + artifacts/research,quant | Khớp — chỉ cần kích hoạt |
| Risk Office | RISK-001 (gate) + SECURITY_BOUNDARY + kill switch D14 | Khớp — wire RiskEngine vào live là M1 |
| Investment Engine (regime/opportunity/signal/AI/portfolio) | Standards baseline flow (§5) + pj04 12-tầng | Khớp |
| Capital Committee / Policy Gate | FOUNDER GATE + Release Gate (Risk/Security/Legal) | Khớp |
| Risk Engine → Execution → Venues | ExchangeAdapter Binance/OKX (standards §6) | Khớp |
| Execution Router (chia lệnh theo liquidity/fee/health) | Chưa có — thêm khi có ≥2 venue chạy thật | Nâng cấp của adapter |
| AI multi-role (analyst/portfolio/risk/IC/ops) | Registry 12 agent planned + đề xuất PMO/Desk-Ops | Map vai AI vào agent hiện có, không tạo org song song |
| OMS/EMS/Reconciliation/Custody/Journal | pj04 journal + standards (reconciliation/chưa) | M1 bổ sung |
| Fund Governance (audit trail/reporting/override) | Decision Log + Artifact First + Rule #12 | Khớp |

> Kết luận mapping: **nền đã đúng hướng ~70–80%**; thiếu thật sự là **tầng fund-level (Policy + Portfolio/Capital + Governance)** phía trên desk + **hồ sơ SET chuẩn**. Không phải xây lại từ đầu.

---

## 3. Gaps thật sự (đề xuất bổ sung — theo từng bước, không làm hết ngay)

| # | Gap | Giải pháp | Khi nào |
|---|---|---|---|
| G1 | Investment Policy tài liệu hoá (mục tiêu, vốn, risk appetite, tần suất review) | 1 tài liệu policy ngắn | M1 |
| G2 | Hồ sơ SET chuẩn (dossier) | Chuẩn hoá mẫu theo quality framework có sẵn + artifacts | Khi từng SET tích hợp |
| G3 | Capital Allocation Engine (v1 = rule đơn giản: risk budget + correlation + D22) | Thêm vào control plane; v2 = tối ưu hoá khi đủ data | M1 (v1) / sau |
| G4 | Execution Router (venue routing theo liquidity/fee/health) | Mở rộng ExchangeAdapter khi có 2 venue live | Track 3+ |
| G5 | Báo cáo cấp quỹ (NAV theo SET, P&L attribution, allocation) | EOD/Monthly đã có → nâng cấp | M1 |
| G6 | Map vai AI vào registry (Research/Portfolio/Risk/IC/Ops) | Kích hoạt agent theo contract 5 file | Khi kích hoạt từng role |

---

## 4. Rủi ro nếu áp dụng không kiểm soát

1. **Pháp lý**: "fund/quản lý quỹ" là thuật ngữ có trọng lượng pháp lý. Prop cá nhân OK; huy động vốn ngoài → BLOCK tới khi có counsel (D17, per-jurisdiction).
2. **Over-engineering**: xây đủ 4 hệ thống (Investment/Risk/OMS/Fund Governance) ngay ở $500 = vi phạm D5. Lấy mental model + tầng tối thiểu.
3. **Data chưa đủ**: Capital Allocation Engine cần reproducible evidence + journal n dài — chưa có (P1-01 red flag). Allocation v1 phải là rule đơn giản + Founder duyệt.
4. **Counterparty/custody**: vốn rải nhiều venue (ARB/MM) tăng rủi ro đối tác — cần exposure cap theo venue (Rule #7).

---

## 5. Khuyến nghị hướng đi tiếp

Trả lời câu hỏi "đi hướng nào":

- **Bước 1 (nên làm trước): (2) Map + Gap analysis** — biến bảng §2/§3 thành tài liệu chính thức; rẻ, bền, chốt đúng thứ cần thêm.
- **Bước 2: (1) Thiết kế reference architecture "Fund Management OS trên Desk OS"** — không xây full; viết architecture v2 (các tầng + vai AI + nơi dữ liệu/artifact) rồi mới mở M1.
- **Bước 3 (sau, khi cần): (3) Benchmark crypto hedge fund/quant fund thật** — chỉ khi cần chi tiết vận hành/pricing/capacity (theo D5, không research vô hạn).

> Đề xuất của em: **chọn (2) trước rồi (1)-nhẹ**, (3) để sau. Sau khi Founder chốt, em viết `governance/FUND_OS_ARCHITECTURE_V2.md` làm reference model + cập nhật roadmap labels (desk → strategy portfolio / control plane → fund layer).

---

> Nguyên tắc: Agent đề xuất, Founder chốt. Tài liệu này là đánh giá + đề xuất, chưa thay đổi kiến trúc đã APPROVED.
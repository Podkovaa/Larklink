# Fund Model Research Review — So sánh đề xuất "quỹ quản lý vốn" với hiện trạng OPC

> Ngày: 2026-09-07 · Tag: `opc-fund-os-research-review-v0.1` · Trạng thái: **RESEARCH REVIEW (R&D) — chưa thay đổi quyết định đã APPROVED**
> Căn cứ: Đề xuất tham khảo (research quỹ: CFA/AIMA/Coinbase/Galaxy/CME + legal VN) · `CLAUDE.md` · `OPC_OPERATING_MODEL.md` (D1–D26) · `FUND_OS_ASSESSMENT.md` · `FUND_OS_GAP_ANALYSIS.md` · `FUND_OS_ARCHITECTURE_V2.md` · `DESK_OS_RFC.md` · legal triage VN/US (P1-03).
> Nguyên tắc: Agent đề xuất, Founder chốt. Không sửa Constitution.

---

## 1. Bối cảnh

Founder đưa một bộ research (từ nguồn AI khác) đề xuất OPC học mô hình **quỹ quản lý vốn chuyên nghiệp** (Capital → Exposure → Risk Budget → Liquidity → Strategy → Trade), 7 nhóm chiến lược (directional → market neutral → basis/funding/stat-arb/vol/relative value), Gross/Net exposure, 5 loại vốn, risk-budget-first, và roadmap F0–F9 hướng tới external capital. Câu hỏi: so với project đang có — điểm phù hợp/không phù hợp, có nên tích hợp/bổ sung gì để hệ thống chặt chẽ hơn?

**Phát hiện quan trọng:** phần lớn luận điểm của đề xuất OPC **đã tiếp nhận và chốt** trước đó (D26, 2026-08-26): reframe Desk OS → **AI-Native Crypto Fund Management OS (prop nội bộ)** với 3 tài liệu ASSESSMENT/GAP/ARCHITECTURE_V2. Phần còn lại là **bổ sung chiều sâu** — chủ yếu là tầng **định nghĩa Exposure/Risk + Hedge + sleeve taxonomy** mà OPC mới phác.

---

## 2. Ma trận phù hợp / không phù hợp

### 2.1 PHÙ HỢP — đã có trong OPC (chỉ cần giữ, không làm mới)

| Ý tưởng đề xuất | OPC đã có | Ghi chú |
|---|---|---|
| Prop trước, external capital sau | D17 ($500 prop, không kêu vốn ngoài) + D26 (prop framing) | Khớp chính xác |
| AI chỉ Recommend, Risk deterministic chốt | Constitution #1/#2/#13 + FOUNDER GATE + release gates | Khớp nguyên văn |
| Kill switch / fail-closed | Constitution #10/#11 + D14 (in-process + watchdog + Telegram) | Khớp |
| Không leverage/martingale | Constitution + D22 (rủi ro cao → vốn nhỏ) | Khớp — chỉ dùng derivatives để hedge |
| Multi-strategy = portfolio | D22: 6 desk (DCA/Grid/Trend/MR/Arb/MM) + SET-001..N | Khớp — desk = sleeve |
| Capital allocation theo rủi ro | D22 + Quarterly capital review (RFC §6.3) | Có v1 rule; chưa tối ưu correlation/capacity |
| NAV/EOD + KPI + audit trail | Fund OS L6 + artifacts + Rule #12 (Artifact First) | Khớp |
| Legal VN: quỹ = thuật ngữ pháp lý | Legal triage P1-03 (VN + US) | Khớp — prop OK, huy động vốn = re-triage/BLOCK |
| "Risk được phân bổ trước vốn" | FUND_OS_GAP G1 (Investment Policy) + G3 (allocation v1) | MỘT PHẦN — cần policy gom (xem §3) |

### 2.2 BỔ SUNG GIÁ TRỊ — chưa có/thiếu chiều sâu ở OPC (đáng tiếp nhận)

| # | Khái niệm đề xuất | Hiện trạng OPC | Giá trị bổ sung |
|---|---|---|---|
| N1 | Tách **CAPITAL ≠ EXPOSURE ≠ RISK**; Gross/Net exposure là chỉ số portfolio | OPC chưa định nghĩa formal ở cấp fund; pj04 mới tính cho futures | Nền tảng cho Portfolio Engine (L2) + báo cáo cấp quỹ |
| N2 | **Hedge Engine** (delta/beta hedge, hedge ratio theo correlation, không hedge 1:1 mù quáng) | Architecture v2 không có tầng Hedge riêng (chỉ Execution Router) | Đưa hedging thành tầng deterministic giữa Risk và Execution (đúng Rule #1) |
| N3 | **Sleeve taxonomy + target risk profile** (target beta/vol/DD thay vì "net exposure = 0") | OPC theo desk; chưa có "fund chủ động chọn risk profile" | Khung để SET dossier (G2) + Investment Policy (G1) có mục tiêu đo được |
| N4 | **5 loại vốn** (Investment/Collateral/Liquidity reserve/Strategic cash/Risk capital) | OPC có cash buffer + min-vốn/desk (RFC §5) | Chuẩn hoá thành chính sách vốn — đặc biệt Collateral & Strategic cash cho futures |
| N5 | **Return decomposition** Beta+Alpha+Carry+Arb−Cost−Risk losses | NAV theo SET (G5) chưa phân rã nguồn return | Attribution đúng "đồng vốn trả bao nhiêu return/đơn vị risk" |
| N6 | 15 câu hỏi kiểm tra governance | Chưa có checklist | Công cụ review nhanh mỗi quý/cấp vốn |
| N7 | Reading list chuẩn (CFA/AIMA/Coinbase/Galaxy/CME) | artifacts/research trống | Tra cứu cho R&D; không research vô hạn (D6) |
| N8 | Chi tiết rủi ro của market-neutral (basis/funding reversal, counterparty, liquidation…) | OPC biết ARB là research desk (pj09) nhưng chưa có "risk map từng strategy" | Làm SET dossier (G2) chính xác hơn khi pj04 futures mở basis/funding |

### 2.3 KHÔNG PHÙ HỢP / CẦN CHẶN (nếu áp nguyên bản)

| Điểm | Vì sao không áp nguyên bản | Cách xử lý |
|---|---|---|
| "OPC chuyển từ Trading System → Investment Operating System" (cấp **công ty**) | Mâu thuẫn định vị Constitution: OPC = **Trading Technology Product Company** (bán SKU/marketplace). Prop fund chỉ là **bộ máy nội bộ** sinh evidence — chân Product Factory giữ riêng (D5/D26, đã cảnh báo từ ASSESSMENT) | Reframe chỉ áp cho **Fund OS nội bộ** (đã D26); không đổi CLAUDE.md §1 |
| Ví dụ $1M / 4 strategy + 5 pool ngay ở bước đầu | Trái D5 ("governance scale slower than evidence") + thực tế $500 prop (D17) | Giữ mental model; hiện thực = tầng tối thiểu + rule đơn giản (FUND_OS_ARCH_V2 §6) |
| Xây Portfolio/Capital/Hedge **engine code** ngay | BLOCKER G6 (wire RiskEngine + kill switch) chưa xong — làm engine trước = đảo thứ tự | Thêm khái niệm vào spec M1, không code trước gate |
| 7 nhóm chiến lược (basis/funding/stat-arb/vol…) đưa vào vận hành | Đây là R&D của pj04 (futures) / pj09 (ARB research); chưa có evidence + vốn ngưỡng | Ghi vào research track, không mở desk mới khi chưa qua gate (D25) |
| Coi market-neutral "không rủi ro" | Sai — funding/basis/counterparty/liquidity risk | Đã nằm trong caution của chính đề xuất; nhắc lại ở SET dossier |

---

## 3. Kết luận & đề xuất tích hợp

**Verdict: PHÙ HỢP CAO nhưng ~80% đã được OPC chốt ở D26.** Phần thực sự mới có giá trị = **tầng định nghĩa Exposure/Risk + Hedge + sleeve taxonomy (N1–N5)** và **vật liệu quản trị (N6–N8)**. Không cần architecture mới; cần **làm dày 4 chỗ hiện có**:

1. **G1 (Investment Policy)** — khi soạn, đưa vào: phân tách Capital/Exposure/Risk, target risk profile (beta/vol/max DD), trần gross/net exposure, 5 loại vốn, nguyên tắc "risk budget trước capital". → 1 tài liệu policy ngắn.
2. **G2 (SET dossier)** — thêm field: sleeve (directional/neutral/relative-value), hedge policy (delta/beta), target beta/vol, correlation, risk map từng strategy.
3. **FUND_OS_ARCHITECTURE_V2 §L2/L3** — bổ sung khái niệm **Hedge Engine** (deterministic, dưới Risk, trước Execution) + **Portfolio exposure/reporting** (gross/net/beta) — cập nhật reference model.
4. **G5 (NAV/reporting)** — return decomposition Beta/Alpha/Carry/Arb−Cost−Risk losses.

**Thứ tự (giữ D5 + BLOCKER G6):** không code engine mới; **M1 vẫn = G6/G7 BLOCKER → G1 policy (bổ sung nội dung N1–N5) → G3 allocation v1 → G5 NAV**. Research track riêng: basis/funding/stat-arb (pj04/pj09) + reading list (N7) chỉ khi Founder mở (D25).

---

## 4. Câu hỏi cần Founder xác nhận

1. **Phạm vi reframe:** Xác nhận "mô hình quỹ" chỉ áp cho **Fund OS nội bộ (prop)** — OPC công ty vẫn là **Product Company** bán Trading Technology (như D26), đúng không? (Nếu anh muốn OPC thành công ty quản lý quỹ *thật*, đó là đổi định vị → cần sửa Constitution + Legal re-triage — em cần anh xác nhận rõ.)
2. **Quy mô vốn thật & lộ trình external:** Vốn prop hiện tại vẫn ~$500? Anh có mục tiêu thời điểm chuyển sang managed/external capital không (để biết mức độ cần thiết kế Fund Governance/NAV chuẩn institutional sớm hay để sau)?
3. **Sleeve taxonomy:** Có muốn em đưa khung Directional/Market-Neutral/Relative-Value + target beta/vol vào ngay Investment Policy (G1) + SET dossier (G2) không, hay giữ nguyên desk hiện tại (D22) và chỉ ghi nhận ở research?
4. **Market-neutral research:** Có mở research track basis/funding (pj04 futures) để pj04 nghiên cứu có chọn lọc không, hay tạm đóng tới khi Futures chạy ổn định?
5. **Đầu ra tiếp theo anh muốn:** (a) em soạn `INVESTMENT_POLICY.md` v0.1 (gom N1–N6) để anh duyệt, (b) cập nhật ARCHITECTURE_V2 (Hedge Engine + exposure), (c) tạo reading list + 15-câu checklist vào artifacts/research, hay (d) dừng ở memo này?

---

> Ghi chú bảo toàn: Memo này là R&D review — không sửa Constitution, không sửa quyết định APPROVED (D22/D26), không tạo repo/desk mới. Chờ Founder chốt ở §4.

---

## 5. Founder phản hồi (2026-09-07) — CHUYỂN HƯỚNG ĐỊNH VỊ (chưa chính thức hoá vào Constitution)

| Câu hỏi | Trả lời Founder |
|---|---|
| Q1 — Phạm vi mô hình quỹ | **OPC hiện tại định vị là công ty quản lý quỹ/vốn — kiếm lợi nhuận từ quản lý dòng tiền, vốn và đầu tư. KHÔNG kinh doanh/bán sản phẩm Trading Technology như D26 cũ.** → Trái với CLAUDE.md §1 (Product Company) hiện hành. |
| Q2 — External capital | **Chỉ prop; external để xa** (giữ D17 tinh thần). |
| Q3 — Sleeve taxonomy | **Áp dụng ngay vào G1 (Investment Policy) + G2 (SET dossier).** |
| Q4 — Bước tiếp theo | **Chờ Founder cung cấp thêm tài liệu để có "bài toán tổng quan" → rồi xây tài liệu hệ thống chuẩn + xoá các định nghĩa dư thừa trước đây.** |

### Hệ quả & việc cần làm (đề xuất — chưa hành động trước khi Founder gửi tài liệu)

1. **Định vị mới mâu thuẫn với Constitution hiện hành** (CLAUDE.md §1: Trading Technology Product Company; D1–D26 nghiêng product-factory-first). → Khi Founder chốt, cần **phiên bản Constitution/Operating Model cập nhật** (Founder duyệt) + **Legal re-triage** (từ khoá "công ty quản lý quỹ" ở VN/US; prop thì nhẹ, external phải cấp phép).
2. **Soạn "bài toán tổng quan" (problem statement)** từ tài liệu Founder gửi → làm nền cho bộ tài liệu mới.
3. **Rà soát inventory tài liệu governance hiện có** để đánh dấu: GIỮ (risk-first, kill switch, AI-recommend, artifact, legal...) / SỬA (định vị, product-factory...) / XOÁ (dư thừa theo hướng cũ) — tránh xoá nhầm phần giá trị.
4. Khi bắt đầu: bộ tài liệu chuẩn đề xuất gồm (a) Constitution/Operating Model v2, (b) Investment Policy (G1 + N1–N6), (c) Fund Architecture (Hedge Engine + exposure), (d) SET dossier (G2 + N3/N8).

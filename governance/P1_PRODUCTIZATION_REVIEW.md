# P1-02 — Productization Review (Candidate Matrix)

> Task: `P1-02` (Backlog P1 — `OPC_OPERATING_MODEL.md` §7) · Ngày: 2026-08-26 · Tag: `opc-p1-02-v0.1`
> Input: `P1_POC_ARCHITECTURE_REVIEW.md` (P1-01) + Decision Log D9–D15.
> Nguyên tắc (khóa): **candidate-based** — KHÔNG assume automation (bot) là SKU đầu tiên. Nếu review cho thấy sản phẩm nhẹ hơn (indicator/signal) tốt hơn để validate thị trường → chọn trước.
> Output này là input cho **P1-03 Legal Triage** và **P1-05 Product Definition**.

---

## 1. Bối cảnh quyết định

| Yếu tố | Tín hiệu từ P1-01 / Decision Log |
|---|---|
| Evidence hiện có | Backtest portfolio +0.15–0.26R (D10) nhưng **CHƯA reproducible** (live data, universe trôi); chưa đủ n → chưa phải product-grade evidence |
| Core sẵn sàng | `data/indicators.py`, `risk/*`, `agents/` (regime/technical/scanner/signal), backtest engine = [REUSABLE]; execution/monitoring = chưa có |
| Constitution ràng buộc | #5 no marketplace trước PMF; #1 no product without evidence; #3 no profit guarantees; #7 no asset-movement permission cho AI; #8 no win-rate-only claim |
| Quyết định đã chốt | D10 multi-symbol portfolio claim · D11 skills purge · D13 strategy module versioned · D14 kill switch combined · D15 vùng VN+US trước |
| Chiến lược tổng | D5 governance scale slower than evidence · D7 no-code-first · D4 product flywheel · D3 build-in-public |

**Kết luận định hướng:** validate thị trường bằng sản phẩm **nhẹ nhất, legal rõ nhất, không cần execution** trước; dùng nó để build audience + evidence, rồi mới tiến lên automation (flagship). Điều này nhất quán với Constitution #5 + D5/D7 và **tránh đầu tư sâu vào bot trước khi biết có ai trả tiền**.

---

## 2. Product Candidate Matrix

| # | Candidate | Customer | Value | Evidence | Legal | Complexity | Distribution | Decision |
|---|---|---|---|---|---|---|---|---|
| **C1** | **Trend-Pyramid Indicator** (TradingView Pine Script: regime + breakout + ATR/EMA + score) | Retail crypto trader (TradingView) | Nhìn được setup/regime trên chart, học method; "tool/education" | Indicator logic [REUSABLE] (`data/indicators.py`, `agents/*` rule-based); không cần backtest product-grade | Thấp (tool/education, không execution/advice) | Thấp (port Pine Script) | TradingView public scripts + build-in-public (D3) | **BUILD-FIRST** — validate market + audience nhanh nhất |
| **C2** | **Signal/Alert service** (multi-symbol portfolio, Telegram/webhook, khách tự execute) | Trader muốn signal không cần bot | Nhận BUY/WAIT/REJECT + stop/target theo portfolio claim (D10) | Portfolio backtest tồn tại nhưng **phải fix reproducibility trước** | Trung bình (signal service — rủi ro financial advice) | Trung bình | Subscription + build-in-public | **NEXT** — chỉ sau khi có data/artifact pipeline + evidence vững |
| **C3** | **Automated Trading Bot** (SKU 002: automation + execution + monitoring, khách cấp API key) | Trader muốn hands-off | Tự động hoá portfolio, risk engine gating, kill switch | Execution/monitoring **chưa build**; risk unwired live; cần full safety stack | **Cao** (execution/custody/API; MSB + investment-adviser risk) | Cao nhất | Beta 10–20 users (PRD) | **FLAGSHIP** — chỉ sau khi C1/C2 validate + execution + kill switch (D14) + Security review |
| **C4** | **Strategy Tester / Backtest SaaS** (Trading Tool) | Quant / developer / trader nâng cao | Backtest reproducible-as-a-service (engine [REUSABLE]) | Backtest engine [REUSABLE] | Thấp–TB (tool, không advice) | TB–Cao (SaaS infra) | Landing + self-serve | **DEFER** — xem sau khi C1/C2 có traction |

---

## 3. Recommendation (đề xuất — chờ Founder chốt)

1. **Chọn C1 (Indicator) làm mũi nhọn đầu tiên** để test demand + build audience (D3) — chi phí thấp, legal thấp, không đụng execution/custody. Đây cũng là cách "no-code-first" (D7) ra thị trường nhanh nhất.
2. **C2 (Signal) là bước kế tiếp**, gắn với D10 (multi-symbol portfolio claim). Điều kiện tiên quyết: **data/artifact pipeline** (frozen data + fixed date range + hash + persist results) để backtest reproducible — đóng red flag #1 của P1-01.
3. **C3 (Bot) giữ vai trò flagship dài hạn**, chỉ build khi: (a) C1/C2 chứng minh có người trả tiền; (b) RiskEngine + KillSwitch wired vào live path; (c) kill switch theo D14; (d) Security review skills/credential; (e) Legal Triage C3 → không BLOCK.
4. **C4 (Tester)** chưa ưu tiên — giữ trong backlog.

> Lưu ý kiến trúc: C1→C2→C3 là **cùng một strategy core** ("Trend-Pyramid"), chỉ khác packaging/UX/execution (đúng nguyên tắc "Company owns infrastructure; products are replaceable", Constitution #9). Chọn thứ tự này KHÔNG phải chọn strategy khác nhau — là chọn **mức độ productization tăng dần**.

---

## 4. Điều kiện tiên quyết (gate trước khi build bất kỳ candidate)

| # | Điều kiện | Vì sao |
|---|---|---|
| G1 | **Data/artifact pipeline** (reproducible backtest) | Đóng red flag P1-01 #1; đủ điều kiện Constitution #12 + evidence ladder |
| G2 | **Strategy module versioned `strategies/trend_pyramid/`** (D13) | Product replaceability (#9), versioning cho user |
| G3 | **RiskEngine + KillSwitch wired vào signal path** (trước khi có execution) | Đóng bypass R2, kill switch D14 |
| G4 | **Versioning + persistence** (commit pj03 đã có `e3cb89d`; tiếp: CONFIG VERSION n+1, persist decisions) | Constitution #12 |
| G5 | **Security review** trước khi dùng lại bất kỳ LLM skill nào (D11) | Constitution #7 |

---

## 5. Open questions → Founder (cho P1-05 Product Definition)

1. **Chốt C1 trước?** Em đề xuất C1 (Indicator) làm sản phẩm đầu — anh đồng ý để P1-05 định nghĩa SKU C1 trước không?
2. **Pricing hypothesis** cho C1: free (build audience) → paid tier, hay paid ngay (TradingView invite-only)?
3. **C2 timing**: chờ reproducibility xong rồi mới bán signal, hay chạy beta signal song song với C1?
4. **C3 target beta size**: 10–20 qualified users (mặc định theo CLAUDE.md §4) hay khác?
5. Có cần thêm candidate nào ngoài C1–C4 không (vd: education/course, copy-trading, custom bot)?

---

> **Nguyên tắc:** Agent đề xuất (P1-02), Founder chốt (P1-05 + FOUNDER GATE). Không build gì trước khi Founder approve candidate.

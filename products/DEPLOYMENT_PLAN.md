# Product Deployment Plan — OPC (Systematic Investment Management)

> Ngày: 2026-09-07 · Tag: `opc-product-deployment-plan-v1.1` · Trạng thái: **PLAN — Founder đã chốt Q1–Q4 (§7); chờ approve từng thao tác khi chạm product folder**
> Căn cứ: `document/S02_FUNDING_ARB_IMPLEMENTATION_SPEC.md` (các đầu công việc S02) · `governance/OPC_SYSTEM_SPEC.md` · Nguyên tắc Founder.

---

## 1. Nguyên tắc triển khai (Founder rules)

1. **Mỗi sản phẩm = 1 folder riêng** (`C:\Workspace\pjNN-<TÊN>`), phát triển + test độc lập — không gộp code vào OPC repo khi chưa đủ điều kiện.
2. **Tích hợp OPC chỉ khi sản phẩm test OK** (qua đủ gate) — ghi Integration Ledger, có changelog + version.
3. **Sản phẩm STANDALONE → ưu tiên chạy production độc lập sớm** (test hệ thống + thu nhập).
4. **Sản phẩm dạng leg-pair → phát triển CÙNG trong 1 product** (không tách rồi ghép).
5. **QUYỀN TRUY CẬP (bắt buộc): Agent KHÔNG được tự ý sửa/ghi vào bất kỳ product folder nào đang chạy độc lập & trong giai đoạn phát triển** (pj03, pj04, pj11…). Mọi thao tác trên product folder phải được **Founder approve từng lần**. Vai trò Agent: chuẩn bị spec/research/task trong workspace OPC → trình Founder → chỉ thao tác khi có approve.
6. **Vốn standalone = sản phẩm tự quản** (không quản lý ngân sách chung). Ngân sách chung + reserve ≥20% + trần per-product **chỉ áp dụng sau khi mọi sản phẩm được tích hợp vào OPC**.

## 2. Danh mục sản phẩm & phân loại

| ID | Sản phẩm | Folder | Loại chạy | Trạng thái | Ưu tiên |
|---|---|---|---|---|---|
| **PR-01** | Futures Trend Engine (SET-006) | `C:\Workspace\pj04-FUTURE ENGINE` | ✅ STANDALONE | **Founder chủ động chạy test → sẽ PROD độc lập → tích hợp sau.** Agent KHÔNG đụng pj04 | **1 (Founder điều hành)** |
| **PR-02** | S02 Funding Arbitrage | **`C:\Workspace\pj11-FUNDING-ARB`** (đã chốt) | ✅ STANDALONE (spot+perp cùng product) | Spec hoàn chỉnh; chưa tạo folder/code | **2 (agent hỗ trợ, theo approve)** |
| **PR-03** | S03 Basis Arbitrage | kế thừa core S02 | ⚠️ gần standalone | Chưa bắt đầu | 3 (sau S02 PASS) |
| **PR-04** | S04 Statistical Arbitrage | folder riêng | ✅ STANDALONE (perp A+B) | Chưa bắt đầu | 4 |
| **PR-05** | S05 Cross-Venue | folder riêng | ❌ KHÔNG standalone (2 venue + collateral) | Chưa đủ hạ tầng | 5 |
| **PR-06** | OPC Control Plane | OPC repo | ❌ KHÔNG standalone | Tích hợp khi ≥2 product OK + ngân sách chung | sau cùng |

## 3. Phụ thuộc — "cần chạy cùng nhau (kiểu leg 1 / leg 2)"

- **S02**: Spot leg + Perp leg = **CÙNG 1 product (PR-02)** — atomicity/leg-failure/hedge (spec §25–28) chỉ xử lý đúng khi 2 chân chung 1 execution. Không tách 2 sản phẩm rồi ghép.
- **S03**: tương tự S02 — cùng 1 product, kế thừa core S02.
- **pj04 (PR-01)** có thể là nguồn tham khảo core futures nhưng PR-02 vẫn là folder riêng, chạy độc lập.
- **S05**: chạy cùng hệ thống OPC đa-venue (không standalone).
- **PR-06**: chỉ nối sau khi từng product test OK.

## 4. Lộ trình triển khai

```
M0  Đã chốt quy ước (Q1–Q4) — 2026-09-07
|
M1  [PR-01 pj04] FOUNDER chủ động: test → PROD độc lập → tích hợp sau
|     (Agent không thao tác; chỉ hỗ trợ phân tích/report khi Founder yêu cầu)
|
M2  [PR-02 S02] Chuẩn bị trong workspace OPC (task breakdown, dataset plan)
|     → tạo pj11-FUNDING-ARB + code theo spec 8 phases — MỖI BƯỚC có Founder approve
|
M3  [PR-02] gates → paper → small capital → production STANDALONE
|
M4  [PR-03] sau khi S02 PASS · M5 [PR-04] · M6 [PR-05] khi 2 venue
M7  [PR-06] tích hợp OPC + ngân sách chung khi ≥ 2 product OK
```

## 5. Gate & tích hợp OPC

- Mỗi product: version + changelog; spec riêng; backtest → OOS → stress → paper → small → production (OPC_SYSTEM_SPEC §8). Không "BACKTEST → LIVE".
- Không bypass Risk/Portfolio Engine. Risk/QA/Security review trước khi nối control plane; ghi Integration Ledger.
- **Agent boundary:** mọi ghi vào product folder cần Founder approve từng lần (§1.5).
- **Vốn:** standalone = product tự quản; ngân sách chung/reserve áp từ lúc tích hợp OPC (§1.6).

## 6. Đầu công việc Agent được phép làm (trong workspace OPC — chưa cần approve)

| # | Đầu việc | Output |
|---|---|---|
| T-00 | Theo dõi & hỗ trợ PR-01 chỉ khi Founder yêu cầu (không tự thao tác pj04) | report theo yêu cầu |
| T-01 | S02 task breakdown chi tiết (từ spec §102/§103/§104/§105 → từng task nhỏ, có owner/gate) | `products/pj11-S02_TASK_BREAKDOWN.md` (bản đề xuất) |
| T-02 | Dataset plan S02 (symbols, TF, funding, orderbook, thời gian tải; Binance API/rate-limit) | `products/pj11-S02_DATASET_PLAN.md` |
| T-03 | Scaffold code S02 trong workspace OPC tạm (research sandbox) để backtest trước khi chốt vào pj11 | sandbox package + backtest sơ bộ |
| T-04 | Trình Founder từng gói thay đổi → approve → mới ghi vào pj11-FUNDING-ARB | integration patch đề xuất |
| T-05 | (Sau M1) hỗ trợ theo dõi gate/trạng thái product khi Founder mở | status report |

## 7. Founder đã chốt (2026-09-07)

| # | Câu hỏi | Chốt |
|---|---|---|
| Q1 | pj04 đang ở giai đoạn nào | Founder chủ động chạy test → sẽ chạy PROD độc lập để kiếm lời → tích hợp vào hệ thống sau. Agent không đụng pj04. |
| Q2 | Folder S02 | **Đồng ý `C:\Workspace\pj11-FUNDING-ARB`** (không theo package `opc/strategies/s02`). |
| Q3 | Vốn small-capital | Có ngân sách chung (reserve ≥20%, trần per-product) **sau khi mọi sản phẩm tích hợp OPC**; giai đoạn chạy riêng: sản phẩm tự quản vốn, chưa cần quản lý chung. |
| Q4 | Quyền thao tác pj04 / tạo folder trong C:\Workspace | **Không tự ý sửa pj04 hoặc bất kỳ product độc lập nào**; mọi thay đổi cần Founder approve từng lần. |

> Nguyên tắc: Agent đề xuất, Founder chốt & approve từng thao tác trên product folder. Bước tiếp theo (khi Founder duyệt): T-01 task breakdown + T-02 dataset plan (trong OPC workspace, chưa đụng pj11).
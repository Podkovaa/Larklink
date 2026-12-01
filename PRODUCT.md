# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

HTML/CSS/JS tĩnh, không build step (Founder chọn 27/11/2026). Mở trực tiếp bằng trình duyệt, khớp nguyên tắc "local là nguồn sự thật" (QĐ-09); khi có API thật (INT-01) nối bằng `fetch` mà không viết lại giao diện.

## Users

**Người vận hành (chính):** Founder/điều hành Larklink — một người kiêm vận hành, làm việc kiểm chứng tập trung: tiếp nhận yêu cầu dịch vụ, chạy nghiệm thu feed, đọc bằng chứng lần chạy, xử lý ngoại lệ, xuất báo cáo, đối soát phí. Phiên làm việc dài, cần quét nhanh trạng thái và thao tác không rời màn hình.

**Kỹ sư khách (phụ):** kỹ sư staging của khách (prospective clients, prospective clients, prospective clients…) nhận endpoint kiểm chính sách feed và báo cáo; cần đọc được vì sao một mức giá được chấp nhận hoặc hàm chứa, để trình stakeholder của họ. Giao diện phía khách dùng tiếng Anh.

## Product Purpose

Larklink là dịch vụ độc lập **Independent Chainlink Integration & Support**: nghiệm thu và tích hợp Data Feed / PoR / CRE của Chainlink cho khách Web3 và finance/RWA với vốn nhỏ. Bàn điều hành vận hành **một giao dịch dịch vụ hoàn chỉnh qua API** (pilot v2, QĐ-05): yêu cầu vào → lần chạy kiểm chính sách feed (nguồn, decimals, độ mới) → kết luận 5 trạng thái CORE-02 kèm bằng chứng → báo cáo tự sinh → đối soát phí. Thành công = hệ thống khách gọi API và dùng kết quả trong luồng thật, chạy lại được không làm lại thủ công, có đơn trả tiền đối soát trọn vòng.

## Positioning

Đơn vị **độc lập** kiểm chứng hành vi feed Chainlink theo chính sách khách đã duyệt, bàn giao endpoint gọi lại được kèm bằng chứng tái lập — trả lời được câu hỏi "vì sao mức giá này được chấp nhận hoặc hàm chứa?" trước stakeholder của khách. Không phải đại lý/đối tác Chainlink; không hứa kết quả kiểm toán hay bảo chứng.

## Operating Context

- **Local là nguồn sự thật, Site chỉ demo** (QĐ-09); pilot chạy trên staging của khách, chỉ đọc feed + CRE mô phỏng.
- Mọi lần chạy, bằng chứng, bản bàn giao gắn cùng mã chức năng/mã yêu cầu (CORE/DF/PLT/INT/R/GR/QĐ) theo quy tắc truy vết.
- Quy tắc độ mới: `maxAgeSec = min(heartbeat + grace, mức nghiệp vụ)`.
- Idempotency: cùng mã yêu cầu → cùng mã lần chạy, chỉ một lần tính phí (PLT-02).
- Giữ dữ liệu 90 ngày + backup chu kỳ 30 ngày (CORE-05); SLA phản hồi 3 ngày làm việc (QĐ-09).
- Giá pilot: gói DF **115 USDT** (~3 triệu đồng) (QĐ-10). Trong khi chờ kết luận kế toán (R-02), thu VND/chuyển khoản (QĐ-06).

## Capabilities and Constraints

- Phạm vi pilot: **chỉ đọc** feed; INT-01 API tiếp nhận yêu cầu của khách (mã yêu cầu, mã chính sách, khóa API theo khách); PLT-04 máy kiểm chính sách feed (nguồn/decimals/độ mới → 5 kết luận CORE-02); PLT-02 kho hồ sơ lần chạy + idempotency; PLT-03 bằng chứng tự điền (chain ID, feed, round, block, timestamps, hash) + báo cáo tự sinh + màn hình vận hành; INT-03 đối soát phí thủ công. Ghi on-chain, tự động tính phí, deploy production: Founder quyết định riêng.
- Ba ca lỗi bắt buộc đi qua API với bảng trạng thái đúng: **quá hạn / RPC lỗi / sai cấu hình**.
- Payload yêu cầu và khóa API là dữ liệu khách — không commit vào Git ([ranh giới bảo mật](governance/SECURITY_BOUNDARY.md)). Ví thu chỉ ghi địa chỉ công khai, khóa/seed không vào Git.
- Chưa quyết định (ghi nhận, không bịa): dữ liệu thương mại của khách thật, benchmark hiệu năng, multi-RPC (INT-02 sau pilot), điều khoản thu USDT/LINK (chờ R-02).

## Brand Commitments

- Tên sản phẩm **Larklink** — không dùng danh xưng OPC. Phát ngôn: "Independent Chainlink Integration & Support"; chỉ dùng danh xưng đại lý/đối tác Chainlink khi có văn bản cho phép.
- Không tuyên bố bảo chứng, kiểm toán, quyền phát hành hay quan hệ đối tác khi thiếu bằng chứng; phát hành do Founder duyệt.
- Dữ liệu demo trong bản dựng là **dữ liệu giả lập**, ghi rõ trên giao diện.

## Evidence on Hand

- Baseline runtime: [products/larklink/baseline/larklink-local.mjs](products/larklink/baseline/larklink-local.mjs) — SHA-256 `b75269ed03154fed229fbd83203b63bc0b33aa26a8012664f9cfeae76dc0550d`.
- Đặc tả CORE-01/CORE-02/DF-01, phân rã chức năng PLT-01–04/INT-01–03, kế hoạch pilot 30 ngày — `products/larklink/`, [products/DEPLOYMENT_PLAN.md](products/DEPLOYMENT_PLAN.md).
- Feed mẫu đã kiểm chứng dùng cho demo/bằng chứng: ETH/USD proxy `0x5f4eC3Df9cbd43714FE2740f5E3616155c5b8419`, WBTC PoR `0xa81FE04086865e63E12dD3776978E49DEEa2ea4e`.
- **Chưa có:** khách thật, case study, số liệu doanh thu — không bịa các tuyên bố này trong bất kỳ bề mặt nào.

## Product Principles

1. **Nền tảng và tích hợp là trục chính** — mỗi đơn để lại tài sản tái sử dụng cho đơn sau; ba hướng tích hợp: hệ thống khách, mạng lưới Chainlink, hệ thống thanh toán (QĐ-04).
2. **Kết luận phải có bằng chứng tái lập** — quá hạn, không đọc được hay sai cấu hình phải hiển thị đúng trạng thái; không làm mượt số liệu.
3. **Quyền tối thiểu, dữ liệu khách ngoài Git** — pilot chỉ đọc feed; khóa API, payload, ví thu nằm ngoài repo.
4. **Local là nguồn sự thật** — giao diện là cửa sổ nhìn vào hồ sơ lần chạy, không phải nơi chứa dữ liệu gốc (QĐ-09).
5. **Founder duyệt phát hành và phát ngôn** — agent đề xuất/thực thi, ghi bằng chứng theo mã, quyết định thương mại thuộc Founder.

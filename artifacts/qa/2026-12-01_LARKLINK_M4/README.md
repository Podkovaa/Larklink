# Nghiệm thu local CLI M4

**01/12/2026 · Windows local · Node.js v24.15.0 · 26/26 bài kiểm đạt · Chi mới 0 đồng.** Bộ kiểm gồm bốn bài M4 và 22 bài hồi quy DF từ M0 đến luồng E2E. [Quyết định triển khai M4](../../product/2026-12-01_LARKLINK_M4_LOCAL_APPROVAL.md)

| Hạng mục | Kết quả |
|---|---|
| INT-02 · Danh mục | Bốn feed gồm ETH/USD, BTC/USD và LINK/USD trên Ethereum Mainnet, cùng ETH/USD trên Arbitrum One. Đã đối chiếu địa chỉ, heartbeat, deviation và decimals trong danh mục Chainlink. |
| O01 · Health check | ZIP độc lập đọc thật bốn feed và trả 4/4 đạt tại thời điểm kiểm. Fixture xác nhận một dòng timeout hoặc quá hạn vẫn giữ kết quả các dòng còn lại. |
| O02 · Integration check | ZIP độc lập đọc thật hai cấu hình mẫu trên Ethereum và Arbitrum One, cả hai đạt. Fixture kiểm metadata lệch, chain/decimals lệch khi đọc, giá ngoài khoảng, biên thập phân, sequencer dừng, khoảng chờ phục hồi, block cũ và dữ liệu chưa khởi tạo. |
| Hồi quy DF | Luồng hồ sơ, khóa, bốn ca, báo cáo, AC-22, sổ phí và lưu giữ vẫn chạy được qua E2E local. |

[Bản ghi RPC thật](public-rpc-checks.json) · [Log kiểm thử](acceptance-results.tap) · [Bằng chứng hồi quy DF](df-regression.json)

## Tải và dựng lại

[ZIP CLI local](larklink-m4-local.zip) chứa mã M4, hướng dẫn, cấu hình mẫu, fixture test và hai mô-đun đọc/đánh giá dùng chung. Bản kê ghi commit và SHA-256. Đã dựng lại ZIP và đối chiếu đúng hash. Từ gốc ZIP đã giải nén, chạy `node products/larklink/m4/main.mjs --help`. [Bản kê ZIP CLI](build-manifest.json) · [Bản kê gói hồi quy](regression-manifest.json) · [Hướng dẫn và đặc tả đầu vào](../../../products/larklink/m4/README.md)

M3 phía khách chờ đơn và staging để thực hiện AC-23. Phát hành L2 theo mốc có đơn thật, rà soát tách dữ liệu khách, rà soát bảo mật và quyết định mở nguồn của Founder. [Điều kiện M4](../../../Functions/Larklink%20Feed%20Policy%20Check/BUILD_PLAN_FEED_POLICY_CHECK.md)

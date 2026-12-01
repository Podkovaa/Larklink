# Chuẩn bị bàn giao M3 · Larklink Feed Policy Check

**01/12/2026 · Gói chuẩn bị đã kiểm local · Chi mới 0 đồng.** Bản dựng Windows/Node, SQLite và bốn phản hồi RPC có kiểm soát. [Quyết định chuẩn bị M3](../../product/2026-12-01_LARKLINK_M3_PREP_APPROVAL.md)

## Tài liệu bàn giao

| Hạng mục | Tệp |
|---|---|
| INT-01 và tích hợp backend | [Hướng dẫn API](../../../products/larklink/m3/API_GUIDE.md) · [Client Node mẫu](../../../products/larklink/m3/client.mjs) |
| Kết nối và cấu hình staging | [Phiếu điều kiện kết nối](../../../products/larklink/m3/STAGING_HANDOFF.md) · [Mẫu cấu hình backend](../../../products/larklink/m3/staging-client.example.json) · [Mẫu hồ sơ và chính sách](../../../products/larklink/m3/staging-request.example.json) |
| Cấp, đổi và thu hồi khóa | [Runbook khóa theo hồ sơ](../../../products/larklink/m3/STAGING_HANDOFF.md#cấp-đổi-và-thu-hồi-khóa) |
| Bốn ca nghiệm thu | [Ma trận AC-23](../../../products/larklink/m3/AC-23_MATRIX.md) |

## Diễn tập trên bản dựng local

| Ca | API trả | Backend mẫu |
|---|---|---|
| Giá hợp lệ | `meets_policy` | Tiếp tục với giá dạng chuỗi thập phân |
| Quá hạn 7.201 giây | `stale / max_age_exceeded` | Chuyển rà soát |
| Timeout RPC | `unreadable / rpc_timeout` | Chuyển rà soát |
| Decimals 6 thay vì 8 | `config_mismatch / decimals_mismatch` | Chuyển rà soát |

Tất cả các ca đi qua POST/GET. Sau khi mô phỏng mất phản hồi POST, client gửi lại cùng khóa và nội dung, nhận cùng mã lần chạy và `Location`. Phép kiểm mới trên cùng kết nối sinh mã khác. [Bản ghi HTTP và hành vi mẫu](local-rehearsal.json)

Đã kiểm cấp khóa đúng khách, phạm vi một hồ sơ, hạn dùng, đổi và thu hồi. Khóa staging khác hồ sơ trả 404, khóa đã thu hồi hoặc hết hạn trả 401. Phục hồi bản sao thu hồi khóa staging nằm trong bản sao trước khi mở tệp. Khi xóa kỹ thuật theo CORE-05, khóa gắn riêng với hồ sơ bị xóa cùng hồ sơ. Kho nâng cấp vẫn đọc được khóa và hồ sơ từ M2. [Log 21/21 bài kiểm](acceptance-results.tap)

## Dựng lại và phạm vi chờ xác nhận

Dùng `archiveCommand` trong bản kê để dựng ZIP từ commit, rồi đối chiếu SHA-256 trước khi giải nén. Đã tạo lại ZIP và xác nhận SHA-256 trùng gói đã kiểm. Từ thư mục giải nén có thể chạy `node --test products/larklink/m3/acceptance.test.mjs` để diễn tập bằng dữ liệu mẫu local. [Bản kê build](build-manifest.json)

Các giá trị cần xác nhận với khách gồm đường HTTPS riêng và điều kiện kết nối, luồng và phiên bản backend, chính sách feed, người vận hành, cửa sổ endpoint/khóa, thời gian thăm dò và đầu mối hỗ trợ. AC-23 trên ứng dụng khách hiện **Chưa kiểm**. Ký đơn và kết nối staging theo lệnh mở nhận đơn của Founder và lịch khách. [Kế hoạch triển khai M3](../../../Functions/Larklink%20Feed%20Policy%20Check/BUILD_PLAN_FEED_POLICY_CHECK.md)

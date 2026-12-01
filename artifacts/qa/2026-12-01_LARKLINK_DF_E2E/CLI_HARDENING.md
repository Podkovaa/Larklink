# QA · larklink-plugin 0.2.0

Ngày 01/12/2026. Kiểm trên workspace Windows với HEAD nền `e25018f` và các sửa đổi local, Node `v24.15.0`, npm `11.12.1`, ReportLab `4.4.9`, Playwright và Chrome. Hồ sơ mẫu `HS-DF-E2E-SAMPLE`, mã đơn CLI `DF-CLI-SAMPLE`.

| Lệnh | Kết quả | Phạm vi |
|---|---|---|
| `npm test` | **26/26 đạt**, 0 bỏ qua | M0–M4, AC-22, tải PDF qua giao diện Ops, INT-03, CORE-05 và backend E2E |
| `npm run test:cli` | **1/1 đạt** | Pack, cài ngoại tuyến trong đường dẫn có dấu cách, gọi `larklink df` qua npm bin, kiểm toàn luồng và lệnh tương thích |

CLI kiểm tạo phiếu đồng thời, quyền viewer/operator/Founder, chạy lại sau khi API đã tạo lần chạy mà ghi dòng ma trận bị từ chối, cách ly phiếu, bốn ca AC-23 qua mock RPC, xuất JSON/PDF và phụ lục, thu một phần rồi khớp VND, chống ghi trùng chứng từ, yêu cầu liên kết báo cáo trước khi đóng và thu hồi khóa.

Gói thử `larklink-plugin-0.2.0.tgz` chứa 30 file. npm báo integrity `sha512-7w9TACOdYWNVqQeLfJYf139mikh6SaKTemtVKocUgU5ee+uQbb1OxXN41CMDUXfk8O42hkkzftR6s2nIt7QRBg==`. Ca CLI kiểm danh sách file gói để loại state cũ, cơ sở dữ liệu, fixture và log runtime. Khóa và chứng từ sử dụng trong bài kiểm là dữ liệu mẫu.

Đã kiểm trọn vòng kỹ thuật local. Còn cần chạy trên macOS, nghiệm thu trên iPhone/iPad nếu nằm trong phạm vi khách, và chạy AC-23 trên staging HTTPS của khách khi có kết nối được phê duyệt.

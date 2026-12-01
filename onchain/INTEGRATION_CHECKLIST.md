# Checklist tích hợp bằng chứng DF

## Hardhat local

- [x] Build sạch và chạy toàn bộ suite.
- [x] Xác minh ERC-165 và metadata CRE, kiểm phân quyền Forwarder, workflow ID và chủ sở hữu.
- [x] Ghi SHA-256 của manifest mẫu, tra lại hash, giữ nguyên version cũ và không phát thêm event khi retry.
- [x] Deploy một recorder trên chain 31337, xác nhận địa chỉ và tx hash bằng receipt. Kiểm chain ID sai bị từ chối trước khi gửi giao dịch, cấu hình Sepolia giữ nguyên.

## Nối vào luồng DF

- [x] Tạo manifest từ đúng phiên bản PDF, JSON và phụ lục AC-23 đã bàn giao. Backend lưu ID ngẫu nhiên ổn định cho phiên bản và SHA-256 của manifest.
- [x] Chuẩn bị workflow gửi ID phiên bản và SHA-256 đến receiver. Kiểm payload và quyền Forwarder bằng dữ liệu mẫu trên Hardhat.
- [x] Lưu mạng, địa chỉ contract, tx hash và trạng thái xác nhận trong hồ sơ backend. Diễn tập phục hồi phản hồi mất, retry và phiên bản sửa trước khi chốt hồ sơ VND.
- [ ] Đăng ký Forwarder thật cùng workflow ID và chủ sở hữu ở mạng đã duyệt. Xác nhận luồng qua CRE thực tế.

## Sepolia và production

- [ ] Founder duyệt mạng, quyền deploy, hạn mức phí và địa chỉ được phép ghi trước khi gửi giao dịch.
- [ ] Khi được duyệt, triển khai riêng recorder trên Sepolia. Chạy một hồ sơ DF mẫu đủ bốn ca AC-23 rồi đối chiếu hash của bản đã bàn giao. Lưu receipt và số đo gas thực tế.
- [ ] Nghiệm thu trên staging theo phạm vi khách đã chốt. Xác định người xử lý lỗi, quyền tạm dừng ghi và phương án quay về luồng hiện tại trước khi duyệt production.

Luồng DF thu chuyển khoản VND và đối soát trong sổ riêng. Việc chuyển token hoặc triển khai escrow cần quyết định riêng.

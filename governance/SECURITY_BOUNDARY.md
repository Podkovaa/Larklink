# Ranh giới bảo mật Larklink

## Nguồn dữ liệu và giới hạn truy cập

- Pilot đọc feed Ethereum theo yêu cầu bằng các phép tra cứu đã định nghĩa. Chỉ gửi tham số cần thiết để đọc feed đến RPC công cộng. Giữ tên khách, hồ sơ, số dư nhập để định giá, địa chỉ hệ thống riêng và thông tin xác thực ở trong ranh giới đã được duyệt.
- API phục vụ khách (INT-01): cấp khóa API theo từng khách; payload yêu cầu (mã yêu cầu, mã chính sách, tham số feed) là dữ liệu khách — chỉ lưu trong kho hồ sơ, không commit vào Git. Log API loại thông tin khách trước khi xuất bằng chứng.
- Ví thu (QĐ-08): chỉ địa chỉ ví được ghi trong tài liệu chào bán; khóa và seed phrase không đưa vào Git hay kênh trao đổi của dự án.
- Mã nguồn và hồ sơ phân tích trong repo dùng dữ liệu mẫu hoặc đã ẩn danh. Tài liệu gốc của khách lưu ở nơi được phép truy cập. Cấp quyền tối thiểu theo hồ sơ và kiểm tra quyền xem trước khi phục vụ nhiều khách trên portal.
- Kỹ sư CRE nhận nguồn API và cách cấp quyền theo phạm vi khách đã chấp thuận. Đưa thông tin xác thực qua kênh quản lý secret phù hợp. Loại bỏ token, header nhạy cảm và dữ liệu khách trước khi xuất bằng chứng hoặc log.
- Phạm vi pilot gồm đọc feed, API tiếp nhận yêu cầu của khách (INT-01, chỉ đọc) và mô phỏng CRE. Bất kỳ thao tác ghi on-chain, mở rộng truy cập, thu phí tự động hoặc triển khai môi trường thật được quyết định riêng.

## Khi dữ liệu hoặc hạ tầng lỗi

| Tình huống | Xử lý |
|---|---|
| Không đọc được RPC hoặc feed | Ghi nhận lỗi nguồn, giữ bản ghi lần chạy và chuyển sang rà soát hoặc chạy lại với cấu hình đã cho phép |
| Feed quá hạn hoặc dữ liệu sai đơn vị | Gắn trạng thái phù hợp. Để trống giá trị định giá hoặc ghi kết luận so ngưỡng chưa xác định |
| Thiếu bằng chứng hoặc không rõ phạm vi nguồn cung | Ghi câu hỏi cần xác minh và chuyển cho người vận hành trước khi tuyên bố đã đối chiếu đủ bảo chứng |
| Kết quả đã gửi cần sửa | Tạo phiên bản mới, ghi lý do và liên kết bản đã gửi |

Trước khi mở quyền cho khách hoặc phát hành, kiểm tra tách dữ liệu, ranh giới kết nối, các ca lỗi và khả năng truy lại bằng chứng bàn giao. [Quyền Founder](FOUNDER_AUTHORITY.md) · [Truy vết hồ sơ](ARTIFACT_LINEAGE.md)

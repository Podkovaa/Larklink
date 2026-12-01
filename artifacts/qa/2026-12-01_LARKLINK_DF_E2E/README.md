# Nghiệm thu local luồng DF pilot từ đầu đến cuối

**01/12/2026 · Windows local · Dữ liệu mẫu · 22/22 bài đạt · Chi phí phát sinh 0 đồng.** Bộ kiểm gồm 1 bài E2E DF và 21 bài hồi quy M0–M3. Founder đã duyệt bộ tài liệu chào trực tiếp, giá tham chiếu 115 USDT và thu VND qua chuyển khoản. [Quyết định triển khai](../../product/2026-12-01_LARKLINK_DF_E2E_APPROVAL.md)

| Bước | Kết quả kiểm thử |
|---|---|
| CORE-01 và CORE-02 · Tiếp nhận và sẵn sàng | Chrome nạp hồ sơ mẫu, ghi tham chiếu đơn đã ký và cửa sổ staging. Quyền Chỉ xem bị chặn khi tiếp nhận. Hồ sơ thiếu chính sách, trùng mã hoặc chưa ghi đơn ký bị chặn. |
| INT-01 và PLT-02 · Cấp khóa và chạy API | Dùng khóa theo hồ sơ, giới hạn theo cửa sổ staging. Kiểm chặn khóa theo khách cấp từ trước và khóa dùng trước giờ mở. Gửi lặp trả cùng mã. Bốn phép kiểm mới có bốn mã. |
| AC-23 và PLT-03 · Quan sát, báo cáo và phụ lục | Backend mẫu đi tiếp với giá hợp lệ. Quá hạn, timeout và sai decimals chuyển rà soát. Ma trận chặn gắn lần chạy sai loại ca. Bản nháp thiếu dòng bị chặn khi duyệt. Đã tải phụ lục AC-23 từ Chrome, kiểm xuất PDF và xác nhận phụ lục bàn giao giữ nguyên khi mở bản sửa. |
| AC-22 · Tái lập | Dựng lại gói theo SHA-256 và phát lại dữ liệu đã lưu. Khớp giá 2.345,67890123 USD/ETH, tuổi 3.600 giây và kết luận đạt trong ca mẫu. |
| INT-03 · Đối soát riêng | Sổ tài chính tách khỏi kho kỹ thuật. Một nghĩa vụ phí liên kết phiên bản bàn giao và bốn mã lần chạy. Hai chuyển khoản mô phỏng 1.000.000 và 2.000.000 VND chốt khớp tổng 3.000.000 VND. Nhập lại cùng chứng từ giữ nguyên số thu. Tham chiếu lặp với dữ liệu khác bị chặn. |
| CORE-05 · Đóng, xóa và khôi phục | Khóa thu hồi trả 401. Sau 90 ngày giả lập, hồ sơ, báo cáo và phụ lục kỹ thuật bị xóa. Khôi phục áp lại nhật ký xóa. Sổ VND riêng vẫn giữ trạng thái đã đối soát. |

[Bằng chứng E2E](e2e-evidence.json) · [Ảnh màn hình vận hành](operations.png) · [Log kiểm thử và hồi quy](acceptance-results.tap) · [Bản kê build](build-manifest.json) · [Cách chạy local](../../../products/larklink/pilot/README.md)

Ứng dụng thật của khách chờ cấp staging, chốt chính sách và thực hiện AC-23. Lịch mở nhận đơn và xử lý kế toán cho đơn thật theo quyết định vận hành riêng.

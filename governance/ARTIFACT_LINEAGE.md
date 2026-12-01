# Truy vết hồ sơ Larklink

Mỗi kết quả bàn giao có thể truy ngược tới yêu cầu, lần chạy và bằng chứng. Dùng mã chức năng để liên kết tài liệu phát triển và mã hồ sơ để liên kết các bước phục vụ khách.

| Hồ sơ | Nội dung cần truy được |
|---|---|
| Yêu cầu | Mã hồ sơ, dịch vụ, đầu vào đã thống nhất, người phụ trách, trạng thái và thời hạn |
| Lần chạy | Mã lần chạy, mã yêu cầu, phiên bản cấu hình hoặc workflow, nguồn, mốc quan sát, người thực hiện và trạng thái |
| Bằng chứng | Tham chiếu bản ghi nguồn hoặc log đã lọc, dữ liệu thử, kết quả mong đợi và kết quả quan sát |
| Báo cáo | Phiên bản, các lần chạy và bằng chứng đã dùng, phạm vi đánh giá, ngoại lệ, người duyệt và thời điểm bàn giao |
| Phát hành | Phiên bản mã hoặc cấu hình, bằng chứng QA, rủi ro còn lại, quyết định của Founder và thời điểm phát hành |

Một yêu cầu có thể có nhiều lần chạy. Khi chạy lại hoặc điều chỉnh báo cáo đã gửi, giữ liên kết giữa các phiên bản và ghi lý do. Hồ sơ nhạy cảm ở nơi lưu trữ được phép truy cập. Repo chỉ lưu tài liệu nội bộ, bằng chứng đã ẩn danh hoặc tham chiếu được phép lưu. [Chỉ mục bằng chứng](../artifacts/README.md)

## Tái lập báo cáo từ mã hồ sơ

1. Người duyệt mở phiên bản báo cáo, lấy mã lần chạy, phiên bản cấu hình và chính sách độ mới đã được khách duyệt.
2. Từ mã lần chạy, mở bản kê build gồm repo, commit đầy đủ, đường dẫn mã đọc, ID bản dựng, SHA-256 gói thực chạy, phiên bản Node/CLI, lệnh chạy và môi trường. Lưu gói hoặc nguồn có thể dựng lại trong kho được kiểm soát. Mỗi lần phát hành phải đối chiếu hash.
3. Với mỗi phép gọi, lưu phương thức, tham số đã lọc, chain ID, proxy, block number/hash dùng chung cho các lệnh đọc, round ID, decimals, dữ liệu trả về gốc hoặc lỗi, mốc UTC quan sát và endpoint thực dùng (bí danh cấu hình đã version hóa hoặc hostname an toàn). Khi đổi RPC lưu từng lần thử. Loại bỏ khóa, query, header và đường dẫn chứa bí mật. Block và round chưa lấy được khi lỗi để trống kèm lý do.
4. Lấy đúng gói, kiểm SHA-256, tái xử lý bản ghi gốc ở đúng `observedAt`. So giá nguyên, giá quy đổi, tuổi, kết luận và phiên bản quy tắc với báo cáo. Nếu đọc lại trên mạng, dùng node có dữ liệu tại block cũ và xác nhận hash block. Đọc `latest` chỉ tạo quan sát mới. Với lỗi RPC chỉ có thể kiểm lại cách xử lý từ log/phản hồi đã lưu. Ghi người rà soát, kết quả và giới hạn tái lập.
5. Kho bằng chứng có phân quyền giữ bản gốc, manifest và tham chiếu báo cáo trong thời hạn CORE-05. Nếu không xác định được bản mã hoặc mất bằng chứng, đánh dấu phần thiếu và chặn dùng lần đó để xác nhận tiêu chí tái lập.

Bản ZIP cũ, lịch sử trình duyệt và ảnh demo chỉ chứng minh phần tương ứng có nguồn ghi nhận. Các lần đọc trước khi áp dụng bản kê chưa có đủ dữ liệu để tái lập. [Nguồn demo đã đối chiếu](../products/larklink/README.md)

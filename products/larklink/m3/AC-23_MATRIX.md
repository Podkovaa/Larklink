# Ma trận nghiệm thu AC-23 · Một luồng staging

Điền trước buổi thử mã hồ sơ, phiên bản chính sách, môi trường/luồng, phiên bản backend, build Larklink, cửa sổ UTC, kỹ sư khách và người xác nhận Larklink. Hai bên chốt hành vi kỳ vọng theo luồng cụ thể. Lưu bản đã điền trong kho hồ sơ được duyệt.

| Ca | Chuẩn bị đầu vào | Kết quả API mong đợi | Hành vi ứng dụng cần quan sát và xác nhận | Kết quả ứng dụng khách |
|---|---|---|---|---|
| AC-23.1 · Giá hợp lệ | ETH/USD đúng nguồn, đúng 8 decimals, tuổi bằng hoặc dưới ngưỡng đã duyệt | POST 202, GET 200 · `completed / meets_policy` | Backend dùng giá cho một bước thực trong luồng đã chọn, ghi mã lần chạy ở điểm đã dùng | **Chưa kiểm** |
| AC-23.2 · Quá hạn | Nguồn đúng. Tuổi vượt ngưỡng 1 giây hoặc dùng dữ liệu quá hạn đã xác nhận | POST 202, GET 200 · `completed / stale` · `max_age_exceeded` | Luồng dừng hoặc chuyển rà soát theo thỏa thuận. Giá quá hạn chỉ dùng đối chiếu | **Chưa kiểm** |
| AC-23.3 · RPC lỗi | Timeout hoặc lỗi RPC do kỹ sư kiểm soát, hoặc lỗi tự nhiên đã ghi nguyên nhân | POST 202, GET 200 · `system_error / unreadable` · ghi reason code thực tế | Luồng ghi nhận gián đoạn nguồn và chuyển rà soát. Lần thử lại theo điều kiện đã duyệt | **Chưa kiểm** |
| AC-23.4 · Sai cấu hình | Cố ý trả decimals 6 so với cấu hình 8, hoặc dùng lệch chain/proxy được duyệt riêng cho ca lỗi | POST 202, GET 200 · `completed / config_mismatch` · mã lý do đúng trường lệch | Luồng chặn dùng giá và chuyển cấu hình cho kỹ sư rà soát | **Chưa kiểm** |

Chạy lỗi có kiểm soát trong môi trường hoặc phiên thử đã cô lập và được hai bên duyệt. Giữ chính sách khách theo phiên bản đã chốt. Thay dữ liệu hoặc adapter thử nghiệm phía vận hành và phục hồi nguồn đã duyệt sau ca lỗi. POST chỉ gửi mã hồ sơ và chính sách, nên gửi mã chính sách sai để nhận 409 là phép kiểm hợp đồng khác.

## Bản ghi cho từng dòng

| Trường | Nội dung cần điền |
|---|---|
| Mã ca và nguồn | Mã ca, lỗi có kiểm soát hay tự nhiên, đầu vào và cách gây lỗi hoặc quan sát |
| Phạm vi chạy | Hồ sơ và phiên bản chính sách, phiên bản app, môi trường/luồng, build Larklink và giờ UTC |
| API | Trạng thái HTTP, mã lần chạy, mã bằng chứng, kết luận feed, lý do |
| Ứng dụng | Kỳ vọng đã duyệt, hành vi thực tế, kết quả Đạt/Cần xử lý/Chưa kiểm |
| Chứng cứ | Tham chiếu ảnh hoặc log đã lọc, người xác nhận và giờ xác nhận |

## Kiểm tra dùng lại kết nối

- Gửi lặp một thao tác với cùng khóa và nội dung. Lưu mã lần chạy và `Location` từ hai phản hồi, xác nhận chúng trùng nhau.
- Đưa cùng hồ sơ về Sẵn sàng với người vận hành. Từ cùng kết nối, gửi phép kiểm mới bằng khóa mới và lưu hai mã lần chạy khác nhau cùng hành vi trên ứng dụng.

Các kết quả local là dữ liệu diễn tập. Ghi **Chưa kiểm** cho dòng ứng dụng thiếu bằng chứng staging. [Kế hoạch M3](../../../Functions/Larklink%20Feed%20Policy%20Check/BUILD_PLAN_FEED_POLICY_CHECK.md)

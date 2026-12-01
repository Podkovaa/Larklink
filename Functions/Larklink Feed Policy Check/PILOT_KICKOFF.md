# Hồ sơ bắt đầu pilot Larklink

Phiên phân tích đầu tiên tập trung vào **CORE-01, CORE-02 và DF-01**. Mục tiêu là thống nhất một yêu cầu nghiệm thu feed đủ thông tin để kỹ sư có thể ước lượng và viết đặc tả cho bước tiếp theo.

Dùng [đặc tả CORE-01, CORE-02 và DF-01](CORE-01_CORE-02_DF-01_SPEC.md) để rà soát mẫu tiếp nhận, luồng trạng thái và tiêu chí nghiệm thu trước khi bắt đầu triển khai.

## Chuẩn bị cho phiên phân tích

| Mã | Việc cần chuẩn bị | Đầu ra của phiên |
|---|---|---|
| **CORE-01** | Lấy một ví dụ về đội sắp tích hợp feed và câu hỏi họ cần xác nhận trước launch. Chọn thông tin bắt buộc và dữ liệu chỉ cần khi áp dụng | Mẫu yêu cầu nghiệm thu, gồm người liên hệ, mục đích sử dụng, phạm vi cần kiểm và đầu ra khách mong muốn |
| **CORE-02** | Đi thử một yêu cầu từ mới nhận tới đã bàn giao. Xác định khi nào cần bổ sung, ai xử lý và khi nào báo cáo được duyệt | Vòng đời yêu cầu, mã hồ sơ và quy tắc liên kết một lần chạy hoặc chạy lại với bản đã gửi |
| **DF-01** | Dùng ETH/USD trên Ethereum làm ứng viên ca mẫu. Xác nhận địa chỉ feed, đơn vị giá, mốc cập nhật, người dùng đầu ra và ngưỡng thời gian nghiệp vụ | Một phiếu cấu hình mẫu có phạm vi kiểm trên feed, phạm vi ứng dụng khách và ngưỡng độ mới đã thống nhất |

Các giá trị ngưỡng trong demo là dữ liệu minh họa. Chốt ngưỡng theo cách khách sử dụng feed và khả năng cập nhật của feed đã chọn.

## Những quyết định cần ghi nhận

| Quyết định | Phương án khởi điểm | Bằng chứng cần có |
|---|---|---|
| Kênh nhận hồ sơ | Người vận hành tiếp nhận và nhập hồ sơ thủ công cho khách pilot | Một yêu cầu mẫu đi qua toàn bộ luồng |
| Nguồn mã | Founder chốt đường dẫn trong repo, kỹ sư gắn commit với hash gói và lệnh chạy | Từ checkout sạch truy được đúng mã thực thi theo [quy tắc truy vết](../../governance/ARTIFACT_LINEAGE.md) |
| Môi trường đọc feed | Bản Windows cho người vận hành, hoặc Site khi đã kiểm chứng được RPC trên web | Một bản ghi đọc thật có nguồn, giá trị, thời điểm cập nhật và thời điểm quan sát |
| Nơi lưu hồ sơ | Chọn một nơi truy cập được bởi người phụ trách theo phạm vi khách đã duyệt | Có thể tìm lại đầu vào, kết quả và bản đã bàn giao bằng mã hồ sơ |
| Phạm vi nghiệm thu | Diễn tập nội bộ trên feed. Đơn DF trả phí cần một môi trường staging, kỹ sư khách và ma trận cho luồng ứng dụng đã chọn | Danh sách ca đã chạy cùng trạng thái các ca còn chờ |
| Phạm vi chi | Founder chốt sau khi xem việc cần làm và ước lượng | Dự toán nằm trong trần của [kế hoạch triển khai](../../products/DEPLOYMENT_PLAN.md) |

## Bộ ca mẫu cho phiên tiếp theo

| Ca | Kết quả mong đợi |
|---|---|
| Feed đúng cấu hình và còn trong ngưỡng | Giữ kết quả, nguồn và hai mốc thời gian để rà soát |
| Feed đọc được nhưng quá hạn | Ghi quá hạn, đưa vào rà soát và áp dụng quy tắc của dịch vụ đối với giá trị tính toán hoặc so ngưỡng |
| RPC không đọc được | Ghi lỗi nguồn. Nếu chạy lại, liên kết với lần lỗi đầu tiên |
| Feed hoặc đơn vị lệch so với cấu hình đã chốt | Ghi lệch cấu hình và chờ chỉnh hoặc xác nhận lại |
| Báo cáo cần sửa sau khi đã bàn giao | Tạo phiên bản mới, ghi lý do và giữ tham chiếu bản trước |

Khi đầu ra của phiên đã rõ, dùng [khung đặc tả trong tài liệu phân rã](FUNCTIONAL_DECOMPOSITION.md#khung-đặc-tả-cho-bước-phân-tích-tiếp-theo) để viết đặc tả DF-02 đến DF-04.

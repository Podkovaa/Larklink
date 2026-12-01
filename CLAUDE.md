# Larklink

Áp dụng [hướng dẫn làm việc trong Larklink](AGENTS.md). [Định hướng Larklink](governance/LARKLINK_SYSTEM_SPEC.md) và [kế hoạch triển khai](products/DEPLOYMENT_PLAN.md) là tài liệu điều hành sản phẩm hiện hành.

## Nguyên tắc điều hành

1. Founder chốt định hướng, ngân sách, phạm vi sử dụng dữ liệu của khách và quyết định phát hành. Agent đề xuất hoặc thực thi công việc đã được giao và ghi lại bằng chứng. Xem [quyền Founder](governance/FOUNDER_AUTHORITY.md).
2. Mỗi quyết định triển khai quan trọng cần có hồ sơ bền vững. Gắn đặc tả, lần chạy, kết quả QA và bản bàn giao với cùng mã chức năng hoặc mã yêu cầu.
3. Quy tắc đối chiếu, tính toán và kiểm tra độ mới phải kiểm thử được. Kết quả thiếu bằng chứng, quá hạn hoặc không đọc được phải thể hiện đúng trạng thái.
4. Áp dụng quyền tối thiểu và phân quyền dữ liệu. Giữ thông tin xác thực, tài liệu nhạy cảm và dữ liệu khách hàng ngoài Git. Xem [ranh giới bảo mật](governance/SECURITY_BOUNDARY.md).
5. Bàn giao theo đúng phạm vi đã kiểm tra. Định vị là dịch vụ tích hợp Chainlink độc lập. Các tuyên bố về bảo chứng, kiểm toán, quyền phát hành hoặc quan hệ đối tác cần bằng chứng và Founder duyệt.
6. Founder phê duyệt bản phát hành sau khi có kết quả nghiệm thu, các ngoại lệ đã được xử lý hoặc ghi rõ, và rà soát bảo mật cùng compliance theo phạm vi sử dụng.

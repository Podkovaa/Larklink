# Hướng dẫn làm việc trong Larklink

Sản phẩm hiện hành là **Larklink**, dịch vụ tích hợp và hỗ trợ Chainlink. Đọc [README](README.md), [định hướng hiện hành](governance/LARKLINK_SYSTEM_SPEC.md) và [kế hoạch triển khai](products/DEPLOYMENT_PLAN.md) trước khi thay đổi phạm vi hoặc mã. Dùng các mã chức năng trong [tài liệu phân rã](Functions/Larklink%20Feed%20Policy%20Check/FUNCTIONAL_DECOMPOSITION.md) để liên kết đặc tả, công việc và bằng chứng nghiệm thu.

- Founder chốt phạm vi, ngân sách và phát hành. Agent có thể phân tích, đề xuất, triển khai và kiểm thử trong phạm vi được giao.
- Bắt đầu với CORE-01, CORE-02 và DF-01. Chốt đầu vào, đầu ra, ngoại lệ và ca nghiệm thu trước khi triển khai một chức năng.
- Dùng dữ liệu mẫu hoặc đã ẩn danh trong repo. Giữ thông tin xác thực và hồ sơ khách hàng thật trong nơi lưu được phép truy cập. Lưu kết quả đã rà soát theo phiên bản và mã hồ sơ.
- Pilot đọc feed Ethereum theo yêu cầu. Khi nguồn lỗi, dữ liệu thiếu hoặc quá hạn, hiển thị trạng thái phù hợp và chuyển xử lý cho người vận hành. Quy trình CRE ghi rõ hồ sơ chuẩn bị, kết quả mô phỏng và trạng thái triển khai.
- Tuân thủ [ranh giới bảo mật](governance/SECURITY_BOUNDARY.md), [quyền Founder](governance/FOUNDER_AUTHORITY.md) và [quy tắc truy vết](governance/ARTIFACT_LINEAGE.md).

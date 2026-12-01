# Tích hợp Larklink

| Tích hợp | Phạm vi pilot | Phụ thuộc |
|---|---|---|
| **Hệ thống của khách** | INT-01: staging app gọi API theo mã yêu cầu và mã chính sách, nhận kết quả có cấu trúc có mã lần chạy; cùng yêu cầu gửi lại không tính phí hai lần | Khóa API theo khách, chính sách kiểm feed khách duyệt, [ranh giới bảo mật](../governance/SECURITY_BOUNDARY.md) |
| **Hệ thống thanh toán** | INT-03: đối soát phí thủ công truy được từ yêu cầu đến khoản thu; thu VND/chuyển khoản trong khi chờ kết luận kế toán | QĐ-06, QĐ-08, nghiên cứu R-02 và R-09 |
| Chainlink Data Feeds | Đọc feed Ethereum theo yêu cầu cho nghiệm thu và định giá | Mạng, địa chỉ feed, đơn vị đo, chính sách độ mới và môi trường RPC đã kiểm chứng |
| Chainlink SmartData | Đọc một feed dự trữ có sẵn cho báo cáo RWA | Phạm vi nguồn dự trữ, đơn vị, mốc cập nhật và ngưỡng đã chốt |
| Chainlink CRE | Chuẩn bị hồ sơ và chạy mô phỏng CLI cho một workflow | Nguồn API đã được phép dùng, dữ liệu mẫu, điều kiện kích hoạt và đầu ra mong đợi |

Tài liệu kỹ thuật. [Đọc Data Feeds trên EVM](https://docs.chain.link/data-feeds/using-data-feeds) · [SmartData](https://docs.chain.link/data-feeds/smartdata) · [Mô phỏng CRE](https://docs.chain.link/cre/getting-started/part-1-project-setup) · [Quyền deploy CRE](https://docs.chain.link/cre/guides/operations/deploy-access)

Thực hiện theo [ranh giới bảo mật Larklink](../governance/SECURITY_BOUNDARY.md).

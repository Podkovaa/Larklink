# Định hướng hệ thống Larklink

Larklink là nền tảng quản lý và bàn giao dịch vụ tích hợp Chainlink, đồng thời là tên dự án, sản phẩm và thương hiệu dịch vụ của One Person Company. Hồ sơ này xác lập phạm vi pilot để Founder, người vận hành và kỹ sư dùng chung khi phân tích tính năng.

## Định vị

- **Thương hiệu:** Larklink. Dòng giới thiệu tiếng Việt là **Tích hợp Chainlink**. Dòng giới thiệu cho khách quốc tế là **Independent Chainlink Integration & Support**.
- **Khách hàng:** đội Web3 đang tích hợp feed, đội finance có tài sản on-chain, nhóm RWA đang dùng feed dự trữ, hoặc đội đã có nguồn API cần đánh giá workflow CRE.
- **Gói mở đầu:** nghiệm thu một Chainlink Data Feed trước launch. Larklink cùng kỹ sư khách chạy ca trên một luồng staging và bàn giao báo cáo có bằng chứng từng ca.
- **Doanh thu pilot:** phí dịch vụ do khách trả cho đầu ra đã thỏa thuận. Đặt doanh thu từ thưởng, grant hoặc hoa hồng Chainlink bằng 0 trong dự toán. Tư cách đối tác hoặc đại lý chính thức phụ thuộc xác nhận của Chainlink.

## Bốn dịch vụ trong một luồng

DF là gói mở bán đầu tiên sau khi Founder duyệt. VAL là phần bổ sung cho DF. RES và CRE cần vượt các điều kiện diễn tập trong kế hoạch trước khi nhận đơn.

| Mã | Dịch vụ | Đầu ra pilot |
|---|---|---|
| DF | Nghiệm thu Data Feeds | Bản ghi đọc feed và báo cáo theo từng ca, có trạng thái chưa kiểm đối với phần ứng dụng khách chưa cấp quyền |
| VAL | Báo cáo định giá | Số dư ETH do khách cung cấp, giá ETH/USD đủ mới, giá trị USD và thời điểm quan sát. Khi thiếu giá phù hợp, để trống giá trị và nêu lý do |
| RES | Theo dõi feed dự trữ RWA | Một bản ghi PoR theo yêu cầu, gồm nguồn, đơn vị, mốc cập nhật và kết quả so ngưỡng. Kết luận về đủ bảo chứng cần thêm nguồn cung tương ứng |
| CRE | Mô phỏng workflow Chainlink | Hồ sơ đầu vào, ca kiểm thử, kết quả mô phỏng bằng CLI và vấn đề còn mở. Bản mẫu hiện tạo hồ sơ bàn giao |

Luồng chung: **nhận yêu cầu → kiểm tra đầu vào → chạy dịch vụ → rà soát bằng chứng → bàn giao phiên bản báo cáo**. Founder có thể kiêm người vận hành và điều phối kỹ thuật trong pilot. Khách hàng chịu trách nhiệm xác nhận mục đích sử dụng và đầu vào họ cung cấp.

## Kiến trúc phạm vi pilot

1. **Hồ sơ công việc** giữ mã yêu cầu, dịch vụ, đầu vào đã thống nhất, người phụ trách và trạng thái. Một yêu cầu có thể có nhiều lần chạy.
2. **Luồng đọc Chainlink** dùng chung cho DF, VAL và RES. Điểm bắt đầu là Ethereum, một feed cho mỗi ca và dữ liệu hiện tại. Mỗi quan sát cần mã mạng, địa chỉ feed, giá trị và đơn vị, thời điểm feed cập nhật, thời điểm đọc và trạng thái.
3. **Điều phối CRE** nhận hồ sơ và bàn giao cho kỹ sư. Phiên bản đầu chạy CLI theo từng yêu cầu; người vận hành ghi kết quả mô phỏng vào hồ sơ chung.
4. **Bàn giao** liên kết kết quả, bằng chứng, phiên bản và người duyệt. Kết quả đọc được, dữ liệu quá hạn, dữ liệu không hợp lệ và lỗi nguồn có trạng thái riêng.

Demo đối chiếu cà phê minh họa nghiệp vụ dự trữ. Tích hợp dữ liệu kho thật cần thỏa thuận nguồn, chứng từ và người xác nhận riêng. Portal nhiều khách, cảnh báo chạy nền, định giá lịch sử, tích hợp nhiều mạng, thanh toán tự động và deploy CRE production nằm ở giai đoạn đánh giá sau pilot.

## Tài liệu thực hiện

- [Tài liệu phân rã chức năng](../Functions/Larklink%20Feed%20Policy%20Check/FUNCTIONAL_DECOMPOSITION.md) là nguồn chung của các mã CORE, DF, VAL, RES và CRE.
- [Kế hoạch triển khai](../products/DEPLOYMENT_PLAN.md) quy định thứ tự phân tích, mục tiêu nghiệm thu và trần 10 triệu đồng.
- [Hồ sơ sản phẩm](../products/larklink/README.md) ghi rõ những phần bản mẫu đã có và nơi lưu mã.
- [Hướng phát triển kinh doanh](../products/GROWTH_DIRECTION.md) ghi kênh doanh thu, cơ chế thu USDT/LINK và lộ trình sau pilot.

# Nội dung chào bán gói nghiệm thu Data Feed của Larklink

**Phiên bản v0.1 · 01/12/2026 · Founder đã duyệt nội dung · Chào trực tiếp**

## Bản chào gửi khách

### Kiểm một Chainlink Data Feed trên staging trước khi phát hành

Larklink là đơn vị tích hợp và hỗ trợ kỹ thuật độc lập. Trong gói nghiệm thu DF, kỹ sư của anh/chị cùng Larklink kiểm **ETH/USD trên Ethereum Mainnet** trong một luồng staging do đội chọn. Mục tiêu là xác nhận ứng dụng dùng giá khi dữ liệu đáp ứng chính sách đã thống nhất và xử lý đúng khi giá quá hạn, RPC lỗi hoặc cấu hình feed sai.

**Phạm vi gói** gồm một feed, một luồng staging và một buổi làm việc cùng kỹ sư. Hai bên chốt nguồn feed, đơn vị, ngưỡng độ mới và hành vi mong đợi trước khi chạy bốn ca.

**Bàn giao** gồm endpoint HTTPS để backend staging gọi lại trong thời hạn hai bên thống nhất, hướng dẫn kết nối, và báo cáo kèm ma trận bốn ca. Mỗi ca có kết quả API, hành vi quan sát trên ứng dụng và tham chiếu bằng chứng khi có. Báo cáo ghi rõ ca còn thiếu bằng chứng và các việc cần xử lý trước khi đội quyết định phát hành.

**Phí dịch vụ** tham chiếu khoảng **115 USDT** (khoảng **3.000.000 VND**). Báo giá ghi số VND, thuế áp dụng và lịch thanh toán theo đơn. Thanh toán bằng **chuyển khoản VND**.

Nếu muốn xem luồng của đội có phù hợp với gói DF, anh/chị có thể gửi mô tả ngắn về cách ứng dụng dùng ETH/USD, mốc dự kiến phát hành và đầu mối kỹ thuật để hai bên chốt lịch.

## Tin nhắn mở đầu

**Tiêu đề** · Kiểm ETH/USD trên staging trước khi phát hành

Chào anh/chị [Tên],

Nếu đội đang dùng Chainlink ETH/USD trên Ethereum, Larklink có gói nghiệm thu DF để cùng kỹ sư của đội kiểm một luồng staging. Buổi làm việc đi qua bốn ca gồm giá hợp lệ, quá hạn, RPC lỗi và sai cấu hình. Đội nhận endpoint để gọi lại cùng báo cáo có bằng chứng và danh sách việc cần xử lý trước khi phát hành.

Nếu phù hợp với kế hoạch của đội, anh/chị cho em xin tên luồng staging và đầu mối kỹ thuật để hai bên trao đổi phạm vi.

[Tên người gửi]

Larklink

## Điểm áp dụng khi mở nhận đơn

- Chốt thị trường và người gửi theo khách được chọn. Bản này dùng tiếng Việt và tên Chainlink để mô tả nguồn dữ liệu. Rà soát hình ảnh hoặc tuyên bố thương hiệu trước khi công bố. [Tài sản và hướng dẫn thương hiệu Chainlink](https://chain.link/brand-assets)
- Xác nhận số VND, hiệu lực báo giá và thuế theo đơn. Nếu chào theo bảng giá quốc tế, xác nhận cách áp dụng QĐ-10 và sàn giá tương ứng trước khi gửi. [Quyết định giá DF](../../products/DEPLOYMENT_PLAN.md#giá-chào-thử-và-doanh-thu)
- Ghi tham chiếu lệnh mở nhận đơn của Founder theo QĐ-05. [Kế hoạch mở nhận đơn](../../products/DEPLOYMENT_PLAN.md#đánh-giá-kết-quả-pilot)

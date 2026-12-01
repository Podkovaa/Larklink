# Kế hoạch triển khai Larklink

Gói đầu tiên là **nghiệm thu một Data Feed cùng kỹ sư khách, đầu ra bàn giao là endpoint kiểm chính sách feed mà hệ thống khách gọi lại được** (QĐ-05). Khách chọn một luồng trên staging, duyệt chính sách kiểm feed (nguồn, đơn vị, độ mới); ứng dụng staging gọi API của Larklink theo mã yêu cầu và mã chính sách, nhận kết luận có mã lần chạy và bằng chứng. Hai bên thống nhất hành vi khi giá dùng được, quá hạn, lỗi RPC hoặc sai cấu hình. Larklink bàn giao ma trận kết quả, bằng chứng và các việc khách cần xử lý trước launch. Bài đọc feed công khai dùng để diễn tập.

## Thứ tự thực hiện

| Bước | Chủ trì | Công việc và bằng chứng hoàn thành |
|---|---|---|
| 1. Chốt hồ sơ, cấu hình và nguồn mã | Founder và người thực hiện | Theo [đặc tả](../Functions/Larklink%20Feed%20Policy%20Check/CORE-01_CORE-02_DF-01_SPEC.md), chốt vòng đời, nguồn metadata và chính sách độ mới. Founder duyệt repo/đường dẫn nguồn, commit và môi trường chạy. Kỹ sư phục hồi bản sạch từ commit, xác minh hash gói với hồ sơ build và lưu lệnh chạy. Bản nguồn demo đã đối chiếu nằm trong [hồ sơ sản phẩm](larklink/README.md). |
| 2. Hoàn thiện lõi nền tảng và diễn tập DF | Kỹ sư và người vận hành | CORE-03–06, DF-02–04 cùng lõi nền tảng pilot v2: PLT-01–04 (runtime đọc feed, hồ sơ lần chạy, báo cáo tự sinh, máy kiểm chính sách feed), INT-01 (API tiếp nhận + idempotency), INT-03 (đối soát phí thủ công). Kiểm tra quyền lưu/xóa, ghi dữ liệu gốc, chốt hành vi của ứng dụng ở từng ca, tái lập báo cáo. **Local là nguồn sự thật, Site chỉ demo** (QĐ-09); kiểm đúng bản định giao. |
| Trước công bố và trước đơn thu phí | Founder, kế toán và tư vấn pháp lý khi cần | Duyệt các hạng mục bên dưới, lưu tham chiếu quyết định. Chỉ mở nhận đơn DF khi Founder phát lệnh sau khi hoàn tất bước 1, 2 và các điều kiện áp dụng. Ghi ngày mở thực tế và tham chiếu lệnh vào mục Đánh giá kết quả pilot. |
| 3. Thử VAL/RES nội bộ | Người vận hành, người duyệt nghiệp vụ | Chạy [hai cấu hình mẫu](../Functions/Larklink%20Feed%20Policy%20Check/FUNCTIONAL_DECOMPOSITION.md), duyệt đơn vị, độ mới và báo cáo. VAL là phần bổ sung cho DF. Chỉ chào mỗi dịch vụ khi có kết quả diễn tập và Founder duyệt mở bán. |
| 4. Diễn tập CRE | Kỹ sư | Lưu phiên bản CLI/workflow và log đã lọc cho ca hợp lệ, ca lỗi. Chỉ mở đơn CRE sau khi có bằng chứng này và Founder duyệt. |
| 5. Quyết định sau pilot | Founder | Đối chiếu doanh thu thực thu, chi phí, báo cáo tái lập và bằng chứng lỗi với ngưỡng ở cuối kế hoạch. Ghi lý do tiếp tục, sửa gói hoặc dừng. |

## Điều kiện pháp lý và thương mại

- **Trước công bố**, Founder rà soát tên Larklink tại thị trường dự định bán, cách dùng tên/logo Chainlink, mô tả dịch vụ độc lập và toàn bộ trang chào bán. Lưu bằng chứng rà soát và mọi quyền sử dụng được cấp. Chỉ dùng danh xưng đại lý/đối tác nếu có văn bản cho phép. [Hướng dẫn thương hiệu Chainlink](https://chain.link/brand-assets)
- **Trước nhận tiền**, xác định chủ thể ký và xuất hóa đơn. Kế toán Việt Nam kiểm tra nghĩa vụ đăng ký, hóa đơn, thuế, chứng từ dịch vụ xuất khẩu và phương thức thanh toán theo chủ thể, thị trường và thời điểm giao dịch. Nếu khách đề nghị trả USDT/LINK, cần kết luận riêng về phương thức thu và cách ghi nhận trước khi báo điều khoản đó. **Trong khi chờ kết luận, pilot thu VND/chuyển khoản** (QĐ-06). Lưu kết quả rà soát và mẫu chứng từ ở kho hạn chế quyền. [Văn bản về hóa đơn điện tử và chứng từ điện tử](https://xaydungchinhsach.chinhphu.vn/toan-van-nghi-dinh-so-254-2026-nd-cp-ve-hoa-don-dien-tu-chung-tu-dien-tu-119260713164251972.htm)
- **Trước ký đơn**, hai bên chốt feed, luồng staging, quyền truy cập, lịch, phí/thuế, điều kiện nghiệm thu, xử lý ca chưa kiểm, thanh toán, hủy, bảo mật, chính sách kiểm feed, khóa API, thời hạn giữ dữ liệu kỹ thuật theo CORE-05, người vận hành và thời hạn truy cập endpoint/khóa, SLA phản hồi 3 ngày làm việc (QĐ-09) và giới hạn trách nhiệm. Founder duyệt mẫu hợp đồng và đoạn giới hạn phạm vi CORE-03 dưới đây, người vận hành lưu phiên bản hai bên dùng.

> Larklink ghi nhận hành vi của [phiên bản ứng dụng] với [feed, mạng] trong [môi trường, khoảng UTC]. Kết luận chỉ áp dụng cho các ca có bằng chứng đính kèm. Các ca còn thiếu bằng chứng được đánh dấu “Chưa kiểm”. Khách hàng quyết định phát hành và chịu trách nhiệm về cách sử dụng dữ liệu trong vận hành. Phạm vi trách nhiệm của hai bên theo hợp đồng [tham chiếu].

## Giá chào thử và doanh thu

Giá gói pilot niêm yết bằng **USDT** theo quyết định của Founder ngày 27/11/2026 (QĐ-10): **gói DF giữ khoảng 115 USDT** (~3 triệu đồng) để đo sức mua. Quy đổi VND theo tỷ giá tại thời điểm phát hành chứng từ. **Sàn giá cứng (QĐ-07):** sàn DF ≥ 300 USD áp cho báo giá quốc tế và sau pilot; riêng gói pilot giữ 115 USDT. Tích hợp không dưới 3.000 USD mọi thời điểm — dưới sàn là không nhận.

| Gói | Phạm vi tính giá | Phí đề xuất (pilot) |
|---|---|---:|
| DF | Một feed, một luồng staging, một buổi làm cùng kỹ sư, bốn ca, một báo cáo và endpoint kiểm chính sách feed | **115 USDT** (~3.000.000 đồng) |
| VAL | Một số dư ETH tự khai, một kỳ quan sát hiện tại, phụ lục định giá cho DF | 20 USDT (~500.000 đồng) |
| RES | Một lần đối chiếu một feed dự trữ với ngưỡng theo dõi đã duyệt | 40 USDT (~1.000.000 đồng) |
| CRE | Một workflow mẫu, một nguồn và hai ca mô phỏng CLI | 75 USDT (~2.000.000 đồng) |

## Ngân sách pilot

| Khoản | Trần |
|---|---:|
| Hoàn thiện và kiểm thử theo phạm vi khách đầu tiên | 6.000.000 đồng |
| Hạ tầng và RPC trong tháng đầu | 500.000 đồng |
| Chỉnh sửa theo phản hồi pilot | 1.500.000 đồng |
| Dự phòng | 2.000.000 đồng |
| **Tổng** | **10.000.000 đồng** |

Dự toán giả định Founder trực tiếp làm Product và BA. Dùng nguồn đọc công khai đã kiểm chứng hoặc hạ tầng được duyệt trong trần. Báo giá riêng và xin quyết định của Founder trước khi nhận việc cần trả phí dữ liệu, triển khai CRE production hoặc thuê kiểm định. Doanh thu pilot dựa trên phí dịch vụ khách hàng.

## Đánh giá kết quả pilot

Người vận hành ghi kết quả theo **sáu thước đo** dưới đây (ba tín hiệu của một giao dịch hoàn chỉnh + tái lập + lỗi + vốn), đã được Founder duyệt theo QĐ-05. **Quy tắc 30 ngày (QĐ-05):** cửa sổ 30 ngày bắt đầu khi Founder phát lệnh mở nhận đơn và áp cho **hoàn tất lõi và ký đơn**. Lõi hoàn tất trước ngày mở được ghi nhận bằng bằng chứng M0–M2. Nối API và nghiệm thu theo lịch khách. Đơn ký trong kỳ vẫn thuộc pilot nếu kết nối hoàn tất sau kỳ.

**Ngày mở nhận đơn thực tế:** chờ Founder phát lệnh. Khi mở, ghi ngày, múi giờ, hạn 30 ngày và tham chiếu quyết định tại đây. Xem [timeline xây dựng](../Functions/Larklink%20Feed%20Policy%20Check/BUILD_PLAN_FEED_POLICY_CHECK.md#2-timeline-phát-triển).

| # | Thước đo | Mức đề nghị để tiếp tục | Bằng chứng |
|---|---|---|---|
| 1 | Khách dùng trong luồng của họ | Hệ thống khách gọi API trên staging và ít nhất 1 kết quả được dùng trong luồng thật của họ | Log/ảnh đã lọc từ staging app có tham chiếu mã lần chạy |
| 2 | Tái sử dụng | Cùng kết nối thực hiện được một phép kiểm mới trong cùng hồ sơ theo điều kiện Sẵn sàng. Gửi lặp cùng thao tác giữ nguyên kết quả tiếp nhận | Hai mã lần chạy cho hai phép kiểm, cùng mã lần chạy khi gửi lặp cùng khóa và nội dung, một nghĩa vụ phí theo đơn |
| 3 | Nhu cầu và doanh thu | Ít nhất 1 khách độc lập đã trả tiền, thực thu qua chuyển khoản **VND** tối thiểu tương đương **115 USDT** theo mức quy đổi trên chứng từ (khoảng 3.000.000 đồng), đối soát trọn vòng từ yêu cầu đến khoản thu | Đơn dịch vụ, chứng từ thu và sổ đối soát INT-03, lưu theo quyền |
| 4 | Khả năng tái lập | Ít nhất 1 báo cáo **tự sinh từ hồ sơ lần chạy** được người rà soát tái lập từ mã hồ sơ | Cùng build, đầu vào, block, giờ quan sát và chính sách cho cùng giá trị và kết luận |
| 5 | Xử lý lỗi | Đủ 3 ca riêng gồm quá hạn, RPC lỗi và sai cấu hình, mỗi ca đi qua API và có bằng chứng thực thi | Log/ảnh đã lọc từ lần chạy thực trên staging hoặc môi trường duyệt, có phiên bản app và hành vi quan sát. Ghi rõ lỗi tạo có kiểm soát hoặc lỗi nguồn tự nhiên. Bảng kỳ vọng và số giả điền tay chưa đủ |
| 6 | Vốn | Tổng chi thực tế trong trần 10.000.000 đồng | Sổ chi và công Founder ghi riêng để đánh giá khả năng lặp lại |

Đạt cả sáu tiêu chí thì Founder xem xét lặp lại gói DF và mở bán rộng hơn. Thiếu khách trả tiền khi hết kỳ thì rà giá, phạm vi và phản hồi trước khi đầu tư thêm. Thiếu tích hợp thật (thước đo 1–2) thì gói chưa được coi là nền tảng chạy được, cần nối tiếp trước khi mở đơn mới. Thiếu bằng chứng kỹ thuật thì xử lý và kiểm lại phần thiếu. Khi dự toán vượt trần, dừng chi mới để Founder quyết định phạm vi. Doanh thu mục tiêu đo sức mua, còn điểm hòa vốn phụ thuộc chi phí thực tế.

## Hướng phát triển sau pilot

Sau khi đối chiếu sáu thước đo, Founder chọn hướng mở rộng theo [hướng phát triển kinh doanh](GROWTH_DIRECTION.md): bảng giá quốc tế USD/USDT cho DF và tích hợp, gói retainer giám sát và các kênh tên tuổi (dự thi CRE, case study) đi sau tích hợp thật. Thưởng, grant hoặc hoa hồng Chainlink vẫn đặt bằng 0 trong dự toán. Thu USDT/LINK chỉ mở khi đã có kết luận kế toán nêu ở mục điều kiện pháp lý.

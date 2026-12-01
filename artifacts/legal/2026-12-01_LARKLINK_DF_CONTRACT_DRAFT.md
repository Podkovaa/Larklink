# Mẫu hợp đồng dịch vụ nghiệm thu Data Feed (DF)

**Mẫu v0.1 · 01/12/2026 · Founder đã duyệt nội dung mẫu**

Điền các trường trong ngoặc vuông theo đơn. Rà soát phần chủ thể, hóa đơn và thuế với kế toán, phần luật áp dụng và giới hạn trách nhiệm với tư vấn pháp lý khi cần.

**Số hợp đồng** · [Mã]

**Ngày hiệu lực** · [Ngày hoặc điều kiện có hiệu lực]

| Thông tin | Bên A · Khách hàng | Bên B · Đơn vị cung cấp dịch vụ Larklink |
|---|---|---|
| Tên pháp lý và mã đăng ký/mã số thuế | [Điền theo hồ sơ] | [Điền theo hồ sơ] |
| Địa chỉ | [Địa chỉ] | [Địa chỉ] |
| Đại diện và căn cứ thẩm quyền ký | [Tên, chức vụ, căn cứ] | [Tên, chức vụ, căn cứ] |
| Đầu mối nhận thông báo | [Vai trò, email] | [Vai trò, email] |

## Điều 1. Phạm vi dịch vụ

Bên B cùng kỹ sư Bên A thực hiện một buổi nghiệm thu Chainlink ETH/USD trên Ethereum Mainnet cho một luồng staging. Hai bên thống nhất phiên bản ứng dụng, chính sách feed, cửa sổ kết nối và hành vi mong đợi trong Phụ lục 1. Bốn ca gồm giá hợp lệ, quá hạn, lỗi RPC và sai cấu hình.

Bên B bàn giao hướng dẫn gọi API, quyền dùng endpoint HTTPS trong thời hạn đã chốt, và báo cáo có **ma trận AC-23 làm phụ lục**. Báo cáo ghi kết quả quan sát, bằng chứng tương ứng và việc cần xử lý. Mọi mở rộng về feed, luồng, môi trường, thời gian hỗ trợ hoặc số buổi cần hai bên xác nhận bằng văn bản cùng tác động đến phí và lịch.

## Điều 2. Phối hợp, lịch và hỗ trợ

Bên A bố trí kỹ sư, cấp quyền staging và quyền sử dụng dữ liệu cần thiết, chốt ngưỡng độ mới và xác nhận cách tạo lỗi trong phiên thử đã cô lập. Bên B cấu hình hồ sơ, cung cấp hướng dẫn và cấp khóa theo hồ sơ qua kênh bảo mật đã thống nhất. Hai bên xác nhận hồ sơ **Sẵn sàng** sau khi kiểm đủ đầu vào, quyền và phương án kết nối.

Lịch chạy, ngày giao báo cáo và thời hạn truy cập ghi tại Phụ lục 1. Nếu thiếu đầu vào hoặc phụ thuộc bên thứ ba làm gián đoạn, đầu mối ghi nguyên nhân, thông báo và xác nhận lại lịch. Bên B phản hồi yêu cầu hỗ trợ trong **3 ngày làm việc** qua [kênh], theo [lịch và múi giờ]. Mốc khắc phục hoặc kiểm lại do hai bên xác nhận theo từng trường hợp.

## Điều 3. Nghiệm thu và bàn giao

Phụ lục 1 xác định kỳ vọng cho từng ca. Khi chạy, Bên B ghi kết luận API riêng với hành vi thực tế của ứng dụng. Ma trận AC-23 ghi phiên bản app, mã lần chạy, mã bằng chứng, log hoặc ảnh đã lọc, kết quả và người xác nhận. Hai bên kiểm thêm việc gửi lặp trả cùng mã và phép kiểm mới trên cùng kết nối tạo mã riêng.

Trong [số ngày làm việc] kể từ khi nhận báo cáo, Bên A xác nhận hoặc gửi ý kiến theo từng ca. Ca thiếu điều kiện hoặc bằng chứng ghi **Chưa kiểm** kèm nguyên nhân, người phụ trách và lịch dự kiến. Hai bên ghi rõ phần được chấp nhận và phần phải kiểm lại. Khi sửa, Bên B lập phiên bản mới dẫn về bản đã bàn giao và ghi lý do. Việc nghiệm thu được ghi nhận bằng [biên bản hoặc hình thức xác nhận bằng văn bản].

## Điều 4. Phí, hóa đơn và thanh toán

Phí dịch vụ trước thuế là **[số tiền] VND**, thuế áp dụng **[loại thuế và số tiền theo xác nhận kế toán]**, tổng thanh toán **[số tiền] VND**. Bên A thanh toán bằng **chuyển khoản VND** vào tài khoản đứng tên [chủ thể nhận tiền đã xác nhận], theo [mốc và hạn thanh toán], với nội dung [mã đơn]. Hai bên xác nhận cách chịu phí ngân hàng tại Phụ lục 1.

Bên B lập hóa đơn và chứng từ theo mốc áp dụng cho đơn. Các khoản thay đổi hoặc hoàn trả được hai bên xác nhận bằng văn bản và xử lý cùng chứng từ liên quan. Bên B đối soát khoản thu với mã đơn và chứng từ ngân hàng.

## Điều 5. Bảo mật, quyền truy cập và lưu giữ

Hai bên chỉ dùng dữ liệu và quyền truy cập được cấp cho phạm vi tại Điều 1. Bên A giữ khóa API trong kho secret của backend và thông báo ngay cho Bên B nếu nghi ngờ lộ khóa. Bên B giới hạn khóa theo hồ sơ, ghi hạn UTC, cấp lại hoặc thu hồi theo Phụ lục 1. Hai bên lọc thông tin xác thực và dữ liệu ngoài phạm vi khỏi log hoặc ảnh chia sẻ.

Hai bên giữ bí mật thông tin kỹ thuật, thương mại và hồ sơ chưa công khai. Chỉ người có nhiệm vụ và thẩm quyền mới được truy cập. Khi phải cung cấp theo quy định áp dụng, bên cung cấp giới hạn thông tin ở phạm vi được yêu cầu và thông báo cho bên kia khi được phép.

Bên B giữ hồ sơ kỹ thuật và bản xuất **90 ngày từ ngày Đóng, Hủy hoặc Từ chối hồ sơ**. Bản sao lưu chứa hồ sơ đã xóa hết chu kỳ trong **30 ngày tiếp theo**. Khi khôi phục, Bên B áp lại danh sách xóa. Hợp đồng, hóa đơn và chứng từ thanh toán theo thời hạn riêng của từng loại hồ sơ và nghĩa vụ áp dụng. Hai bên ghi đầu mối nhận yêu cầu xóa và xử lý bản đã bàn giao trong Phụ lục 1.

## Điều 6. Phạm vi kết luận và trách nhiệm

Larklink ghi nhận hành vi của [phiên bản ứng dụng] với [feed, mạng] trong [môi trường và khoảng UTC]. Kết luận áp dụng cho các ca có bằng chứng đính kèm. Các ca thiếu bằng chứng ghi **Chưa kiểm**. Bên A quyết định phát hành và chịu trách nhiệm về cách dùng dữ liệu trong vận hành. Hai bên dùng báo cáo và endpoint theo mục đích, phạm vi và thời hạn đã thỏa thuận.

Hai bên chốt trách nhiệm khắc phục, căn cứ bồi thường, mức giới hạn [số tiền hoặc cách tính] và các ngoại lệ phù hợp với luật áp dụng tại Điều 8.

## Điều 7. Tạm dừng, hủy và kết thúc

Bên yêu cầu dừng hoặc hủy thông báo bằng văn bản qua đầu mối hợp đồng. Hai bên ghi phần việc đã thực hiện, phần có thể bàn giao, phí phải trả hoặc hoàn lại, mốc xử lý và ảnh hưởng đến hóa đơn. Khi đóng hoặc hủy, Bên B chốt trạng thái hồ sơ, thu hồi quyền theo lịch đã thỏa thuận và áp thời hạn lưu giữ tại Điều 5. Nghĩa vụ bảo mật, thanh toán còn lại và lưu chứng từ tiếp tục theo các điều khoản tương ứng.

## Điều 8. Hiệu lực và giải quyết tranh chấp

Hợp đồng có hiệu lực theo mốc ghi ở đầu. Hai bên xác nhận mọi sửa đổi về phạm vi, lịch, phí và dữ liệu bằng văn bản do người có thẩm quyền chấp thuận. Luật áp dụng là [luật]. Hai bên trao đổi qua đầu mối hợp đồng trong [thời hạn] trước khi đưa tranh chấp tới [cơ quan hoặc cơ chế giải quyết đã thống nhất].

| Bên A | Bên B |
|---|---|
| [Tên, chức vụ, chữ ký, ngày] | [Tên, chức vụ, chữ ký, ngày] |

## Phụ lục 1. Phiếu phạm vi và kết nối staging

| Hạng mục | Thông tin hai bên xác nhận |
|---|---|
| Mã đơn, mã hồ sơ và mô tả luồng | [Mã, môi trường, phiên bản backend và bước nghiệp vụ dùng giá] |
| Chính sách ETH/USD | [Chain ID, proxy, decimals, mã và phiên bản chính sách, nguồn metadata, heartbeat, grace, giới hạn nghiệp vụ, ngưỡng độ mới và người duyệt] |
| Kết nối và khóa | [Tham chiếu phiếu HTTPS riêng, ngày mở/đóng UTC, hạn khóa, người cấp/thu hồi, thời gian chờ và kênh secret] |
| Lịch, đầu mối và báo cáo | [Ngày Sẵn sàng, lịch thử, hạn giao, thời hạn phản hồi, người vận hành, người nhận và kênh hỗ trợ] |
| Phạm vi dữ liệu | [Quyền sử dụng và lưu bằng chứng, kho được phép, người truy cập, đầu mối lưu/xóa và cách xử lý bản đã tải] |
| Bốn ca và cách xác nhận | [Phiên bản ma trận AC-23, kỳ vọng của ứng dụng, cách tạo lỗi, người xác nhận và cách xử lý ca chưa kiểm] |
| Điều kiện thương mại theo đơn | [Phí ngân hàng, mốc thanh toán, cách xử lý đổi lịch/hủy và phần việc kiểm lại nếu có] |

## Phụ lục 2. Ma trận AC-23 kèm báo cáo bàn giao

Hai bên dùng [mẫu AC-23](../../products/larklink/m3/AC-23_MATRIX.md) để ghi kỳ vọng trước buổi chạy. Bản đã điền và xác nhận mang số phiên bản [điền] là phụ lục của báo cáo bàn giao, liên kết với mã hợp đồng, mã hồ sơ và phiên bản báo cáo. Cấu hình kết nối được tham chiếu theo [phiếu staging](../../products/larklink/m3/STAGING_HANDOFF.md).

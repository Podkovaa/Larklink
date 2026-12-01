# Các việc kế toán cần xác nhận cho đơn dịch vụ DF đầu tiên

**Phiên bản v0.1 · 01/12/2026 · Founder đã duyệt nội dung câu hỏi**

Larklink dự kiến cung cấp dịch vụ nghiệm thu một Chainlink Data Feed trên staging, bàn giao endpoint, báo cáo và ma trận AC-23. Theo quyết định về giá dịch vụ DF, giá tham chiếu khoảng **115 USDT**, báo giá theo đơn ghi số VND và thanh toán bằng **chuyển khoản VND**. Cần xác nhận cách xử lý theo thị trường của khách đầu tiên, trong nước hoặc nước ngoài.

## Hồ sơ Founder cung cấp qua kênh hạn chế quyền

- Thông tin đăng ký, mã số thuế, địa chỉ, người ký hoặc giấy ủy quyền và tài khoản dự kiến nhận tiền.
- Loại khách dự kiến, nơi đăng ký, thông tin hóa đơn, nơi sử dụng dịch vụ và cách thanh toán qua ngân hàng. Dùng thông tin đủ để đánh giá đơn và lưu ở kho được phép.
- Bản chào, mẫu hợp đồng và mô tả giao hàng gồm endpoint, báo cáo và ma trận AC-23. Nêu mốc dự kiến ký, giao, xác nhận nghiệm thu và thu tiền. [Bản chào](../product/2026-12-01_LARKLINK_DF_OFFER_DRAFT.md) · [Mẫu hợp đồng](2026-12-01_LARKLINK_DF_CONTRACT_DRAFT.md)

## Các xác nhận cần có bằng văn bản

| Hạng mục | Câu hỏi cần trả lời | Kết quả cần nhận |
|---|---|---|
| Chủ thể ký, xuất hóa đơn và nhận tiền | Chủ thể nào được dùng cho đơn này? Cần bổ sung đăng ký, thông tin ngành nghề, ủy quyền hoặc thiết lập hóa đơn trước mốc nào? Tên trên hợp đồng, hóa đơn và tài khoản nhận tiền cần khớp ra sao? | Tên pháp lý, mã số thuế, người ký, tài khoản được dùng và việc cần hoàn tất trước ký hoặc trước thu. |
| Phân loại dịch vụ và thuế | Với gói nghiệm thu staging và bàn giao endpoint, phân loại dịch vụ và nghĩa vụ thuế nào áp dụng cho chủ thể và khách đã chọn? Với khách nước ngoài, điều kiện và bằng chứng về nơi sử dụng dịch vụ, thanh toán hoặc nghĩa vụ khấu trừ là gì? | Cách ghi tên dịch vụ, căn cứ, thuế suất hoặc cách tính, số tiền trước thuế và tổng thanh toán theo từng trường hợp đã xác nhận. |
| Giá tham chiếu và quy đổi | Được trình bày mức tham chiếu 115 USDT ở kênh chào nào? Dùng nguồn quy đổi nào, chốt ở thời điểm nào khi phát hành chứng từ, và làm tròn ra sao? Khi báo giá, hợp đồng hoặc hóa đơn dùng VND, xử lý thế nào nếu tỷ giá thay đổi trước khi chốt? | Câu giá được phép dùng, cách chốt số VND, thời hạn báo giá, nguồn và mốc quy đổi để lưu lại. |
| Hóa đơn và chứng từ nghiệm thu | Mốc lập hóa đơn tương ứng với ký, nhận tiền trước, hoàn thành hoặc giao theo từng phần là gì? Báo cáo và phụ lục AC-23 cần thêm trường hay xác nhận nào? Khi thay đổi giá, hủy, hoàn tiền hoặc sai hóa đơn thì dùng chứng từ gì? | Mốc lập hóa đơn, thông tin bắt buộc của hai bên, mẫu hoặc danh mục chứng từ, cách điều chỉnh và trách nhiệm thực hiện. |
| Chuyển khoản và đối soát | Với khách đã chọn, họ có thể chuyển VND vào tài khoản dự kiến bằng cách nào? Ai chịu phí ngân hàng? Theo dõi tiền thiếu, thừa, trả từng phần hoặc hoàn tiền thế nào? Xác định khoản thực nhận theo chứng từ nào? | Hướng dẫn chuyển khoản, mẫu nội dung thanh toán, thời điểm ghi nhận, cách đối chiếu sao kê và xử lý chênh lệch. |
| Thời hạn lưu và quyền truy cập | Hợp đồng, hóa đơn, chứng từ ngân hàng và bản nghiệm thu dùng cho kế toán cần giữ bao lâu? Phần nào của ma trận hoặc báo cáo phải lưu cùng chứng từ? | Lịch lưu riêng cho hồ sơ tài chính, người được xem hoặc chỉnh sửa và tài liệu tối thiểu phải giữ khi hồ sơ kỹ thuật hết hạn CORE-05. |

Tham chiếu để kế toán chọn quy định áp dụng theo chủ thể và ngày giao dịch. [Nghị định 254/2026/NĐ-CP về hóa đơn điện tử và chứng từ điện tử](https://xaydungchinhsach.chinhphu.vn/toan-van-nghi-dinh-so-254-2026-nd-cp-ve-hoa-don-dien-tu-chung-tu-dien-tu-119260713164251972.htm) · [Văn bản hợp nhất 67/2026/VBHN-NĐ-BTC về thuế GTGT](https://vanban.chinhphu.vn/?classid=0&docid=220406&pageid=27160)

## Sổ thực thu riêng và hồ sơ bàn giao

Theo quyết định của Founder, **ma trận AC-23 là phụ lục của báo cáo** và **sổ thực thu được lưu riêng, có phân quyền**. Dùng mã đơn để nối hồ sơ kỹ thuật với báo cáo và khoản thu. Sổ ghi một nghĩa vụ phí cho mỗi đơn DF và tham chiếu các lần chạy liên quan. Người đối soát xác nhận số thực nhận từ chứng từ ngân hàng.

| Trường sổ cần xác nhận | Nội dung |
|---|---|
| Tham chiếu | Mã đơn, mã hồ sơ, mã lần chạy hoặc tham chiếu báo cáo, mã hóa đơn và tham chiếu chứng từ ngân hàng |
| Giá và nghĩa vụ phí | Giá tham chiếu, nguồn và thời điểm quy đổi nếu áp dụng, số VND trước thuế, thuế, tổng phải thu |
| Thực thu | Số VND thực nhận, ngày ngân hàng ghi có, phí và chênh lệch nếu có, trạng thái đối soát |
| Quyền và lịch lưu | Người ghi, người đối soát, người có quyền xem, nơi lưu và hạn lưu theo loại chứng từ |

Đầu ra cho Founder gồm **kết luận áp dụng cho đơn**, các điều khoản cần sửa trong hợp đồng và việc phải hoàn tất trước ký, trước thu hoặc trước lập hóa đơn. Ghi ngày xác nhận, người xác nhận và tham chiếu kết luận. Lưu kết luận, chứng từ và thông tin tài khoản ở kho hạn chế quyền.

Mọi đề nghị thanh toán bằng USDT/LINK thuộc nhánh xác nhận riêng R-02. Điều kiện thu của hợp đồng dịch vụ DF này là chuyển khoản VND. [Bộ câu hỏi R-02](../../products/research/R-02_KETOAN_HOIDAP.md) · [Kế hoạch triển khai DF](../../products/DEPLOYMENT_PLAN.md)

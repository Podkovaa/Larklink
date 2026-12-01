# Larklink Feed Policy Check · Kế hoạch xây dựng

**Dự thảo 0.2 · 30/11/2026 · QĐ-11, QĐ-05, GR-08 · Chờ Founder duyệt trước M0**

## 1. Phạm vi và đầu ra

Larklink Feed Policy Check kiểm một feed theo phiên bản chính sách khách đã duyệt. Gói DF pilot gồm một feed ETH/USD trên Ethereum Mainnet, một luồng staging, bốn ca cùng kỹ sư khách, báo cáo có bằng chứng và endpoint mà hệ thống khách gọi lại được. Một lõi phục vụ API pilot L1 và hai chế độ CLI L2 sau pilot. Hợp đồng API, quy tắc PLT-04 và idempotency PLT-02 nằm trong [đặc tả triển khai](INT-01_PLT-04_SPEC.md).

| Mặt sản phẩm | Đầu ra | Khi xây |
|---|---|---|
| API kiểm chính sách feed | Tạo và đọc kết quả có mã hồ sơ, phiên bản chính sách, mã lần chạy và mã bằng chứng | M0–M3, L1 |
| CLI health check, O01 | Kiểm danh sách feed và xuất kết quả từng feed | M4, L2 |
| CLI integration check, O02 | Kiểm đầu vào tích hợp được cung cấp, như ngưỡng độ mới, decimals, giới hạn giá và uptime sequencer khi áp dụng. Phạm vi đầu vào sẽ được đặc tả ở M4 | M4, L2 |

## 2. Timeline phát triển

Ước tính cho **một kỹ sư chính** với người vận hành tham gia rà soát và diễn tập. Ngày trong bảng là ngày làm việc tính từ **ngày 1 sau khi Founder duyệt đặc tả, phạm vi và nguồn mã/môi trường dự kiến**. Ước tính chưa gồm thời gian chờ duyệt, cấp môi trường hoặc lịch khách. Mỗi mốc chuyển khi có bằng chứng đạt.

| Mốc | Ngày công dự kiến | Phát triển tính năng | Bằng chứng chuyển mốc |
|---|---|---|---|
| Trước M0 | Trước ngày 1 | Founder duyệt INT-01, PLT-04, PLT-02, phạm vi và nguồn mã/môi trường. Chốt baseline SHA-256, kho kỹ thuật dự kiến và người phụ trách | Quyết định duyệt và tham chiếu nguồn có thể phục hồi |
| M0 · Runtime và cấu hình | Ngày 1–2 | Tái dựng PLT-01 từ baseline. Tạo registry DF-01, adapter RPC và fixture. Kiểm chain/proxy, đọc decimals/round tại cùng block | Log fixture, bản kê nguồn và một bằng chứng chọn block |
| M0 · Chính sách và bằng chứng | Ngày 3–5 | Viết PLT-04, quy tắc thời gian và phân loại lỗi. Lưu quan sát gốc hoặc lỗi đã lọc cùng block, snapshot chính sách, phiên bản build. Chạy AC-18 | T1–T6 đạt, có bản ghi đọc thật trên môi trường định giao và thông tin bản dựng |
| M1 · Run store và API | Ngày 6–8 | Lưu vòng đời hồ sơ/lần chạy, giao dịch idempotency và công việc chờ. Xây POST/GET, cấp quyền theo khách, trả kết quả có cấu trúc | Tạo rồi lấy kết quả qua API local. Cùng thao tác nhận cùng mã, phép kiểm mới có mã riêng |
| M1 · Ca lỗi và khôi phục | Ngày 9–10 | Kiểm đồng thời, thử lại, gián đoạn lưu/chạy, tra ngoài quyền và ba lỗi qua API | T7–T8 đạt. Quá hạn, lỗi RPC và sai cấu hình được quan sát qua API local |
| M2 · Báo cáo và màn hình vận hành | Ngày 11–13 | Sinh JSON/PDF từ mã hồ sơ, hiển thị lần chạy và ngoại lệ, duyệt và lưu phiên bản bàn giao | Người rà soát tái lập báo cáo từ dữ liệu gốc và chạy AC-22. Ứng dụng thiếu bằng chứng ghi Chưa kiểm |
| M2 · Đối soát và dữ liệu | Ngày 14–15 | Xây sổ INT-03, diễn tập ghi một nghĩa vụ phí theo đơn, thử quy trình lưu/xóa/khôi phục CORE-05. Diễn tập bàn giao bốn ca | Mã đơn → hồ sơ → lần chạy → tham chiếu chứng từ mẫu. Có kiểm quyền và lưu/xóa. Dữ liệu diễn tập được ghi là mẫu |
| M3 · Chuẩn bị bàn giao | Ngày 16–17 | Hoàn thiện hướng dẫn gọi API, cấu hình kết nối staging, cấp/thu hồi khóa và ma trận bốn ca | Có cấu hình môi trường được duyệt và điều kiện kết nối, người vận hành, thời hạn endpoint/khóa để chốt với khách |
| M3 · Ký đơn, kết nối và nghiệm thu | Sau lệnh mở nhận đơn, theo lịch khách | Ký đơn, xác nhận chính sách thật, nối staging và chạy bốn ca. Dự trù 2 ngày công kỹ thuật khi khách cấp đủ đầu vào | Đơn đã ký, bằng chứng AC-23, phép kiểm mới qua cùng kết nối, báo cáo bàn giao và chứng từ thực thu khi có |
| M4 · CLI L2 | Sau pilot, ước tính 5–7 ngày công khi duyệt | 1–2 ngày tách adapter/cấu hình, 2–3 ngày xây O01/O02, 2 ngày kiểm thử, hướng dẫn và chuẩn bị phát hành | Lõi ổn định sau một đơn thật, rà tách dữ liệu khách, rà bảo mật, Founder duyệt mở nguồn |

**Mốc thương mại QĐ-05.** Ngày 0 là ngày Founder phát lệnh mở nhận đơn sau các điều kiện hiện hành trong [kế hoạch triển khai](../../products/DEPLOYMENT_PLAN.md). Ghi ngày mở thực tế và tham chiếu lệnh ở đó. Cửa sổ 30 ngày áp cho hoàn tất lõi và ký đơn đầu tiên. Phần lõi đạt trước Ngày 0 được ghi nhận bằng bằng chứng M0–M2. M3 nối staging và nghiệm thu theo lịch khách. Đơn ký trong kỳ vẫn thuộc pilot nếu nối sau kỳ. Sổ thực thu cập nhật khi có chứng từ chuyển khoản VND.

## 3. Bóc tách tính năng

| Mã | Tính năng | Mốc | Phạm vi |
|---|---|---|---|
| PLT-01 | Runtime đọc feed | M0 · Tái dựng | [Baseline `larklink-local.mjs`](../../products/larklink/baseline/larklink-local.mjs), SHA-256 `b75269ed…0550d`. Bổ sung đọc tại cùng block và bản ghi quan sát/lỗi từ M0 |
| DF-01 | Registry và chính sách | M0 · Tái dựng | ETH-USD-ETHEREUM v0.2, chain 1, 8 decimals, một feed, một RPC đã kiểm chứng. Tính ngưỡng theo snapshot được duyệt |
| PLT-04 | Máy kiểm chính sách | M0 · Xây | Quy tắc nguồn, dữ liệu, độ mới và các trạng thái theo CORE-02 |
| PLT-02 | Kho lần chạy và idempotency | M1 · Xây | Một lần chạy cho một thao tác tiếp nhận. Phép kiểm mới và thử lại được phép tạo mã mới trong cùng hồ sơ |
| INT-01 | API tiếp nhận và đọc kết quả | M1 · Xây | POST/GET, khóa theo khách và quyền truy cập theo hồ sơ. Kiểm ba lỗi qua API |
| PLT-03 | Bằng chứng và báo cáo tự sinh | M0 thu, M2 xuất | Lấy dữ liệu gốc khi đọc. Sinh JSON/PDF theo hồ sơ, tái lập và giữ phiên bản |
| PLT-03 | Màn hình vận hành | M2 · Xây | Trang nội bộ hiển thị hồ sơ, lần chạy, ngoại lệ và xuất báo cáo. Đặc tả này đủ để giao việc từ checkout sạch |
| CORE-03 | Duyệt và bàn giao | M2 · Xây | Phạm vi kết luận, bằng chứng, người duyệt/nhận và phiên bản sửa |
| INT-03 | Đối soát phí thủ công | M2 · Xây | Một nghĩa vụ phí trên đơn DF. Giá niêm yết khoảng 115 USDT, số tiền và chứng từ thực thu bằng VND/chuyển khoản |
| CORE-05 | Lưu, xóa và khôi phục | M2 · Xây | Hồ sơ kỹ thuật và bản xuất 90 ngày từ Đóng, Hủy hoặc Từ chối. Bản sao lưu hết chu kỳ trong 30 ngày tiếp theo. Áp lại danh sách xóa khi khôi phục. Hợp đồng, hóa đơn và chứng từ theo lịch riêng |
| INT-02 | Danh mục feed | M0 tối thiểu, M4 mở rộng | Một feed đã đối chiếu trong pilot. M4 mới mở danh sách |
| O04 | Alert engine | Hàng chờ | Pilot chạy khi khách gọi |
| Deviation monitor | So nguồn độc lập | Sau pilot | Cần dự toán và quyết định riêng |
| O03 | Dependency scanner | Hàng chờ | Ngoài gói nghiệm thu DF |
| Hosted API L3 và retainer H2/L4 | Dịch vụ vận hành | Sau pilot | Đủ sáu thước đo và Founder duyệt trước khi mở L3. H2/L4 cần phạm vi, ngân sách và SLA riêng |
| CCIP C01/C03 | Đóng góp cộng đồng | Sau khi hoàn tất lõi | Nhánh đóng góp riêng khỏi M4, tối đa vài buổi theo R-11. Founder xác nhận phạm vi và thời điểm trước khi dành công |
| Stablecoin S01–S04 | Đối soát | Hàng chờ | Chỉ xem xét mở theo R-10-B1. Ghi trạng thái R-02 khi đề xuất và xin Founder chốt điều kiện nghiệp vụ liên quan |

## 4. Ranh giới phạm vi và điều kiện mở rộng

Pilot ưu tiên một feed, một luồng staging, API theo yêu cầu và màn hình vận hành nội bộ. Dashboard đa khách/đa feed, portal, alert server 24/7, CCIP tracker, stablecoin matcher, ghi on-chain, giữ khóa ví, chuyển tài sản và nguồn trả phí cần quyết định riêng. Kho kỹ thuật và hồ sơ khách theo [ranh giới bảo mật](../../governance/SECURITY_BOUNDARY.md). Pilot thu VND qua chuyển khoản theo QĐ-06. Điều khoản thu USDT/LINK thuộc R-02.

CLI L2, hosted L3, H2/L4, CCIP và Stablecoin có điều kiện riêng trong bảng trên. Lộ trình chi tiết M4 là ước tính để duyệt khi đủ điều kiện. Ý mới ghi vào R-10/R-11 để Founder quyết định. Mỗi mốc theo dõi chi phí trong trần 10 triệu đồng, gồm chi phí kết nối nếu phát sinh.

## 5. Tập kiểm thử và bằng chứng

Fixture `ETH-USD-TEST-7200` dùng `observedAt = 2026-11-27T03:30:00Z`, `answer = 234567890123`, `decimals = 8` và ngưỡng 7.200 giây. Ca khách thật dùng ngưỡng của snapshot chính sách đã duyệt.

| Ca | Đầu vào hoặc thao tác | Kết quả bắt buộc |
|---|---|---|
| T1 · Hợp lệ | Tuổi 3.600 và đúng 7.200 giây. Thử proxy đúng viết thường. Dùng cùng quan sát tuổi 601 giây cho hai chính sách 600 và 900 giây | 3.600 và 7.200 đạt, giá 2.345,67890123 USD/ETH. Tuổi 601 quá hạn với ngưỡng 600 và đạt với 900. Thiếu chính sách chặn Sẵn sàng |
| T2 · Quá hạn | Tuổi 7.201 giây | Kết thúc · Quá hạn. Giữ kết quả với nhãn rõ |
| T3 · Sai cấu hình | Thử riêng sai chain, sai proxy hợp lệ về cú pháp, sai decimals | Kết thúc · Cấu hình không phù hợp. Ghi trường sai |
| T4 · Lỗi nguồn | RPC timeout hoặc trả lỗi | Lỗi hệ thống · Không đọc được. Bằng chứng lỗi đã lọc, không có giá thay thế |
| T5 · Dữ liệu lỗi | Thử riêng giá bằng 0, giá âm, timestamp bằng 0, timestamp tương lai và trường bắt buộc thiếu trong phản hồi feed | Kết thúc · Dữ liệu không hợp lệ. Không xuất giá như quan sát hợp lệ |
| T6 · Thiếu đầu vào và dừng sớm | Thử riêng proxy thiếu trong cấu hình, runtime không có `observedAt`, và tiến trình dừng trước lúc chốt | Thiếu proxy chặn Sẵn sàng. Thiếu đồng hồ hoặc gián đoạn ghi Lỗi hệ thống · kết luận trống, có lý do và dấu vết khôi phục |
| T7 · Gửi lặp | Cùng khách, khóa và nội dung, tuần tự và đồng thời. Sau đó giữ khóa và đổi nội dung | Cùng mã lần chạy khi gửi lặp. Nội dung khác nhận lỗi xung đột. Không có lần chạy thừa |
| T8 · Kiểm mới, retry và quyền | Khóa mới khi lần trước còn chạy, khóa mới sau khi hồ sơ Sẵn sàng, thử lại ca lỗi đã được duyệt, GET bằng khóa ngoài quyền | Chặn lần chạy đồng thời. Phép kiểm mới có mã riêng. Retry có mã mới và liên kết cũ. Không trả dữ liệu ngoài quyền |

M0 chạy T1–T6 và AC-18. M1 chạy T7–T8 và T2/T4/T3 qua API. M2 thử tái lập AC-22 từ dữ liệu gốc đã lưu và đối soát một nghĩa vụ phí theo đơn. M3 chạy AC-23 và lưu hành vi quan sát của ứng dụng ở từng ca. Tệp bằng chứng theo [ARTIFACT_LINEAGE](../../governance/ARTIFACT_LINEAGE.md). Feed quá hạn hoặc RPC lỗi cần kết luận đúng và có dấu vết, kể cả khi không có giá hoặc block để lưu.

## 6. Sáu thước đo và thời điểm ghi nhận

| Thước đo | Bằng chứng |
|---|---|
| 1 · Khách dùng trong luồng | M3: log hoặc ảnh đã lọc của app staging sử dụng kết quả, kèm phiên bản app và mã lần chạy |
| 2 · Tái sử dụng | M1 chứng minh idempotency. M3 chứng minh kết nối cũ thực hiện được phép kiểm mới có mã riêng và gửi lặp cùng thao tác trả đúng mã |
| 3 · Khách trả tiền | M2 diễn tập sổ. Đạt khi có đơn và chứng từ thực thu VND của khách theo ngưỡng kế hoạch, đối soát qua INT-03 |
| 4 · Tái lập | M2: người rà soát dùng mã hồ sơ, build, dữ liệu, block, thời điểm và chính sách để tái lập báo cáo |
| 5 · Ba ca lỗi | M1 kiểm hợp đồng API local. Đạt khi có bằng chứng đủ ba lỗi qua API trên staging hoặc môi trường đã duyệt, gồm phiên bản app và hành vi quan sát |
| 6 · Vốn | Theo dõi chi phí từng mốc trong sổ chi, đối chiếu trần 10 triệu đồng |

[Kế hoạch triển khai](../../products/DEPLOYMENT_PLAN.md) · [Đặc tả INT-01, PLT-04, PLT-02](INT-01_PLT-04_SPEC.md) · [CORE-01, CORE-02, DF-01](CORE-01_CORE-02_DF-01_SPEC.md) · [Phân rã chức năng](FUNCTIONAL_DECOMPOSITION.md) · [QĐ-11](../../products/GROWTH_DIRECTION.md) · [R-10](../../products/research/R-10_NGACH_SAN_PHAM.md) · [R-11](../../products/research/R-11_KIEM_CHUNG_TRUONG_SAN_PHAM.md)

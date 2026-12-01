# Đặc tả tiếp nhận và nghiệm thu feed pilot Larklink

**Phiên bản 0.2 · CORE-01 · CORE-02 · DF-01 · Chờ Founder duyệt phạm vi pilot**

Larklink cần tiếp nhận một yêu cầu nghiệm thu, ghi nhận phạm vi đã thống nhất và truy lại được từ yêu cầu tới từng lần đọc và bản bàn giao. Ca đầu tiên dùng **Chainlink ETH/USD trên Ethereum Mainnet**. Người vận hành Larklink nhập hồ sơ và rà soát đầu ra. Kỹ sư dùng phần tiêu chí nghiệm thu để viết đặc tả đọc feed và báo cáo ở bước kế tiếp.

Gói DF trả phí là **nghiệm thu cùng kỹ sư khách (guided acceptance)** trên một feed và một luồng ứng dụng. Khách cấp môi trường thử, phiên bản ứng dụng và kỹ sư phối hợp. Larklink thiết kế ma trận, quan sát hành vi thực tế, đối chiếu với hành vi khách mong đợi và bàn giao bằng chứng từng ca. Bài **Chỉ kiểm feed** dưới đây dùng để thử nội bộ. Thiếu môi trường khách thì ghi **Chưa kiểm**, yêu cầu bổ sung và giữ mở phần nghiệm thu ứng dụng.

## CORE 01 Tiếp nhận yêu cầu

### Vai trò

| Vai trò | Trách nhiệm |
|---|---|
| Người yêu cầu phía khách | Nêu mục đích dùng feed, phạm vi cần kiểm, thời điểm mong muốn và xác nhận các thông tin nghiệp vụ |
| Người vận hành Larklink | Lập hồ sơ, kiểm tra thông tin, yêu cầu bổ sung, chốt phạm vi, giao người xử lý và xác nhận bản bàn giao |
| Người thực hiện | Đọc feed trong phạm vi đã chốt, lưu bằng chứng, ghi nhận lỗi và đưa kết quả vào rà soát |
| Founder | Duyệt phạm vi pilot và các trường hợp mở rộng hoặc phát sinh chi phí. Trong pilot, Founder có thể kiêm người vận hành hoặc người thực hiện |

### Dữ liệu và quy tắc tiếp nhận

| Trường | Khi tạo hồ sơ Mới | Điều kiện trước khi Sẵn sàng |
|---|---|---|
| Khách hàng hoặc mã khách | Bắt buộc | Xác định được bên yêu cầu và bên nhận kết quả. Dữ liệu trong repo dùng mã mẫu hoặc đã ẩn danh |
| Tên hoặc vai trò người liên hệ và kênh phản hồi | Bắt buộc | Có nơi gửi câu hỏi và xác nhận phạm vi. Thông tin liên hệ thật lưu ở nơi được phép truy cập |
| Dịch vụ và yêu cầu ngắn | Bắt buộc | Chọn **Nghiệm thu Data Feeds** và ghi câu hỏi cần trả lời |
| Mục đích sử dụng và người đọc báo cáo | Có thể bổ sung sau | Ghi quyết định mà báo cáo hỗ trợ và ai sẽ dùng kết quả |
| Phạm vi kiểm | Có thể bổ sung sau | Ghi bài thử nội bộ hoặc gói DF cùng khách. Với gói trả phí cần tên luồng, phiên bản ứng dụng, môi trường thử, người phối hợp và hành vi mong đợi khi feed lỗi |
| Feed, mạng, cặp và ngưỡng độ mới | Có thể chọn cấu hình mẫu | Xác nhận phiên bản cấu hình DF-01. Với ca ETH/USD mẫu, ghi rõ khách hoặc người phụ trách pilot đã chấp thuận ngưỡng |
| Đầu ra và người nhận | Có thể bổ sung sau | Chốt báo cáo cần giao và bên được quyền nhận |
| Ngày mong muốn | Tùy chọn | Ghi ngày và múi giờ nếu khách yêu cầu hạn giao. Giữ riêng với ngày Larklink đã cam kết |
| Tài liệu và quyền sử dụng | Khi có tài liệu | Ghi tham chiếu nguồn, phạm vi được dùng và nơi lưu có quyền truy cập. Dùng feed công khai cho ca mẫu |

Chuỗi toàn khoảng trắng được xem là thiếu. Hệ thống giao một mã hồ sơ ổn định sau khi tạo thành công. Nếu thông tin tối thiểu còn thiếu, giữ dữ liệu nhập trong biểu mẫu để sửa và hiển thị trường cần bổ sung. Nếu hồ sơ đã tạo mà thiếu dữ liệu để chạy, đưa vào **Cần bổ sung** kèm câu hỏi cụ thể.

Đề xuất để Founder duyệt trước khi báo khách: giao báo cáo trong **3 ngày làm việc** kể từ khi hai bên xác nhận Sẵn sàng. Người vận hành ghi ngày giao theo lịch và múi giờ đã thỏa thuận. Khi chờ đầu vào của khách, ghi thời điểm dừng, báo khách và xác nhận lại ngày giao lúc nhận đủ. Chính sách lưu/xóa theo CORE-05 trong [phân rã chức năng](FUNCTIONAL_DECOMPOSITION.md).

### Mẫu tiếp nhận có thể sao chép

```text
Khách hàng hoặc mã khách
Người liên hệ hoặc vai trò
Kênh phản hồi
Dịch vụ
Yêu cầu ngắn
Mục đích sử dụng và người đọc báo cáo
Phạm vi kiểm và phần nằm ngoài phạm vi thỏa thuận
Mạng, cặp dữ liệu và địa chỉ feed
Nguồn heartbeat, ngày kiểm, heartbeat (giây), deviation, giới hạn nghiệp vụ, maxAgeSec và người duyệt
Môi trường và phiên bản ứng dụng, kỹ sư khách, hành vi mong đợi từng ca
Đầu ra và người nhận
Ngày mong muốn, ngày cam kết, lịch làm việc và múi giờ
Thỏa thuận lưu/xóa dữ liệu và nơi nhận yêu cầu xóa
Tham chiếu tài liệu và quyền truy cập nếu có
Người vận hành, người thực hiện và người rà soát
Tham chiếu xác nhận phạm vi
```

### Hồ sơ mẫu đã điền

| Trường | Dữ liệu minh họa |
|---|---|
| Khách và liên hệ | PILOT-001, Product Lead, pilot@example.com |
| Dịch vụ và mục đích | Nghiệm thu Data Feeds. Xác nhận một cấu hình ETH/USD trước khi đưa vào bảng giá tham khảo |
| Phạm vi | Chỉ kiểm feed. Kết quả dùng để rà soát kỹ thuật trước launch. Các ca trong ứng dụng khách ghi Chưa kiểm |
| Feed và độ mới | Ethereum Mainnet, ETH/USD, cấu hình DF-01 dưới đây, fixture nội bộ ETH-USD-TEST-7200 |
| Bàn giao | Báo cáo một lần đọc, cấu hình, mốc quan sát và danh sách ca đã kiểm. Người nhận là Product Lead |
| Xác nhận | Bản ghi xác nhận phạm vi của người phụ trách pilot. Người vận hành và người rà soát có thể là cùng một người, với hai vai trò ghi rõ |

## CORE 02 Vòng đời hồ sơ

Hồ sơ mô tả **công việc đang ở bước nào**. Lần chạy mô tả **điều gì đã xảy ra trong một lần xử lý**. Một hồ sơ có thể có nhiều lần chạy và nhiều phiên bản báo cáo. Kết quả từng lần chạy được giữ để người rà soát kiểm tra lại.

### Chuyển trạng thái hồ sơ

| Từ | Đến | Ai chuyển và điều kiện |
|---|---|---|
| Chưa có hồ sơ | **Mới** | Người vận hành tạo với các thông tin tối thiểu của CORE-01 |
| Mới hoặc Sẵn sàng hoặc Chờ rà soát | **Cần bổ sung** | Người vận hành ghi nội dung cần bổ sung, người cần phản hồi và lý do |
| Mới hoặc Cần bổ sung | **Sẵn sàng** | Người vận hành xác nhận đầy đủ dữ liệu, cấu hình, phạm vi và người thực hiện. Lưu phiên bản đầu vào sử dụng cho lần chạy |
| Sẵn sàng | **Đang xử lý** | Người thực hiện khởi chạy với phiên bản cấu hình đã chốt và ghi mã lần chạy |
| Đang xử lý | **Chờ rà soát** | Người thực hiện kết thúc lần chạy và lưu kết quả hoặc bằng chứng lỗi. Lần chạy kết thúc kể cả khi feed quá hạn hoặc RPC lỗi |
| Chờ rà soát | **Sẵn sàng** | Người vận hành quyết định thử lại, ghi lý do. Nếu thay đổi phạm vi hoặc cấu hình, xác nhận lại đầu vào trước khi chạy |
| Chờ rà soát | **Đã bàn giao** | Người vận hành duyệt phiên bản báo cáo, xác nhận phạm vi kết luận và lưu người nhận, thời điểm, kênh hoặc tham chiếu bàn giao |
| Mới, Cần bổ sung, Sẵn sàng, Đang xử lý hoặc Chờ rà soát | **Hủy** | Khách rút yêu cầu, người vận hành ghi người yêu cầu, thời điểm, lý do và xử lý phần việc theo hợp đồng. Nếu đang chạy, chặn khởi chạy mới và chờ lần đang chạy kết thúc hoặc ghi lỗi trước khi chốt Hủy |
| Mới, Cần bổ sung hoặc Sẵn sàng | **Từ chối** | Người vận hành ghi lý do ngoài phạm vi hoặc thiếu điều kiện phục vụ và tham chiếu phản hồi cho khách |
| Đã bàn giao | **Đóng** | Người vận hành ghi xác nhận của khách hoặc căn cứ hết thời hạn phản hồi trong hợp đồng |
| Đã bàn giao | **Chờ rà soát** | Người vận hành mở lại với lý do và tạo bản nháp mới liên kết báo cáo đã gửi. Nếu phải chạy lại, chuyển tiếp qua Sẵn sàng |

Hủy, Từ chối và Đóng là trạng thái cuối. Nhu cầu mới tạo hồ sơ mới liên kết mã cũ. Lưu người chuyển, thời điểm UTC và lý do, giữ lịch sử theo thời hạn lưu. Chỉ cho phép các đường chuyển trong bảng. Nếu điều kiện không đạt, hiển thị lý do và giữ nguyên dữ liệu. Nếu cùng một hồ sơ được thao tác từ hai phiên bản khác nhau, yêu cầu tải lại trạng thái mới trước khi sửa để tránh ghi đè. Với phạm vi pilot, một hồ sơ có tối đa một lần chạy đang xử lý. Thao tác gửi lặp từ cùng lần khởi chạy không tạo bản ghi thứ hai. Phép kiểm mới trong cùng hồ sơ tạo mã lần chạy riêng khi người vận hành xác nhận Sẵn sàng. Quy tắc khóa và thử lại qua API theo [INT-01 và PLT-02](INT-01_PLT-04_SPEC.md#2-plt-02--idempotency-chạy-mới-và-khôi-phục).

### Kết quả lần chạy và bằng chứng

| Nhóm | Dữ liệu cần giữ |
|---|---|
| Hồ sơ | Mã hồ sơ, khách hoặc mã khách, dịch vụ, trạng thái, phiên bản đầu vào, người phụ trách |
| Lần chạy | Mã lần chạy, mã hồ sơ, cấu hình dùng, người chạy, bắt đầu và kết thúc, trạng thái thực thi, kết luận quan sát (có thể trống) và lý do. Khi chạy lại có tham chiếu tới lần trước |
| Báo cáo | Mã hồ sơ, phiên bản báo cáo, các lần chạy và bằng chứng được dùng, phạm vi, kết luận và phần chưa kiểm |
| Rà soát và bàn giao | Người thực hiện, người duyệt, người nhận, mốc UTC, kênh bàn giao và lý do chỉnh sửa nếu có |

CORE-02 lưu hai trường riêng. `runStatus` mô tả thực thi, `observationResult` mô tả kết luận DF. Mỗi lần chạy bắt đầu ở **Đang chạy** và chỉ kết thúc một lần.

| runStatus | observationResult | Điều kiện |
|---|---|---|
| Đang chạy | Trống | Chưa chốt bằng chứng |
| Kết thúc | Đạt điều kiện mẫu | Đọc được, đúng cấu hình và đủ mới |
| Kết thúc | Quá hạn | Có quan sát hợp lệ nhưng vượt ngưỡng |
| Kết thúc | Cấu hình không phù hợp | Xác định được sai mạng, proxy hoặc decimals |
| Kết thúc | Dữ liệu không hợp lệ | Nguồn đã trả lời nhưng dữ liệu vi phạm quy tắc |
| Lỗi hệ thống | Không đọc được | RPC timeout hoặc lỗi nguồn làm phép đọc thất bại, lưu log đã lọc |
| Lỗi hệ thống | Trống | Tiến trình dừng hoặc lưu bằng chứng thất bại trước khi chốt. Khi khôi phục, người vận hành đối chiếu log và ghi lỗi theo mã lần chạy |

Người vận hành có thể duyệt và gửi một báo cáo ghi nhận lỗi hoặc kết quả chưa xác định nếu đúng phạm vi đã thỏa thuận. Việc bàn giao báo cáo không thay đổi kết quả của lần chạy. Báo cáo đã gửi giữ nguyên phiên bản. Mọi chỉnh sửa tạo bản mới.

## DF 01 Cấu hình và tiêu chí nghiệm thu feed

### Cấu hình đề xuất cho pilot

| Mục | Giá trị |
|---|---|
| Mã cấu hình mẫu | ETH-USD-ETHEREUM v0.2 |
| Mạng và chain ID | Ethereum Mainnet, **1** |
| Tài sản và đồng định giá | ETH làm tài sản cơ sở, USD làm đồng định giá. Đơn vị là **USD trên 1 ETH** |
| Địa chỉ Chainlink proxy | `0x5f4eC3Df9cbd43714FE2740f5E3616155c5b8419` |
| Độ chính xác kỳ vọng | **8 chữ số thập phân**. Đối chiếu với giá trị đọc từ `decimals()` |
| Chính sách độ mới | Mỗi hồ sơ có `maxAgeSec` nguyên dương, nguồn và phiên bản chính sách, người duyệt và mốc UTC. Fixture **ETH-USD-TEST-7200** dùng 7.200 giây riêng cho kiểm thử |
| Dữ liệu bằng chứng | Chain ID, proxy, round ID, giá nguyên gốc, decimals, giá đã quy đổi, đơn vị, thời điểm feed cập nhật và thời điểm Larklink quan sát, block number/hash, endpoint RPC đã lọc, build ID, commit và SHA-256 gói đọc, phiên bản runtime, `runStatus`, `observationResult` và tham chiếu phản hồi gốc. Trường chưa lấy được khi lỗi để trống kèm lý do |
| Môi trường pilot | Bản Windows hoặc môi trường web đã kiểm chứng đọc feed thành công. Phép đọc Ethereum chỉ dùng dữ liệu công khai |

Trước khi chuyển hồ sơ khách sang Sẵn sàng, đối chiếu đúng proxy và mạng trong danh mục chính thức. Lưu heartbeat tính bằng giây, deviation, nguồn và thời điểm tra. Chọn `maxAgeSec = min(heartbeatSec + graceSec, businessMaxSec)` với dung sai không âm và giới hạn nghiệp vụ do khách duyệt. Nếu nghiệp vụ đòi nhanh hơn heartbeat, trình khách xác nhận cách ứng dụng xử lý trong khoảng feed có thể hợp lệ theo lịch nhưng đã quá cũ cho họ. Thiếu căn cứ hoặc xác nhận thì chuyển **Cần bổ sung**. Mức 120 phút chỉ là fixture để thử hai phía của ranh giới. Mỗi feed VAL/RES có chính sách riêng. [Địa chỉ và thông số Price Feeds](https://docs.chain.link/data-feeds/price-feeds/addresses) · [Cơ chế heartbeat và deviation](https://docs.chain.link/architecture-overview/architecture-decentralized-model)

### Quy tắc kết luận

1. Xác nhận mạng và proxy thuộc cấu hình đã chốt. So địa chỉ theo giá trị hex của địa chỉ, không phân biệt hoa thường sau khi địa chỉ hợp lệ. Chain ID hoặc proxy sai dẫn đến **Cấu hình không phù hợp**. Nếu không lấy được chain ID hoặc dữ liệu feed do RPC lỗi, ghi **Không đọc được**.
2. Khi nguồn đọc trả dữ liệu, kiểm tra độ chính xác của feed. Decimals khác cấu hình dẫn đến **Cấu hình không phù hợp**. Thiếu trường cần thiết, giá gốc nhỏ hơn hoặc bằng 0, thời điểm cập nhật bằng 0 hoặc nằm sau thời điểm quan sát dẫn đến **Dữ liệu không hợp lệ**. Lưu lý do, tránh xuất giá đó như giá hợp lệ.
3. Với quan sát hợp lệ, quy đổi giá theo `answer / 10^decimals`. Giữ giá gốc và decimals để kiểm lại. So độ mới bằng **giây**, tính từ `observedAt − updatedAt`, trong đó `observedAt` lấy từ đồng hồ của môi trường chạy sau khi nhận dữ liệu. Lưu cả hai mốc theo UTC. Nếu độ tuổi **lớn hơn `maxAgeSec` của phiên bản đã duyệt**, kết luận **Quá hạn**. Khi bằng hoặc thấp hơn ngưỡng, kết luận **Đạt điều kiện mẫu**.
4. Báo cáo ghi kết luận cho lần quan sát cụ thể, cấu hình và ngưỡng đã dùng, giờ quan sát, giờ feed cập nhật và kết quả từng ca ứng dụng (ghi **Chưa kiểm** nếu thiếu bằng chứng). Khi nguồn lỗi, ghi thiếu quan sát hợp lệ cho lần chạy đó. Khi dữ liệu quá hạn, có thể giữ số trả về làm bằng chứng với nhãn **Quá hạn**.

[Chainlink Data Feeds API](https://docs.chain.link/data-feeds/api-reference) · [Cách đọc Data Feeds ngoài blockchain](https://docs.chain.link/data-feeds/using-data-feeds)

### Bộ ca nghiệm thu

Với fixture ETH-USD-TEST-7200, dữ liệu cố định cho các ca độ mới là `observedAt = 2026-11-27T03:30:00Z`. Trong ca số hợp lệ, dùng `answer = 234567890123` và `decimals = 8`, tương ứng **2.345,67890123 USD/ETH**. Đây là giá mẫu để kiểm phép tính.

| Mã ca | Thao tác hoặc dữ liệu thử | Kết quả mong đợi |
|---|---|---|
| **AC-01** | Tạo hồ sơ với khách, vai trò liên hệ, kênh phản hồi, dịch vụ và yêu cầu ngắn | Tạo một mã hồ sơ với trạng thái Mới. Có thể bổ sung các trường còn lại |
| **AC-02** | Tạo hồ sơ với dịch vụ bỏ trống hoặc yêu cầu chỉ có khoảng trắng | Hiển thị trường cần nhập, giữ dữ liệu đã nhập và chưa tạo mã hồ sơ |
| **AC-03** | Chuyển hồ sơ Mới khi chưa xác nhận ngưỡng hoặc phạm vi | Từ chối chuyển Sẵn sàng. Người vận hành có thể chọn Cần bổ sung và ghi câu hỏi |
| **AC-04** | Bổ sung đầy đủ, xác nhận phạm vi và chốt cấu hình ETH/USD | Chuyển Sẵn sàng và lưu phiên bản đầu vào cho lần chạy |
| **AC-05** | Bắt đầu từ hồ sơ Sẵn sàng, rồi gửi lại cùng thao tác | Hồ sơ Đang xử lý và có đúng một lần chạy |
| **AC-06** | Dùng proxy mẫu, chain ID 1, giá và decimals hợp lệ, `updatedAt = 2026-11-27T02:30:00Z` | Đạt điều kiện mẫu, giữ giá gốc, giá quy đổi và hai mốc thời gian |
| **AC-07** | Dùng `updatedAt = 2026-11-27T01:30:00Z` | Độ tuổi đúng 7.200 giây. Đạt điều kiện mẫu |
| **AC-08** | Dùng `updatedAt = 2026-11-27T01:29:59Z` | Độ tuổi 7.201 giây. Quá hạn, giữ quan sát với nhãn rõ |
| **AC-09** | RPC trả chain ID khác 1, hoặc địa chỉ hợp lệ nhưng khác proxy đã chốt | Cấu hình không phù hợp. Ghi trường sai và dừng kết luận giá |
| **AC-10** | Địa chỉ mẫu được nhập bằng chữ thường; hoặc đọc decimals khác 8 | Địa chỉ chữ thường khớp với proxy mẫu. Decimals khác 8 dẫn đến Cấu hình không phù hợp |
| **AC-11** | Thử riêng giá bằng 0, giá âm, thiếu trường, timestamp bằng 0 và timestamp trong tương lai | Mỗi ca ghi Dữ liệu không hợp lệ, nêu lý do và không xuất giá như quan sát hợp lệ |
| **AC-12** | RPC đã chọn timeout hoặc trả lỗi | Không đọc được. Giữ lỗi và đưa hồ sơ sang Chờ rà soát. Không điền giá bằng 0 hay dùng giá của lần trước |
| **AC-13** | Sau một lần lỗi, người vận hành chấp thuận thử lại | Có lần chạy mới liên kết lần trước. Kết quả lỗi cũ vẫn truy được |
| **AC-14** | Từ Chờ rà soát, cố bàn giao khi chưa có phiên bản báo cáo được duyệt | Giữ trạng thái Chờ rà soát và chỉ ra thông tin bàn giao còn thiếu |
| **AC-15** | Duyệt và bàn giao báo cáo của ca Đạt, Quá hạn hoặc Không đọc được | Lưu đúng kết luận, phạm vi, người nhận và thời điểm. Ở bài nội bộ, các ca ứng dụng khách ghi Chưa kiểm |
| **AC-16** | Mở lại một báo cáo đã gửi để sửa | Giữ bản đã gửi và thời điểm bàn giao. Tạo bản nháp mới có lý do và tham chiếu phiên bản trước |
| **AC-17** | Cập nhật trạng thái từ một bản hồ sơ cũ | Yêu cầu tải lại trạng thái mới và không ghi đè lên cập nhật hiện hành |
| **AC-18** | Đọc proxy thật trong môi trường đã chọn cho pilot | Ghi chain ID, proxy, decimals, round ID và hai mốc UTC. Kết luận đúng theo độ mới tại lúc chạy. Nếu môi trường lỗi, ghi chưa đạt điều kiện triển khai trên môi trường đó |
| **AC-19** | Khách rút yêu cầu, kể cả khi đang xử lý | Ghi lý do, người yêu cầu và giờ UTC. Chờ lần chạy đang hoạt động chốt trạng thái, chuyển Hủy và chặn chạy mới |
| **AC-20** | Từ chối yêu cầu ngoài phạm vi hoặc đóng hồ sơ đã bàn giao | Kiểm tra trạng thái nguồn và căn cứ theo bảng. Yêu cầu phát sinh liên kết hồ sơ mới |
| **AC-21** | Dùng cùng dữ liệu 601 giây tuổi cho hai hồ sơ có ngưỡng đã duyệt 600 và 900 giây | Cả hai lần đều Kết thúc. Lần đầu Quá hạn, lần sau Đạt điều kiện mẫu. Thiếu chính sách thì chặn Sẵn sàng |
| **AC-22** | Từ mã hồ sơ, người rà soát lấy đúng gói đọc và tái xử lý bằng chứng đã lưu | Đối chiếu hash, phiên bản cấu hình, block và giờ quan sát gốc. Giá, tuổi và kết luận trùng báo cáo. Thiếu thành phần phải ghi rõ phần chưa tái lập |
| **AC-23** | Trên staging khách, chạy ca giá hợp lệ, quá hạn, lỗi RPC và sai cấu hình với kỹ sư khách | Mỗi dòng có phiên bản app, đầu vào, kỳ vọng đã duyệt, hành vi thực tế, log hoặc ảnh, kết quả và người xác nhận. Kết luận quan sát tách riêng với kết quả ứng dụng. Thiếu môi trường thì ghi Chưa kiểm |
| **AC-24** | RPC timeout và tiến trình dừng trước khi có dữ liệu là hai ca riêng | Cả hai có runStatus Lỗi hệ thống. Ca RPC ghi Không đọc được. Ca tiến trình dừng để trống kết luận và có bản ghi khôi phục |

Chạy các ca AC-06 đến AC-11 bằng dữ liệu cố định để kiểm quy tắc, rồi chạy AC-18 để xác nhận kết nối thật. Chạy AC-18 trên bản định giao có truy vết. Nếu pilot dùng build Windows có người vận hành, lưu bằng chứng từ build đó. Đường gọi từ staging cần bằng chứng riêng trước khi bàn giao INT-01. [Hiện trạng bản mẫu](../../products/larklink/README.md)

## Những quyết định cần chốt trước khi implement

| Quyết định | Giá trị đề xuất hoặc bằng chứng cần có |
|---|---|
| Phạm vi nghiệm thu và ngưỡng | Founder duyệt gói cùng khách và phạm vi một luồng. Kỹ sư và khách duyệt ngưỡng theo feed, phiên bản ứng dụng và hành vi mong đợi trước khi chạy |
| Nơi chạy và nơi lưu | Chốt nguồn mã và bản phát hành theo bước 1 kế hoạch triển khai. Chọn môi trường đọc đã kiểm chứng và nơi lưu hồ sơ có kiểm soát quyền. Xác nhận ai được đọc, sửa và duyệt |
| Báo cáo chuẩn | Duyệt một mẫu có kết luận, bằng chứng, phần chưa kiểm và thông tin bàn giao |
| Đầu vào triển khai tiếp | DF-02 dùng cấu hình và bộ dữ liệu quan sát. DF-03 dùng ma trận ca. DF-04 dùng mẫu báo cáo và phiên bản bàn giao |

Các ca trong bảng là tiêu chí dự kiến cho việc triển khai. Lưu bằng chứng thực tế của từng ca theo [quy tắc truy vết](../../governance/ARTIFACT_LINEAGE.md). Mã công việc và phạm vi tổng thể nằm trong [phân rã chức năng](FUNCTIONAL_DECOMPOSITION.md) và [kế hoạch triển khai](../../products/DEPLOYMENT_PLAN.md).

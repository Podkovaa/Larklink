# Phân rã chức năng Larklink

**Phiên bản 0.3 · 27/11/2026 · Phạm vi pilot v2 (QĐ-05)**

Larklink là không gian làm việc để khách hàng chọn dịch vụ tích hợp Chainlink, gửi yêu cầu và nhận kết quả. Người vận hành Larklink xác nhận phạm vi, chạy hoặc điều phối công việc, rà soát đầu ra và bàn giao. Kết quả của vòng này là danh sách đầu mục cần phân tích và thứ tự thực hiện. Mỗi đầu mục có mã để dùng tiếp trong backlog và đặc tả tính năng.

Với trần đầu tư **10 triệu đồng**, pilot v2 (QĐ-05) dùng **một luồng quản lý yêu cầu chung cho cả bốn dịch vụ**, ưu tiên nghiệm thu Data Feeds làm dịch vụ bán đầu tiên, với đầu ra bàn giao là **endpoint kiểm chính sách feed mà hệ thống khách gọi lại được** (mã INT-01, PLT-04). Định giá và theo dõi dự trữ dùng chung luồng đọc feed. CRE đi qua cùng quy trình tiếp nhận và bàn giao, còn kỹ sư chạy mô phỏng bằng CLI khi có yêu cầu phù hợp.

## Phạm vi và hiện trạng

| Nhóm | Bản mẫu hiện có | Việc cần làm để phục vụ pilot |
|---|---|---|
| Không gian làm việc | Chọn bốn dịch vụ, nhập dữ liệu, tải JSON và đổi trạng thái trong lịch sử của trình duyệt | Dùng một hồ sơ công việc cho mỗi yêu cầu, gắn kết quả với yêu cầu và lưu được bằng chứng bàn giao |
| Đọc dữ liệu Chainlink | Bản Windows đã kiểm tra đọc ETH/USD và WBTC Proof of Reserve trên Ethereum. Cổng RPC trên Site trả lỗi trong lần kiểm thử trước | **Local là nguồn sự thật, Site chỉ demo** (QĐ-09). Kiểm chứng luồng đọc từ đầu đến cuối và hiển thị rõ khi nguồn đọc lỗi |
| CRE | Tạo và tải hồ sơ đầu vào cho kỹ sư | Ghi nhận phiên bản workflow, kết quả chạy CLI và các ca lỗi trước khi bàn giao |
| Đối chiếu hàng vật lý | Demo cà phê với số liệu mẫu, mốc chốt kho và nguồn cung token | Giữ làm demo nghiệp vụ. Đánh giá tích hợp kho hoặc giám định khi có nguồn dữ liệu và khách hàng cụ thể |

Trong pilot v2, hệ thống khách gửi yêu cầu qua **API tiếp nhận (INT-01)** theo mã yêu cầu và mã chính sách; người vận hành theo dõi lần chạy, xử lý ngoại lệ và xuất báo cáo qua màn hình tối thiểu (PLT-03). Portal có tài khoản riêng cho từng khách, cảnh báo chạy nền, định giá lịch sử và deploy CRE là những phần mở rộng cần quyết định ngân sách riêng.

## Vai trò và vòng đời yêu cầu

| Vai trò | Trách nhiệm trong pilot |
|---|---|
| Khách hàng | Chọn dịch vụ, cung cấp đầu vào, xác nhận mục đích sử dụng và phản hồi kết quả bàn giao |
| Người vận hành Larklink | Kiểm tra đầu vào, chốt phạm vi, phân công, rà soát kết quả và quyết định phiên bản được bàn giao |
| Kỹ sư triển khai | Cấu hình phần đọc feed hoặc chuẩn bị và chạy workflow CRE, lưu bằng chứng thực thi và ghi nhận lỗi |

Một người có thể đảm nhiệm cả vận hành lẫn kỹ thuật ở pilot. Báo cáo cần ghi rõ người thực hiện và người xác nhận bàn giao, kể cả khi hai vai trò do cùng một người đảm nhiệm.

Luồng hồ sơ thông thường đi từ **Mới → Sẵn sàng → Đang xử lý → Chờ rà soát → Đã bàn giao → Đóng**. Hồ sơ thiếu thông tin chuyển **Cần bổ sung**. Khách rút yêu cầu dẫn đến **Hủy**, còn yêu cầu ngoài phạm vi có thể bị **Từ chối**. Điều kiện chuyển, mở lại và các trạng thái cuối theo [đặc tả CORE-02](CORE-01_CORE-02_DF-01_SPEC.md).

Mỗi lần chạy có trạng thái thực thi **Đang chạy / Kết thúc / Lỗi hệ thống**. Kết luận quan sát DF dùng năm giá trị theo bảng ánh xạ CORE-02. Ví dụ, một lần đọc trả về giá quá cũ ghi **Kết thúc + Quá hạn**. Timeout RPC ghi **Lỗi hệ thống + Không đọc được**. Thử lại tạo mã lần chạy mới liên kết lần trước. Báo cáo dùng phiên bản riêng.

## Phân rã chức năng dùng chung

| Mã | Đầu mục | Việc cần làm trước khi đặc tả |
|---|---|---|
| **CORE-01** | Danh mục và tiếp nhận dịch vụ | Xác định khách cần cung cấp trường nào cho từng dịch vụ, đâu là bắt buộc và cách xin bổ sung. Chốt mẫu yêu cầu đủ thông tin để báo phạm vi và nhận việc. |
| **CORE-02** | Quản lý hồ sơ và tiến độ | Chốt mã hồ sơ, dịch vụ đã chọn, người phụ trách, hạn bàn giao, các trạng thái và ai được chuyển trạng thái. Xác định cách liên kết yêu cầu, lần chạy và báo cáo. |
| **CORE-03** | Rà soát và bàn giao | Định nghĩa một mẫu báo cáo chung có nguồn, thời điểm, kết quả, ngoại lệ và phạm vi đánh giá. Chốt khi nào được bàn giao, cách sửa báo cáo đã gửi và cách ghi nhận phản hồi. |
| **CORE-04** | Cấu hình đọc feed | Chốt một mạng, danh sách feed hỗ trợ, RPC và cách xác nhận địa chỉ, đơn vị, độ chính xác và thời điểm cập nhật. Quy định dữ liệu tham chiếu cần lưu để người khác kiểm tra lại. |
| **CORE-05** | Dữ liệu và quyền truy cập | Ghi kho được phép, người có quyền và lịch xóa cho từng hồ sơ. Thời hạn **90 ngày + backup 30 ngày** đã được Founder duyệt (QĐ-09). Xác định dữ liệu nào được gửi đến RPC hoặc lưu trong báo cáo để bảo vệ thông tin khách hàng. |
| **CORE-06** | Xử lý ngoại lệ và hỗ trợ | Chốt thông báo khi lỗi RPC, feed không phù hợp, thiếu đầu vào hoặc thời điểm dữ liệu không đạt yêu cầu. Định nghĩa ca nào được chạy lại và ca nào cần người kiểm tra. |

**Hồ sơ tối thiểu** gồm mã yêu cầu, dịch vụ, đầu vào đã thống nhất, người phụ trách, lần chạy, nguồn dữ liệu, mốc quan sát, phiên bản kết quả và thời điểm bàn giao. Trước khi mở cho hai khách dùng chung, cần kiểm tra khả năng tách hồ sơ và quyền xem. Khi còn dùng bản cục bộ, người vận hành cần có một nơi lưu hồ sơ pilot và bản xuất kết quả theo mã yêu cầu.

### CORE-05 · Lưu và xóa cho pilot (Founder đã duyệt · QĐ-09)

Người vận hành đặt hạn xóa hồ sơ kỹ thuật và bản xuất là **90 ngày** từ Đóng, Hủy hoặc Từ chối. Chốt thời hạn với khách khi nhận việc. Khi hết hạn hoặc có yêu cầu xóa sớm, kiểm tra thẩm quyền, nghĩa vụ giữ lại và phạm vi bản sao. Xóa khỏi kho hoạt động, thu hồi liên kết/quyền và ghi mã hồ sơ, ngày, người xử lý, phạm vi đã xóa. Bản sao lưu hết chu kỳ trong **30 ngày** tiếp theo. Khi phục hồi bản sao phải áp lại danh sách xóa. Hợp đồng, hóa đơn và chứng từ thuộc lịch lưu riêng được kế toán/pháp chế xác nhận. Người vận hành thông báo ngoại lệ và hạn xử lý cho khách.

## Phân rã nền tảng và tích hợp (pilot v2 · QĐ-05)

Nhóm chức năng biến việc kiểm feed thành **một giao dịch dịch vụ hoàn chỉnh**: hệ thống khách gọi vào, Larklink kiểm theo chính sách đã duyệt, trả kết quả có bằng chứng và đối soát được phí. Mỗi đơn hàng để lại một tài sản tái sử dụng trong nhóm này. Mỗi đầu mục có mã dùng chung trong backlog, đặc tả và bàn giao theo [quy tắc truy vết](../../governance/ARTIFACT_LINEAGE.md).

| Mã | Đầu mục | Việc cần làm |
|---|---|---|
| **PLT-01** | Runtime đọc feed bền vững | Kế thừa bản `larklink-local.mjs` đã đối chiếu hash; chạy tái lập trên local (nguồn sự thật — QĐ-09), tách module có phiên bản, hiển thị rõ lỗi nguồn |
| **PLT-02** | Hồ sơ lần chạy | Mã lần chạy, liên kết mã yêu cầu, **khóa idempotent**: cùng khách, khóa và nội dung trả cùng mã lần chạy. Khóa cũ và nội dung khác trả xung đột. Khóa mới cho phép kiểm mới khi hồ sơ Sẵn sàng. Thử lại được duyệt tạo mã mới liên kết lần trước. Phí ghi theo đơn DF ở INT-03 |
| **PLT-03** | Bằng chứng, báo cáo tự sinh và màn hình vận hành | Tự điền mã mạng, địa chỉ feed, round, block, thời điểm feed cập nhật, thời điểm đọc và hash bằng chứng; xuất báo cáo từ mã hồ sơ; màn hình tối thiểu xem lần chạy, xử lý ngoại lệ, xuất báo cáo |
| **PLT-04** | Máy kiểm chính sách feed | Áp chính sách khách duyệt: **nguồn (địa chỉ feed), đơn vị/decimals, độ mới (heartbeat + grace)** → kết luận theo năm giá trị của bảng ánh xạ CORE-02 |
| **INT-01** | API tiếp nhận và trả kết quả | Hai lời gọi tối thiểu là tạo lần chạy theo mã yêu cầu, mã và phiên bản chính sách, rồi lấy kết quả có cấu trúc. Tham số feed lấy từ chính sách đã duyệt. Khóa API theo từng khách theo [ranh giới bảo mật](../../governance/SECURITY_BOUNDARY.md) |
| **INT-02** | Kết nối mạng lưới Chainlink | Danh mục feed (địa chỉ, decimals, heartbeat) lấy từ tài liệu chính thức; đa-RPC là phần sau pilot — pilot dùng một RPC đã kiểm chứng |
| **INT-03** | Đối soát phí | Mỗi đơn gắn khách, phạm vi, phí và trạng thái thu; truy được từ yêu cầu → lần chạy → khoản thu. Đối soát thủ công trong pilot |

**Tiêu chí kiểm thử bắt buộc:** idempotency (PLT-02), quy tắc độ mới `maxAgeSec = min(heartbeat + grace, mức nghiệp vụ)`, và ba ca lỗi quá hạn / RPC lỗi / sai cấu hình đi qua INT-01 cho đúng bảng trạng thái của CORE-02.

## Phân rã bốn dịch vụ

### DF Nghiệm thu Chainlink Data Feeds

**Mục tiêu.** Giúp một đội sắp ra mắt kiểm tra feed họ đã chọn và xác định ứng dụng cần xử lý những tình huống nào.

| Mã | Công việc | Đầu ra hoặc câu hỏi cần chốt |
|---|---|---|
| **DF-01** | Tiếp nhận mạng, địa chỉ feed, cặp dữ liệu, mục đích sử dụng và ngưỡng độ trễ của khách | Phiếu xác nhận cấu hình. Khách đang muốn kiểm tra dữ liệu feed hay nghiệm thu luồng sử dụng feed trong ứng dụng? |
| **DF-02** | Đọc feed, đối chiếu địa chỉ, dữ liệu, độ chính xác và tuổi dữ liệu với cấu hình đã chốt | Bản ghi lần đọc có giá trị, thời điểm feed cập nhật và thời điểm Larklink đọc. |
| **DF-03** | Xây ca kiểm tra đúng nguồn, quá hạn, dữ liệu không hợp lệ và lỗi RPC | Ma trận ca kiểm thử và kết quả mong đợi. Nếu chưa truy cập ứng dụng của khách, ghi Chưa kiểm và hẹn lại buổi chạy. |
| **DF-04** | Tổng hợp phát hiện, đánh giá ảnh hưởng và bàn giao | Báo cáo ghi đạt, cần xem xét hoặc chưa kiểm được theo từng ca, kèm bằng chứng và việc cần khách xử lý. |

Tài liệu kỹ thuật tham chiếu. [Đọc Chainlink Data Feeds trên EVM](https://docs.chain.link/data-feeds/using-data-feeds)

### VAL Báo cáo định giá tài sản on chain

**Mục tiêu.** Cho đội tài chính một kết quả định giá có thể truy lại nguồn và thời điểm. Phạm vi khởi đầu là **một số dư ETH do khách cung cấp và một quan sát ETH/USD gần nhất**.

| Mã | Công việc | Đầu ra hoặc câu hỏi cần chốt |
|---|---|---|
| **VAL-01** | Xác định tài sản, số lượng, nguồn số dư, đơn vị báo cáo và thời điểm mà khách cần | Phiếu đầu vào. Pilot chỉ định giá tại lần quan sát hiện tại. Yêu cầu ngày quá khứ chuyển backlog sau pilot. |
| **VAL-02** | Dùng lại luồng đọc feed, kiểm tra độ mới và áp dụng quy tắc tính giá trị, làm tròn | Quy tắc tính được người dùng finance xác nhận, có ví dụ số thập phân và các ca giá lỗi hoặc quá hạn. |
| **VAL-03** | Xuất và rà soát kết quả | Báo cáo có số dư, giá, giá trị, đơn vị và mốc quan sát. Khi thiếu giá phù hợp, để trống giá trị và nêu lý do. |

**Cấu hình thử VAL-ETH-01 (phần bổ sung của DF).** Finance khai số dư ETH dạng thập phân không âm, tối đa 18 chữ số sau dấu thập phân, ghi mốc xác nhận UTC và nguồn. Đọc giá ETH/USD trên Ethereum tại lần chạy theo [DF-01](CORE-01_CORE-02_DF-01_SPEC.md). Finance duyệt giới hạn tuổi giá và thời điểm số dư được coi là còn phù hợp. Giữ độ chính xác gốc, nhân bằng số thập phân rồi làm tròn tổng USD tới cent theo half-up đúng một lần. Ví dụ thử 1,25 ETH × 2.000,004 USD/ETH = 2.500,005 USD, báo cáo **2.500,01 USD**. Ghi rõ số dư tự khai. Giá quá hạn, số dư thiếu mốc hoặc ngoài chính sách thì để trống giá trị và nêu lý do. Người vận hành bàn giao quy tắc, ví dụ đối soát và tham chiếu hai nguồn cho finance duyệt.

### RES Theo dõi feed dự trữ RWA

**Mục tiêu.** Cho đội RWA biết feed dự trữ đang báo gì, cập nhật lần cuối khi nào và trạng thái so với ngưỡng theo dõi. Dùng **một feed có sẵn** để thử theo yêu cầu.

| Mã | Công việc | Đầu ra hoặc câu hỏi cần chốt |
|---|---|---|
| **RES-01** | Xác nhận feed, tài sản cơ sở, đơn vị đo, nguồn gốc dữ liệu và phạm vi báo cáo | Hồ sơ feed. Cần biết feed đại diện cho số liệu nào, do ai cung cấp và bên sử dụng dựa vào đó để làm gì. |
| **RES-02** | Đọc feed và kiểm tra ngưỡng theo dõi cùng độ mới | Kết quả phân biệt trong ngưỡng, dưới ngưỡng, dữ liệu quá hạn và không đọc được. Feed quá hạn dẫn đến kết luận chưa xác định. |
| **RES-03** | Bàn giao bản ghi dữ liệu tại thời điểm quan sát và ghi nhận nhu cầu theo dõi tiếp | Báo cáo có nguồn, mốc cập nhật và ngưỡng sử dụng. Nếu khách cần đánh giá đủ bảo chứng, yêu cầu thêm nguồn cung tương ứng với cùng phạm vi và thời điểm. |

**Cấu hình thử RES-WBTC-01.** Ethereum Mainnet (1), proxy WBTC PoR của demo `0xa81FE04086865e63E12dD3776978E49DEEa2ea4e`, đơn vị dự kiến BTC dự trữ. Trước khi dùng ca thật, người thực hiện xác minh đúng feed đang được hỗ trợ, phạm vi ví, đơn vị, decimals và lịch cập nhật theo danh mục, đối chiếu dữ liệu đọc được và lưu nguồn có mốc UTC. [Danh mục SmartData](https://docs.chain.link/data-feeds/smartdata/addresses)

Fixture nội bộ dùng 8 decimals, mức cảnh báo 100 BTC và tuổi tối đa 3.600 giây. Với dữ liệu đủ mới, 99,99 BTC ghi **Dưới ngưỡng**, 100 BTC ghi **Trong ngưỡng**. Tuổi 3.601 giây ghi **Quá hạn**, bỏ kết luận so ngưỡng. Giá trị âm hoặc sai đơn vị chuyển rà soát. Khách RWA phải duyệt ngưỡng lượng và chính sách độ mới riêng trước ca thật. Mức 100 BTC là mốc cảnh báo nghiệp vụ của fixture.

**Sau pilot**, có thể bổ sung `totalSupply()` của hợp đồng WBTC trên Ethereum và đọc cùng block với PoR, chuẩn hóa decimals, ghi hai mốc dữ liệu nguồn. Phải chứng minh tập tài sản dự trữ và tập nghĩa vụ cung đang so có cùng phạm vi, kể cả nguồn cung trên mạng khác, và xử lý độ trễ giữa số liệu BTC với bản công bố trên Ethereum. Nếu chưa đối chiếu được phạm vi thì chỉ báo hai số và giới hạn. [Phạm vi nguồn cung theo WBTC](https://docs.wbtc.network/overview/proof-of-reserve-and-transparency-dashboard)

Một kết quả đọc WBTC PoR hỗ trợ theo dõi lượng dự trữ mà feed báo cáo. Đánh giá hàng vật lý cần thêm chứng từ kho và nguồn xác nhận của bên có trách nhiệm. [Chainlink SmartData và nguồn dữ liệu dự trữ](https://docs.chain.link/data-feeds/smartdata)

### CRE Mô phỏng workflow theo yêu cầu

**Mục tiêu.** Giúp một khách có nguồn API xác định liệu dữ liệu có thể đi qua workflow với quy tắc họ mong muốn, sau đó bàn giao kết quả mô phỏng.

| Mã | Công việc | Đầu ra hoặc câu hỏi cần chốt |
|---|---|---|
| **CRE-01** | Nhận mô tả nguồn API, dữ liệu mẫu, điều kiện kích hoạt, điều kiện kiểm tra và đầu ra mong đợi | Hồ sơ mô phỏng cùng quyền dùng nguồn dữ liệu. Chốt môi trường, phạm vi truy cập và cách sử dụng thông tin xác thực. |
| **CRE-02** | Chuẩn bị trường hợp thử và xác định việc kỹ sư cần cấu hình | Bộ đầu vào cho ca thành công, dữ liệu sai hoặc quá hạn và nguồn không phản hồi. Ưu tiên một API và một workflow ở pilot. |
| **CRE-03** | Chạy mô phỏng bằng CRE CLI và lưu kết quả | Log đã loại thông tin nhạy cảm, phiên bản workflow, bằng chứng của từng ca và vấn đề còn mở. |
| **CRE-04** | Bàn giao và đánh giá khả năng triển khai | Báo cáo phân biệt hồ sơ đã chuẩn bị, kết quả mô phỏng và các điều kiện cần chốt nếu khách muốn triển khai. |

Bản mẫu hiện hỗ trợ **CRE-01 và một phần CRE-02** ở mức hồ sơ. Muốn nghiệm thu dịch vụ mô phỏng cần hoàn thành **CRE-03** trên một nguồn mẫu. Triển khai workflow lên mạng oracle cần quyền deploy. [Thiết lập và mô phỏng CRE](https://docs.chain.link/cre/getting-started/part-1-project-setup) · [Quyền triển khai CRE](https://docs.chain.link/cre/guides/operations/deploy-access)

## Thứ tự thực hiện và điểm chốt ngân sách

| Thứ tự | Phạm vi | Điều kiện để chuyển bước |
|---|---|---|
| **1** | Chốt CORE-01 đến CORE-03 và dùng một yêu cầu mẫu đi hết luồng nhận việc, xử lý, rà soát, bàn giao | Người vận hành tìm lại được đầu vào, kết quả và phiên bản đã gửi bằng cùng một mã yêu cầu. |
| **2** | Phân tích DF-01 đến DF-04 cùng CORE-04, CORE-06 và lõi nền tảng PLT-01–04, INT-01, INT-03. Chốt nơi lưu pilot theo CORE-05 | Đọc được feed mẫu trong môi trường giao hàng (local là nguồn sự thật) và có báo cáo đủ ba tình huống là bình thường, quá hạn và không đọc được; API tiếp nhận chạy được với idempotency có kiểm thử. |
| **3** | Phân tích VAL và RES trên luồng đọc feed dùng chung | Một báo cáo định giá và một báo cáo dự trữ xác định được nguồn, thời điểm và cách xử lý thiếu dữ liệu. |
| **4** | Hoàn thiện phân tích CRE và thử một lần mô phỏng từ hồ sơ tới kết quả CLI | Có log kiểm chứng cho ca thành công và ca lỗi, đủ để báo phạm vi cho khách. |
| **5** | Chốt portal cho khách hoặc vận hành định kỳ dựa vào nhu cầu đã xác nhận | Xác định rõ ai dùng, tần suất, quyền truy cập, chi phí vận hành và cách tiếp tục trong ngân sách. |

Trần **10 triệu đồng** áp dụng cho cả vòng pilot. Dự toán gồm **6 triệu** hoàn thiện và kiểm thử theo phạm vi khách đầu tiên, **500.000 đồng** hạ tầng tháng đầu, **1,5 triệu** chỉnh sửa sau phản hồi và **2 triệu** dự phòng. Người sáng lập phụ trách Product và BA. Mỗi yêu cầu phát sinh cần được ước lượng trong phần ngân sách còn lại trước khi đưa vào phạm vi. Phí Chainlink production và nguồn dữ liệu trả phí cần báo giá riêng trước khi cam kết với khách.

## Khung đặc tả cho bước phân tích tiếp theo

Mỗi đầu mục chỉ sẵn sàng để đưa cho kỹ sư khi có đủ thông tin sau:

1. **Người dùng và mục tiêu.** Ai bắt đầu công việc, dùng kết quả để làm gì và dựa vào đâu để biết đã hoàn thành.
2. **Đầu vào và nguồn.** Trường bắt buộc, dữ liệu mẫu, đơn vị, mốc thời gian, quyền truy cập và người xác nhận dữ liệu.
3. **Luồng nghiệp vụ.** Điều kiện bắt đầu, quy tắc xử lý, ai duyệt, các luồng thiếu dữ liệu hoặc lỗi và cách chạy lại.
4. **Đầu ra và trạng thái.** Kết quả hiển thị, nội dung báo cáo, nơi lưu bằng chứng và trạng thái sau khi bàn giao.
5. **Tiêu chí nghiệm thu.** Có ca thành công, đầu vào sai, nguồn lỗi và ca dữ liệu quá hạn nếu liên quan. Với mỗi ca ghi dữ liệu mẫu và kết quả mong đợi.
6. **Phụ thuộc và quyết định.** Những lựa chọn cần người có thẩm quyền chốt, môi trường chạy và ước lượng công trước khi cam kết.

**Trước M0, Founder duyệt [đặc tả INT-01, PLT-04 và PLT-02](INT-01_PLT-04_SPEC.md) trên cơ sở CORE-01, CORE-02 và DF-01.** Đầu ra của phiên là một mẫu yêu cầu nghiệm thu hoàn chỉnh, hợp đồng API (mã yêu cầu, mã chính sách, khóa idempotent), vòng đời hồ sơ được thống nhất và một feed Ethereum mẫu có thông số độ mới được chốt cho pilot. M0 thu bằng chứng lúc đọc feed. M1 triển khai API và kho lần chạy. M2 xuất báo cáo, tái lập và đối soát theo [kế hoạch xây dựng](BUILD_PLAN_FEED_POLICY_CHECK.md).

# Hướng phát triển kinh doanh Larklink

**Phiên bản 0.4 · 30/11/2026 · Phạm vi sau pilot · Quyết định của Founder ngày 27/11/2026 (đợt 1–3) và 30/11/2026 (đợt 4 — QĐ-11) đã ghi nhận**

Mục tiêu là đưa Larklink thành đơn vị dịch vụ độc lập chuyên các dịch vụ của Chainlink với **vốn nhỏ**, làm công việc tích hợp, nghiệm thu và hỗ trợ để **khách hàng trả phí bằng USDT hoặc LINK**. Tài liệu tổng hợp kết quả nghiên cứu kênh doanh thu, quyết định đã chốt, danh mục nghiên cứu tiếp theo và danh mục triển khai có mã theo dõi. Kế hoạch pilot 30 ngày và trần **10 triệu đồng** vẫn theo [kế hoạch triển khai](DEPLOYMENT_PLAN.md), nay là **pilot v2: một giao dịch dịch vụ hoàn chỉnh qua API** (QĐ-05).

## Nguyên tắc nền

1. Tiền chính đến từ **khách hàng đang xây với Chainlink**, không đến từ Chainlink. Chương trình của Chainlink là kênh uy tín và thưởng phụ, không phải nguồn sống.
2. Thưởng, grant hoặc hoa hồng Chainlink đặt bằng **0 trong dự toán**, chỉ ghi nhận khi thực thu. Theo [định hướng hệ thống](../governance/LARKLINK_SYSTEM_SPEC.md).
3. Dự án và mọi hồ sơ kinh doanh dùng tên **Larklink**; danh xưng OPC không còn dùng. Khi nói chuyện với khách là **Independent Chainlink Integration & Support / Tích hợp Chainlink**. Chỉ dùng danh xưng đại lý/đối tác khi có văn bản cho phép của Chainlink.
4. Chưa ghi điều khoản thu USDT/LINK vào hợp đồng trước khi kế toán Việt Nam có kết luận riêng về phương thức thu và cách ghi nhận.
5. **Nền tảng và tích hợp là trục chính.** Mỗi đơn để lại một tài sản tái sử dụng — kết nối hoặc chức năng mà đơn sau dùng lại được. Ba hướng tích hợp ưu tiên: **hệ thống của khách, mạng lưới Chainlink và hệ thống thanh toán**. Cuộc thi, bug bounty và case study là kênh tên tuổi phụ, đi sau khi có tích hợp thật với người dùng thật. Việc cần trả phí dữ liệu, kiểm định hoặc deploy production vẫn xin Founder quyết định riêng.

## Quyết định của Founder · 27/11/2026

| Mã | Quyết định | Nội dung |
|---|---|---|
| **QĐ-01** | Kênh thu USDT/LINK | Thu thẳng USDT/LINK vào ví của Larklink, áp ngưỡng hai tầng theo giá trị đơn để kiểm soát rủi ro. Chi tiết ở mục Cơ chế thu USDT/LINK |
| **QĐ-02** | Dự thi và uy tín | 6 tháng tới **không dự thi**; ưu tiên bug bounty và hai case study. Khi hoàn tất ưu tiên thì lập kế hoạch dự thi **ETHGlobal 2027, track Chainlink-Powered Upgrade (Continuity)**, nộp bản nâng cấp Larklink |
| **QĐ-03** | Giá quốc tế | Mô hình giá **theo phân khúc khách (value-based)**: đội Web3 startup một mức, đội finance/RWA mức cao hơn cho cùng gói. Chi tiết ở mục Giá quốc tế |
| **QĐ-04** | Thứ tự ưu tiên | Nền tảng, hạ tầng, tính năng và tích hợp với ba hệ thống — **hệ thống của khách, mạng lưới Chainlink, hệ thống thanh toán** — là trục chính. Cuộc thi và bug bounty chỉ là kênh tên tuổi phụ, không quyết định lịch phát triển sản phẩm |
| **QĐ-05** | Pilot v2 | Một giao dịch dịch vụ hoàn chỉnh qua API: cửa vào bán gói DF bốn ca, **đầu ra bàn giao là endpoint kiểm chính sách feed** mà hệ thống khách gọi lại được. Sáu thước đo (3 tín hiệu + tái lập + lỗi + vốn). 30 ngày tính từ lệnh mở nhận đơn của Founder, áp cho **hoàn tất lõi + ký đơn**. Ghi ngày mở thực tế trong [kế hoạch triển khai](DEPLOYMENT_PLAN.md#đánh-giá-kết-quả-pilot). Nối API theo lịch khách, đơn ký trong kỳ vẫn thuộc pilot |
| **QĐ-06** | Khách và thu pilot | Tìm khách bằng **outbound trực tiếp** (danh sách + kịch bản chào). Trong khi chờ kết luận kế toán (R-02), **thu VND/chuyển khoản**; USDT/LINK mở sau |
| **QĐ-07** | Sàn giá cứng | DF **không dưới 300 USD**, tích hợp **không dưới 3.000 USD**; dưới sàn là không nhận |
| **QĐ-08** | Ví thu | Ví do **Founder tạo, quản lý và giữ khóa** (nền tảng ví theo nghiên cứu R-09), không dùng multisig. Giữ **~30% LINK** nhận được, phần còn lại đổi trả chi phí hoặc giữ USDT |
| **QĐ-09** | Vận hành pilot | **Local là nguồn sự thật**, Site chỉ dùng demo. CORE-05: giữ hồ sơ kỹ thuật **90 ngày** từ Đóng, Hủy hoặc Từ chối, bản sao lưu hết chu kỳ trong **30 ngày** tiếp theo. SLA phản hồi gói dịch vụ: **3 ngày làm việc** |
| **QĐ-10** | Giá gói DF pilot | Giữ **~115 USDT** (~3 triệu đồng) cho gói DF pilot để đo sức mua (đợt 3, 27/11/2026). Sửa QĐ-07 ở phần sàn: sàn DF ≥ 300 USD áp cho báo giá quốc tế và sau pilot; sàn tích hợp ≥ 3.000 USD giữ nguyên mọi thời điểm |
| **QĐ-11** | Thu gọn ngách (đợt 4, 30/11/2026) | **Một sản phẩm duy nhất: Larklink Feed Policy Check** (gộp micro-product O01+O02). Pilot v2 là **giao dịch thương mại đầu tiên của chính sản phẩm này**. CLI gộp là bản **mở nguồn (L2)** ra cộng đồng sau khi lõi ổn định. CCIP chỉ tham gia ở **giai đoạn đóng góp** theo nguyên tắc R-11, sau khi lõi hoàn thành. Ngách Stablecoin Reconciliation giữ nguyên **trạng thái hàng chờ**, chỉ mở theo điều kiện R-10-B1. Chọn A1+B1+C1 của R-10 |

Ghi chú cập nhật 27/11/2026:

- Theo [nghiên cứu R-05](research/R-05_BUG_BOUNTY.md): thưởng bug bounty hiện trả **USDC** (Immunefi) hoặc thưởng qua nền tảng (HackerOne), **không phải LINK** như giả định khi chốt QĐ-02. Quyết định giữ nguyên, chỉ sửa giả định về đồng trả thưởng.
- **Sửa QĐ-02 (đợt 2):** bug bounty **gác hẳn** đến sau tích hợp đầu tiên có người dùng thật. Phần dự thi ETHGlobal 2027 track Continuity giữ nguyên, khởi động sau tích hợp đầu tiên.
- **Sửa QĐ-01 (đợt 2):** ví thu là ví Founder tự quản lý theo QĐ-08 (không dùng multisig), tỷ lệ giữ LINK chốt **~30%**. Ngưỡng hai tầng giữ nguyên. Trong khi chờ kết luận kế toán, pilot thu VND/chuyển khoản theo QĐ-06.
- **Sửa QĐ-07 (đợt 3, 27/11/2026 — QĐ-10):** riêng gói DF pilot giữ giá **~115 USDT** (~3 triệu đồng); sàn DF ≥ 300 USD áp từ sau pilot và cho báo giá quốc tế. Sàn tích hợp ≥ 3.000 USD không đổi.
- **QĐ-11 (đợt 4, 30/11/2026):** thu gọn ngách thành một sản phẩm duy nhất **Larklink Feed Policy Check**. Nguồn: [R-10](research/R-10_NGACH_SAN_PHAM.md), [R-11](research/R-11_KIEM_CHUNG_TRUONG_SAN_PHAM.md). Kế hoạch xây dựng và bóc tách tính năng: [BUILD_PLAN_FEED_POLICY_CHECK](../Functions/Larklink%20Feed%20Policy%20Check/BUILD_PLAN_FEED_POLICY_CHECK.md).

## Bốn hướng phát triển

| Hướng | Nội dung | Dạng thu | Vốn | Giai đoạn |
|---|---|---|---|---|
| **H1 · Tích hợp và nghiệm thu** | DF là cửa vào giá thấp, việc tích hợp đọc feed, PoR, CCIP vào ứng dụng khách là hóa đơn lớn | USDT/LINK/VND | Sức lao động + RPC trong trần | GĐ1 bán DF, GĐ2 mở tích hợp |
| **H2 · Retainer giám sát** | Gói theo dõi độ mới feed và SLA sự cố theo tháng trên portal đã dự kiến | USDT/LINK/tháng | Hạ tầng portal nhỏ | GĐ3, gắn bước 5 kế hoạch |
| **H3 · CRE đúng làn sóng** | Chainlink hướng dev sang CRE (Functions, Automation không còn được khuyến khích); dịch vụ mô phỏng CRE là bản nâng cấp Larklink dự kiến dự thi ETHGlobal 2027 | Giải thưởng USD + đơn hàng CRE | ~0 | Sau tích hợp đầu tiên có người dùng thật |
| **H4 · Uy tín vốn ~0** | Case study ẩn danh viết từ đơn thật; bug bounty **đã gác** (QĐ-02 sửa); chứng chỉ Chainlink miễn phí làm hồ sơ năng lực | Danh tiếng | 0 | Sau tích hợp đầu tiên |

Chi tiết từng hướng:

- **H1.** Giá nội địa giữ bảng VND trong kế hoạch để đo sức mua. Giá quốc tế theo mô hình phân khúc ở mục Giá quốc tế. Khối lượng tích hợp phụ thuộc ứng dụng khách, báo riêng theo yêu cầu.
- **H2.** Nội dung tối thiểu: giám sát một feed theo chính sách độ mới đã duyệt, thông báo khi quá hạn hoặc không đọc được, báo cáo tháng có bằng chứng. Đây là phần biến việc một lần thành dòng tiền đều.
- **H3.** Kỳ [Convergence 2026](https://chain.link/hackathon) chứng minh CRE là mặt hàng đúng hướng (track CRE & AI giải 17.000 USD trong tổng giải hơn 120.000 USD). Theo QĐ-02 và QĐ-04, cuộc thi chỉ là kênh tên tuổi và kiến thức, không quyết định lịch phát triển sản phẩm. Đích dự thi là [ETHGlobal 2027](https://ethglobal.com/events/newyork2026/prizes/chainlink) track **Chainlink-Powered Upgrade (Continuity)** với bản nâng cấp Larklink có giao diện mô phỏng CRE — bài dự thi đồng thời là sản phẩm bán hàng, khởi động kế hoạch **sau tích hợp đầu tiên có người dùng thật**.
- **H4.** Bug bounty của Chainlink trả **USDC** trên [Immunefi](https://immunefi.com/bug-bounty/chainlink/information/) (tới 3.000.000 USD một ca Critical) hoặc thưởng qua nền tảng theo thang 100–100.000 USD trên [HackerOne](https://hackerone.com/chainlink), **không trả LINK**; điều khoản cấm công bố chi tiết nên không dùng được làm nội dung marketing. Theo QĐ-02 đã sửa, bug bounty **gác hẳn đến sau tích hợp đầu tiên có người dùng thật** — hồ sơ nghiên cứu giữ tại [R-05](research/R-05_BUG_BOUNTY.md) để mở lại khi cần. [Chainlink Certifications](https://chain.link/blog/smartcon-2024-recap) miễn phí, dùng treo hồ sơ năng lực. Mỗi đơn hàng bàn giao xong viết một case study ẩn danh theo [ranh giới bảo mật](../governance/SECURITY_BOUNDARY.md). Mô hình tham chiếu: [77 Innovation Labs](https://www.77innovationlabs.com/en) — công ty độc lập tự định vị chuyên giải pháp Chainlink.

## Giá quốc tế (theo QĐ-03)

Cùng gói DF guided acceptance (bốn ca, chạy cùng kỹ sư khách trên một luồng staging); chỉ khác cách định giá theo phân khúc, không bán gói "chỉ kiểm feed". Niêm yết bằng USD, quy đổi LINK/USDT theo tỷ giá tại thời điểm phát hành chứng từ.

| Phân khúc | DF (gói bốn ca) | Tích hợp feed/PoR/CCIP | VAL · RES · CRE kèm riêng |
|---|---:|---:|---|
| Đội Web3 startup | 450 USD | 5.000–8.000 USD | Giữ đúng tỷ lệ bảng VND (≈ 17% · 33% · 67% giá DF) |
| Đội finance, RWA có tài sản on-chain | 900–1.200 USD | 10.000 USD trở lên | Tương tự, báo theo phạm vi |

Mức sàn tham khảo để không rơi vào cuộc đua xuống đáy, Founder điều chỉnh theo từng đơn: DF không dưới 300 USD, tích hợp không dưới 3.000 USD. Cách phân loại khách ngay từ tiếp nhận bổ sung vào CORE-01. Bảng giá bản 0.1 là đầu ra của GR-01.

## Kênh doanh thu qua nghiên cứu

Trạng thái các chương trình tính đến 27/11/2026:

| Kênh | Dạng thu | Trạng thái | Đưa vào dự toán |
|---|---|---|---|
| Phí dịch vụ khách (DF/VAL/RES/CRE, tích hợp) | USDT/LINK/VND | Sẵn sàng, đang pilot | **Có** |
| Retainer giám sát | USDT/LINK/tháng | Thiết kế sau pilot | Có khi có gói |
| Bug bounty (Immunefi, HackerOne) | USDC hoặc thưởng qua nền tảng | **Gác** đến sau tích hợp đầu tiên có người dùng thật (QĐ-02 đã sửa), xem [R-05](research/R-05_BUG_BOUNTY.md) | Không, ghi nhận khi nhận |
| Case study ẩn danh → khách mới | Đơn hàng mới | Viết từ đơn thật **sau tích hợp đầu tiên** (GR-03) | Không |
| Hackathon (ETHGlobal 2027 Continuity) | USD giải thưởng | Kênh tên tuổi phụ (QĐ-04); khởi động kế hoạch sau tích hợp đầu tiên (GR-04) | Không, ghi nhận khi nhận |
| Chainlink Certifications | Uy tín | Đang mở, miễn phí | Không |
| Community Grant Program | — | **Đã đóng** ([nguồn](https://grants.watch/orgs/chainlink)) | Không |
| Build / Ecosystem Rewards | Token dự án | Claims **kết thúc 07/07/2026**; Build chuyển sang thỏa thuận thương mại trả bằng LINK ([nguồn](https://chain.link/blog/build-program-evolution)) | Không. Dự án tham gia Build/SCALE là **tệp khách tiềm năng** cho H1 |

Điểm rút ra: không trông chờ tiền từ phía Chainlink. Giá trị của các chương trình là uy tín, quan hệ và tệp khách — còn tiền thu về do Larklink tự bán dịch vụ.

## Cơ chế thu USDT/LINK (theo QĐ-01)

**Kênh thu thẳng là mặc định:** mọi đơn đều được chào tùy chọn trả USDT hoặc LINK vào ví của Larklink. Ví do **Founder tạo, tự quản lý và giữ khóa** (QĐ-08) trên nền tảng ví chọn theo nghiên cứu **R-09**; chỉ địa chỉ ví được ghi trong tài liệu chào bán, khóa và seed không lưu trong Git. Ngưỡng hai tầng kiểm soát rủi ro trên đơn lớn:

| Ngưỡng đơn | Cách thu |
|---|---|
| **≤ 500 USD** | Thu thẳng 100% USDT/LINK vào ví Larklink |
| **> 500 USD** | Thu kết hợp: tối đa **30%** giá trị bằng LINK/USDT vào ví Larklink (tỷ lệ chốt theo từng đơn), phần còn lại qua dịch vụ trung gian đổi sang tiền pháp định về tài khoản ngân hàng |

- **Báo giá bằng USD**, chốt số lượng LINK hoặc USDT tại thời điểm phát hành chứng từ thanh toán. Mức giá quy đổi ghi rõ trong đơn/hợp đồng để không chịu biến động sau khi cam kết.
- **USDT** ưu tiên đổi trả chi phí vận hành hoặc giữ theo quyết định của Founder. **LINK** giữ **~30%** nhận được như tài sản nghề nghiệp (QĐ-08), phần còn lại đổi trả chi phí. Phần quy đổi qua trung gian cần chứng từ đầy đủ, lựa chọn dịch vụ theo **R-07**.
- **Điều kiện chặn trước khi nhận đồng crypto đầu tiên:** kế toán Việt Nam kết luận về chủ thể ký, hóa đơn, thuế, chứng từ dịch vụ xuất khẩu và cách ghi nhận thu bằng tài sản số theo [Nghị định 254/2026/NĐ-CP](https://xaydungchinhsach.chinhphu.vn/toan-van-nghi-dinh-so-254-2026-nd-cp-ve-hoa-don-dien-tu-chung-tu-dien-tu-119260713164251972.htm) và các văn bản liên quan. Kết luận lưu ở kho hạn chế quyền. **Trong khi chờ kết luận, pilot thu VND/chuyển khoản** (QĐ-06); điều khoản thu USDT/LINK chưa đưa vào hợp đồng. Xem mục pháp lý trong [kế hoạch triển khai](DEPLOYMENT_PLAN.md).
- **Rào chắn phát ngôn:** mọi trang chào bán, hồ sơ năng lực và điều khoản đều giữ định vị độc lập. Muốn nhắc quan hệ với Chainlink cần văn bản và Founder duyệt.

## Lộ trình ba giai đoạn

| Giai đoạn | Việc chính | Điều kiện chuyển giai đoạn |
|---|---|---|
| **GĐ1 · Pilot v2 — một giao dịch hoàn chỉnh** | Xây lõi nền tảng (INT-01, PLT-02–04, INT-03) và ký đơn DF đầu tiên trong 30 ngày; nối API vào staging của khách theo lịch họ. Thu VND/chuyển khoản. Chứng chỉ Chainlink tranh thủ làm, không giành giờ của trục nền tảng | Sáu thước đo trong [kế hoạch](DEPLOYMENT_PLAN.md) đạt, có tích hợp thật với người dùng thật |
| **GĐ2 · Mở bán quốc tế** | Bảng giá theo phân khúc và mẫu điều khoản USDT/LINK (GR-01, GR-02, GR-06); mở phạm vi bán từ nghiệm thu sang tích hợp. Sau tích hợp đầu tiên có người dùng thật thì viết case study (GR-03) và lập kế hoạch dự thi ETHGlobal 2027 (GR-04) | GR-01, GR-02 hoàn tất và Founder duyệt |
| **GĐ3 · Dòng tiền đều** | Bán gói retainer giám sát, đúc kết case study, khi dòng tiền ổn mới bàn quan hệ chính thức với Chainlink qua kênh giải pháp. Lúc này mới xem lại bug bounty và hướng data provider / node operator (R-08) | Có khách lặp lại hoặc retainer đầu tiên |

## Danh mục nghiên cứu

| Mã | Hạng mục | Đầu ra cần có | Người duyệt |
|---|---|---|---|
| **R-01** | Giá thị trường dịch vụ tích hợp và kiểm thử Chainlink theo hai phân khúc (đối chiếu 77 Innovation Labs, thị trường freelancer quốc tế) | Biên bản so giá và hai mức theo phân khúc cho GR-01 | Founder |
| **R-02** | Kết luận kế toán và pháp lý cho thu USDT/LINK, hóa đơn, thuế và chứng từ xuất khẩu — **điều kiện chặn** | Văn bản kết luận của kế toán lưu kho hạn chế quyền | Founder và kế toán |
| **R-03** | Trademark Guidelines của Chainlink (trang chi tiết dẫn từ [brand-assets](https://chain.link/brand-assets)) | Checklist rà tên, logo, lời chào bán trước công bố | Founder |
| **R-04** | Lịch và cơ cấu giải ETHGlobal 2027 track Chainlink-Powered Upgrade (Continuity) | Kế hoạch dự thi GR-04, khởi động khi ưu tiên GĐ1 xong | Founder |
| **R-05** | Phạm vi và điều khoản bug bounty · [Nghiên cứu R-05](research/R-05_BUG_BOUNTY.md) đã có | **Đã chốt: gác** đến sau tích hợp đầu tiên (sửa QĐ-02). Giữ hồ sơ để mở lại | Founder |
| **R-06** | Danh sách dự án Build/SCALE và khách Web3/RWA tiềm năng · dùng cho bộ outbound GR-07 · [Nghiên cứu R-06](research/R-06.md) bản 0.1 | Tệp khách tiềm năng cho H1, kèm kênh tiếp cận | Founder |
| **R-07** | Dịch vụ trung gian đổi USDT/LINK sang tiền pháp định có chứng từ (phục vụ đơn > 500 USD) | So sánh phí, điều kiện hỗ trợ tại Việt Nam và mẫu chứng từ | Founder |
| **R-08** | Điều kiện trở thành data provider hoặc node operator của Chainlink (hướng GĐ3+, không tính thu nhập GĐ1–2) | Hồ sơ điều kiện, cơ chế trả phí và track record cần có | Founder |
| **R-09** | Nền tảng ví và mạng nhận USDT/LINK cho ví Founder tự quản lý (QĐ-08) · [Nghiên cứu R-09](research/R-09_VI_THU.md) bản 0.1 | Khuyến nghị nền tảng ví, mạng nhận và cách theo dõi khoản thu để đối soát | Founder |

## Danh mục triển khai

| Mã | Hạng mục | Phụ thuộc | Bằng chứng hoàn thành | Quyết định Founder |
|---|---|---|---|---|
| **GR-01** | Bảng giá quốc tế theo phân khúc (QĐ-03): DF 450 / 900–1.200 USD, tích hợp 5.000–8.000 / 10.000+ USD, mức sàn tham khảo | R-01 | Bảng giá bản 0.1 có ngày, phân khúc, mức và phạm vi tính giá | Duyệt giá |
| **GR-02** | Mẫu điều khoản thanh toán USDT/LINK: kênh thu thẳng vào ví, ngưỡng hai tầng 500 USD và quy tắc khóa tỷ giá tại thời điểm phát hành chứng từ | R-02 | Mẫu điều khoản và quy tắc tỷ giá trong hợp đồng mẫu | Duyệt điều khoản |
| **GR-03** | Hồ sơ năng lực một trang và hai case study ẩn danh | Tích hợp đầu tiên có người dùng thật | Hồ sơ đã duyệt, không lộ dữ liệu khách theo ranh giới bảo mật | Duyệt phát ngôn |
| **GR-04** | Kế hoạch dự thi ETHGlobal 2027 track Continuity với bản nâng cấp Larklink có giao diện mô phỏng CRE | Ưu tiên GĐ1 xong, R-04 | Hồ sơ dự thi, log mô phỏng và mã nguồn theo quy tắc truy vết | Duyệt phạm vi dự thi |
| **GR-05** | Gói retainer giám sát: phạm vi, SLA, giá và mẫu báo cáo tháng | Bước 5 kế hoạch triển khai | Mẫu chào gói và báo cáo tháng | Duyệt gói và giá |
| **GR-06** | Ví thu của Larklink: Founder tạo và tự quản lý theo R-09, quy trình đối soát khoản thu, giữ ~30% LINK (QĐ-08) | R-02, R-09 | Địa chỉ ví, quy trình đối soát và đổi trả chi phí trong kho hạn chế quyền, ca thử | Duyệt thiết lập ví |
| **GR-07** | Bộ outbound tìm khách: danh sách khách tiềm năng (R-06) và kịch bản chào theo QĐ-06 | R-06 | Danh sách và kịch bản đã duyệt, không dùng danh xưng đối tác Chainlink | Duyệt phát ngôn |
| **GR-08** | Lõi nền tảng pilot v2: INT-01, PLT-02–04, INT-03 theo QĐ-05 | QĐ-05 | Lõi chạy được trên local, idempotency có kiểm thử, đối soát truy được đến khoản thu. [Đặc tả INT-01, PLT-04 và PLT-02](../Functions/Larklink%20Feed%20Policy%20Check/INT-01_PLT-04_SPEC.md) | Founder duyệt đặc tả, phạm vi và nguồn mã/môi trường trước M0 |

Mỗi mục triển khai khi thực hiện cần hồ sơ theo [quy tắc truy vết](../governance/ARTIFACT_LINEAGE.md): yêu cầu, lần chạy, bằng chứng và bản bàn giao gắn cùng mã.

## Tài liệu liên quan

- [Định hướng hệ thống](../governance/LARKLINK_SYSTEM_SPEC.md) — phạm vi và nguyên tắc doanh thu pilot.
- [Kế hoạch triển khai](DEPLOYMENT_PLAN.md) — pilot 30 ngày, trần 10 triệu và điều kiện pháp lý trước khi nhận tiền.
- [Quyền Founder](../governance/FOUNDER_AUTHORITY.md) — các quyết định giá, điều khoản thương mại và phát hành thuộc thẩm quyền Founder.

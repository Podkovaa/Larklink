# Hồ sơ sản phẩm Larklink

**Larklink** là tên sản phẩm và thương hiệu dịch vụ của One Person Company. Larklink hỗ trợ khách tích hợp, nghiệm thu và sử dụng dữ liệu Chainlink với tư cách đơn vị triển khai độc lập. Dòng giới thiệu tiếng Việt là **Tích hợp Chainlink**. Dòng giới thiệu quốc tế là **Independent Chainlink Integration & Support**.

## Dịch vụ

Khi Founder duyệt mở nhận đơn, Larklink nhận đơn DF trước. VAL là phụ lục đề xuất, RES và CRE còn ở giai đoạn diễn tập.

| Dịch vụ | Phạm vi phiên bản đầu |
|---|---|
| Nghiệm thu Data Feeds | Cùng kỹ sư khách chạy bốn ca trên một luồng staging có dùng feed Ethereum, bàn giao endpoint kiểm chính sách feed, hành vi quan sát, bằng chứng và các điểm cần sửa |
| Báo cáo định giá | Dùng giá ETH/USD đủ mới để định giá một số dư do khách cung cấp |
| Theo dõi feed dự trữ RWA | Đọc một feed PoR có sẵn theo yêu cầu, ghi mốc cập nhật và kết quả so ngưỡng |
| Mô phỏng workflow CRE | Chuẩn bị đầu vào và ca thử, kỹ sư chạy CLI rồi đưa kết quả vào hồ sơ bàn giao |

## Bản mẫu và nguồn mã

- [Site Larklink riêng tư](https://opc-reserve-studio.oaknutmeg8.chatgpt.site) dùng để xem danh mục, tạo hồ sơ CRE và trải nghiệm luồng theo yêu cầu. Lịch sử demo lưu theo từng trình duyệt.
- Bản Windows **Larklink - Local.zip** là gói chạy Node cục bộ đã bàn giao trong chat. Hai phép đọc đã kiểm chứng là ETH/USD và WBTC PoR qua Ethereum. Lần kiểm thử trước trên Site riêng tư trả lỗi RPC.
- Demo đối chiếu dự trữ cà phê sử dụng dữ liệu mẫu và minh họa cách ghi nhận chênh lệch hoặc thiếu bằng chứng.
- [Mã Node của gói Windows](baseline/larklink-local.mjs) là bản đối chiếu lấy nguyên byte từ ZIP đã giao. SHA-256 của tệp nguồn là `b75269ed03154fed229fbd83203b63bc0b33aa26a8012664f9cfeae76dc0550d`. SHA-256 của ZIP là `85014eecde57125cd3675415d550b23c7d17ac2444abc31a53d7dd6c380c5370`. Có thể kiểm tệp bằng `Get-FileHash .\baseline\larklink-local.mjs -Algorithm SHA256` từ thư mục tài liệu này. Bản này đọc `latest` và giữ lịch sử demo ở trình duyệt.
- Nguồn đề xuất cho bản phát hành DF là repo Larklink. Checkout Site phục vụ bản trình diễn. Bước 1 của kế hoạch giao Founder chốt nguồn phát hành và kỹ sư ghi commit, hash gói, runtime và môi trường thực chạy. Bản demo chưa qua điều kiện tái lập cho đơn khách. [Quy tắc truy vết](../../governance/ARTIFACT_LINEAGE.md)

## Tài liệu thực hiện

- [Đặc tả CORE-01, CORE-02 và DF-01](../../Functions/Larklink%20Feed%20Policy%20Check/CORE-01_CORE-02_DF-01_SPEC.md) gồm mẫu tiếp nhận, vòng đời hồ sơ và các ca nghiệm thu ETH/USD.

- [Phân rã chức năng](../../Functions/Larklink%20Feed%20Policy%20Check/FUNCTIONAL_DECOMPOSITION.md) gồm việc cần làm, đầu ra và câu hỏi nghiệp vụ.
- [Kế hoạch xây dựng Feed Policy Check](../../Functions/Larklink%20Feed%20Policy%20Check/BUILD_PLAN_FEED_POLICY_CHECK.md) gồm timeline theo ngày công, phạm vi và tiêu chí nghiệm thu theo QĐ-11.
- [Đặc tả INT-01, PLT-04 và PLT-02](../../Functions/Larklink%20Feed%20Policy%20Check/INT-01_PLT-04_SPEC.md) là bản trình Founder duyệt trước M0.
- [Hồ sơ chuẩn bị nhận đơn DF](../../Functions/Larklink%20Feed%20Policy%20Check/PILOT_KICKOFF.md) gồm việc cần chuẩn bị cho buổi phân tích đầu tiên.
- [Kế hoạch triển khai và ngân sách](../DEPLOYMENT_PLAN.md) quy định thứ tự thực hiện.
- [Hướng phát triển kinh doanh](../GROWTH_DIRECTION.md) ghi định hướng doanh thu và lộ trình kinh doanh.
- [Ranh giới bảo mật](../../governance/SECURITY_BOUNDARY.md) và [truy vết hồ sơ](../../governance/ARTIFACT_LINEAGE.md) áp dụng khi dùng dữ liệu khách hàng.

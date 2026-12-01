# Larklink Feed Policy Check

Larklink là dịch vụ tích hợp Chainlink độc lập. Dịch vụ DF kiểm một feed **ETH/USD trên Ethereum Mainnet** cho một hồ sơ staging, ghi bằng chứng theo mã lần chạy và bàn giao **PDF, JSON và phụ lục AC-23**. Hệ thống dùng SHA-256 để kiểm tính toàn vẹn của bằng chứng và báo cáo. Quyết định ký, duyệt và bàn giao có tham chiếu và danh tính người thao tác trong hồ sơ.

## Cài CLI

Cần Node.js **22.13 trở lên**, npm và Python 3 có ReportLab. Windows mặc định gọi `python`, macOS và Linux gọi `python3`. Có thể đặt `LARKLINK_M2_PYTHON` để dùng môi trường Python đã chuẩn bị. Font mặc định là Arial trên Windows/macOS hoặc DejaVu Sans trên Linux. Có thể chọn hai file TTF có glyph tiếng Việt bằng `LARKLINK_M2_FONT` và `LARKLINK_M2_FONT_BOLD`.

Tại thư mục gốc của checkout:

```text
npm pack --ignore-scripts
npm install --global --offline --no-audit --no-fund ./larklink-plugin-0.2.0.tgz
larklink --help
```

Có thể bỏ `--global` để cài trong một thư mục người vận hành và gọi `npm exec --offline -- larklink --help` tại đó. Gói nội bộ không có phụ thuộc npm bên ngoài. Cấu hình ReportLab ở môi trường Python được phép trước khi thử kết xuất PDF.

## Vận hành dịch vụ DF

- **CORE-01/02 và DF-01** dùng `larklink ops <technical.sqlite> serve` và `larklink df apply <plan.json>` để tiếp nhận hồ sơ, ghi đơn đã ký và xử lý theo revision của backend.
- **DF-02/03 và INT-01** chạy `larklink api <technical.sqlite> serve <build-manifest.json>`. API mặc định ở `127.0.0.1:4311`, endpoint khách là `POST /v1/feed-checks` và `GET /v1/feed-checks/{runId}`. Màn hình Ops nội bộ mặc định ở `127.0.0.1:4322`. Dùng HTTPS riêng cho API staging của khách.
- **CORE-03 và DF-04** ghi bốn ca AC-23, dựng, duyệt và ghi bàn giao báo cáo. `larklink df export` lấy đúng phiên bản đã bàn giao.
- **INT-03 và CORE-05** ghi chuyển khoản VND ở sổ riêng, liên kết phiên bản đã giao, đóng phiếu, thu hồi khóa và áp dụng chính sách lưu giữ.

Xem [lệnh, cấu hình và ví dụ plan](plugins/larklink/README.md), [quy trình DF](products/larklink/pilot/README.md), [kế hoạch triển khai](products/DEPLOYMENT_PLAN.md) và [phân rã chức năng](Functions/Larklink%20Feed%20Policy%20Check/FUNCTIONAL_DECOMPOSITION.md).

## Chạy kiểm thử

```text
npm test
npm run test:cli
```

`npm test` chạy suite 26 ca. Đặt thêm `LARKLINK_M2_PLAYWRIGHT` (đường dẫn tới `index.mjs`) và `LARKLINK_M2_CHROME` (đường dẫn tới trình duyệt Chrome/Chromium) để chạy ca màn hình vận hành và tải PDF. `npm run test:cli` tạo tarball, cài ngoại tuyến vào thư mục tạm và chạy luồng CLI bằng dữ liệu mẫu qua HTTP loopback.

# Vận hành luồng dịch vụ DF trên local

Luồng xử lý gồm tiếp nhận hồ sơ, ghi nhận đơn đã ký và cửa sổ staging, cấp khóa, chạy API, ghi bốn ca AC-23, duyệt và bàn giao, đối soát VND, đóng và lưu giữ hồ sơ. Hồ sơ mẫu dùng một feed ETH/USD trên Ethereum Mainnet. [Quyết định của Founder](../../../artifacts/product/2026-12-01_LARKLINK_DF_E2E_APPROVAL.md)

## Chạy diễn tập đầy đủ

Từ gốc repo hoặc thư mục giải nén bản dựng, chạy:

```powershell
node --test products/larklink/pilot/e2e.test.mjs
```

Dùng Node có `node:sqlite` và Python có ReportLab. Đặt `LARKLINK_M2_PYTHON` để chọn đường dẫn Python nếu cần. Đặt `LARKLINK_M2_PLAYWRIGHT` đến `index.mjs` của Playwright và `LARKLINK_M2_CHROME` đến Chrome để kiểm cả thao tác trên trình duyệt. Bài kiểm tạo kho kỹ thuật, sổ phí riêng và staging mẫu trong thư mục tạm. Các phản hồi RPC có kiểm soát tái hiện bốn ca.

## Mở màn hình và API local

Dùng cùng tệp SQLite trong hai tiến trình. Chuẩn bị khóa Vận hành và Chỉ xem riêng biệt theo [hướng dẫn M2](../../../artifacts/qa/2026-12-01_LARKLINK_M2/README.md#chạy-bản-dựng). Chạy mỗi lệnh từ gốc bản dựng trong một cửa sổ riêng.

```powershell
node products/larklink/m1/main.mjs ../runs.sqlite serve ../build-manifest.json 4311
node products/larklink/m2/main.mjs ../runs.sqlite serve 4322
```

Mở [màn hình vận hành](http://127.0.0.1:4322). Trong **Tiếp nhận hồ sơ DF**, nạp [hồ sơ staging mẫu](staging-local.sample.json) hoặc một bản từ [mẫu staging](../m3/staging-request.example.json) được điền riêng trong kho có phân quyền. Chọn dữ liệu mẫu cho diễn tập. Ghi mã đơn, tham chiếu hợp đồng và phiếu kết nối, giờ UTC mở/đóng theo định dạng `yyyy-MM-ddTHH:mm:ss.fffZ`. Sau xác nhận, chuyển hồ sơ **Sẵn sàng**.

Cấp khóa bằng `key-add-staging` theo [quy trình cấp và thu hồi khóa](../m3/STAGING_HANDOFF.md#cấp-đổi-và-thu-hồi-khóa). Chọn hạn nằm trong cửa sổ hồ sơ. Backend dùng [hướng dẫn INT-01](../m3/API_GUIDE.md). Sau mỗi phép kiểm chốt, chuyển lại Sẵn sàng để chạy ca mới. Nếu đây là lần thử lại lỗi đã duyệt, ghi mã lần lỗi trong thao tác Sẵn sàng và gửi mã đó từ backend.

Màn hình **Ma trận AC-23** cho phép ghi **Đạt**, **Cần xử lý** hoặc **Chưa kiểm**. Dòng Đạt và Cần xử lý tham chiếu lần chạy đúng loại ca, kèm hành vi quan sát, chứng cứ đã lọc và người xác nhận. Dòng Chưa kiểm có lý do hoặc bước tiếp theo. Ghi đủ bốn dòng, tạo hoặc làm mới bản nháp, duyệt rồi ghi bàn giao. Tải JSON, PDF và phụ lục AC-23 theo đúng phiên bản. Khi mở lại và sửa, phiên bản đã bàn giao vẫn truy được.

## Sổ thực thu riêng

Đặt tệp sổ trong thư mục ngoài Git với quyền Windows giới hạn cho người phụ trách tài chính được duyệt. Dùng đường dẫn riêng khỏi SQLite kỹ thuật và các bản sao kỹ thuật. Quyền tệp do hệ điều hành quản lý. API và màn hình vận hành dùng kho kỹ thuật. Phần đối soát mẫu trước đây dành cho hồ sơ diễn tập M2.

```powershell
$ledger = 'C:/path-to-restricted-finance/receipts.sqlite'
$technical = '../runs.sqlite'
$request = 'HS-DF-E2E-SAMPLE'
$order = 'DF-E2E-SAMPLE'
$entry = 'products/larklink/pilot/main.mjs'
node $entry $ledger open $technical $request 'C:/path-to-restricted-finance/fee.json'
node $entry $ledger link-report $technical $request 1
node $entry $ledger receive $order 'C:/path-to-restricted-finance/receipt.json'
node $entry $ledger show $order
```

`fee.json` dùng các trường `baseVnd`, `taxVnd`, `quoteRef`, `invoiceRef`, `actor`. `invoiceRef` là tham chiếu hóa đơn hoặc hồ sơ lập hóa đơn theo mốc kế toán xác nhận. `receipt.json` dùng `bankRef`, `creditedVnd`, `creditedAt` (UTC ISO có mili giây), `actor`. Ghi số VND thực nhận từ chứng từ chuyển khoản. Sổ cập nhật trạng thái chờ thu, thu một phần, khớp hoặc thu thừa. Nhập lại đúng chứng từ giữ nguyên số thực thu. Dùng phiên bản báo cáo đã bàn giao khi liên kết vào sổ.

Thu hồi khóa và đóng hồ sơ sau bàn giao theo thỏa thuận. Bảo trì, sao lưu và khôi phục dữ liệu kỹ thuật theo [quy trình CORE-05](../../../artifacts/qa/2026-12-01_LARKLINK_M2/README.md#vận-hành-lưu-giữ). Sổ tài chính áp dụng lịch lưu riêng đã được kế toán xác nhận.

## Điều kiện chuyển sang đơn thật

Founder phát lệnh mở nhận đơn. Hồ sơ của khách điền chủ thể, báo giá VND, điều kiện hóa đơn, phiên bản chính sách, kết nối HTTPS riêng và cửa sổ được hai bên xác nhận. Nghiệm thu AC-23 được chạy lại trên staging của khách và ghi bằng chứng của chính luồng đó.

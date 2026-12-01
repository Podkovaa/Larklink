# Vận hành dịch vụ DF với larklink

[Cài CLI từ tarball gốc](../../README.md#cài-cli). Dùng thư mục kỹ thuật có quyền giới hạn, chứa database, manifest và phiếu đầu vào. Tạo thư mục riêng cho sổ tài chính, chỉ cấp quyền hệ điều hành cho vai trò cần đối soát. Dùng dữ liệu mẫu hoặc đã ẩn danh trong Git.

## Khởi động

```text
larklink ops <technical.sqlite> serve
larklink api <technical.sqlite> serve <build-manifest.json>
```

Ops chỉ nghe loopback. Đặt ba khóa khác nhau trong kho bí mật, nạp vào môi trường tiến trình dưới tên `LARKLINK_M2_OPERATOR_KEY`, `LARKLINK_M2_VIEWER_KEY` và `LARKLINK_M2_FOUNDER_KEY`. Đặt `LARKLINK_M2_OPERATOR_ACTOR` và `LARKLINK_M2_FOUNDER_ACTOR` theo người được cấp khóa. Backend lấy người ghi/phê duyệt của đơn dịch vụ từ khóa đã xác thực. Founder dùng khóa riêng để ghi đơn đã ký và đóng đơn. Người vận hành được giao duyệt và bàn giao báo cáo. `LARKLINK_SETTLEMENT_KEY` là khóa base64url của 32 byte ngẫu nhiên, chỉ cấp cho tiến trình Ops và phiên được phép xác nhận đối soát. Sổ thực thu và chứng từ vẫn thuộc kho tài chính riêng.

Trong phiên CLI đặt `LARKLINK_OPS_URL` theo origin do Ops in ra và nạp `LARKLINK_OPS_KEY` theo quyền của thao tác. Khi cần thực hiện phép kiểm từ CLI, nạp khóa API có phạm vi một phiếu qua `LARKLINK_FEED_KEY`. Cấp và thu hồi từ máy vận hành có quyền database:

```text
larklink api <technical.sqlite> key-add-staging <customer> <request-id> <expires-at-utc>
larklink api <technical.sqlite> key-revoke <key-id>
```

Lệnh cấp khóa in token một lần. Chuyển qua kênh cấp khóa được phép và tránh lưu đầu ra vào transcript chung. Nếu từng chạy phiên bản cũ với khóa thật, rà `plugins/larklink/state.json`, thư mục profile cũ và lịch sử Git rồi thu hồi khóa đã lưu hoặc chia sẻ.

## Phiếu lệnh và AC-23

`larklink df apply <plan.json>` đọc backend trước mỗi bước. Plan có `requestId` và các phần có thể áp dụng lại:

| Trường | Nội dung |
|---|---|
| `intake` | `mode` là `sample` hoặc `service`, `profile` có cùng mã với `requestId`. Xem [profile mẫu](../../products/larklink/pilot/staging-local.sample.json). Bổ sung `actor` ở cấp plan cho diễn tập khi Ops chưa cấu hình danh tính theo khóa. |
| `sign` | Nhập `orderId`, `signedRef`, `connectionRef`, `opensAt` và `expiresAt` từ thỏa thuận đã được xác nhận. Thời gian dùng UTC ISO có mili giây. |
| `cases` | Các dòng có mã `normal`, `stale`, `rpc`, `configuration`. Dòng đã kiểm có `runId`, `status`, `expected`, `actual`, `artifactRef`, `confirmedBy` và `origin`. Dòng `not_checked` cần `expected`, `confirmedBy` và `note`. Dòng `needs_action` ghi thêm `note`. |
| `feed` | Nếu CLI gọi API cho một dòng, thay `runId` bằng `check: {idempotencyKey, readyReason}`. Phần `feed` dùng cấu hình [client M3](../../products/larklink/pilot/README.md), với `environment`, `apiBaseUrl`, `pollIntervalMs`, `requestTimeoutMs`, `operationTimeoutMs`, `maxPostAttempts`. CLI lấy mã hồ sơ và policy từ backend. Khi thử lại một run lỗi đã phê duyệt, dùng thêm `check.retryOfRunId`. |
| `report` | `draft` và `approve` nhận `reason`. `deliver` nhận `reason`, `recipient`, `reference`. Chỉ đưa vào các bước đã có quyết định tương ứng. Lệnh ghi bàn giao trong hồ sơ, người vận hành chuyển file qua kênh đã thỏa thuận với khách. |

Có thể tách plan theo lần phê duyệt hoặc áp nhiều bước đã được duyệt trong một lần. Dùng idempotency key ổn định cho cùng một lần chạy nếu tiến trình bị gián đoạn. Nếu có thao tác đồng thời và backend báo xung đột, đọc trạng thái trước khi áp lại. Để sửa hoặc làm mới bản báo cáo, dùng `larklink df action <request-id> report/refresh <input.json>` hoặc `report/reopen`, rồi áp lại bước duyệt và bàn giao.

Cấu hình `local-rehearsal` chỉ dùng loopback cho mẫu. Đơn dịch vụ dùng HTTPS. Điều phối từng ca mô phỏng qua kết nối và fixture đã được chấp thuận. Với ca qua chính ứng dụng khách, đọc revision từ `larklink df status`, rồi gọi `larklink df action <request-id> ready <ready.json>` với `reason` và `expectedRevision`. Sau khi ứng dụng gọi, ghi `runId` đã trả về và tham chiếu log/ảnh đã lọc. Khi chưa quan sát được hành vi ứng dụng, ghi `not_checked`.

```text
larklink df status <request-id>
larklink df export <request-id> <report-version> <restricted-output-dir>
```

Status dùng dữ liệu đã lọc theo quyền backend. Export ghi PDF, JSON và phụ lục AC-23 vào thư mục đã tạo, giữ nguyên file trùng hash khi chạy lại.

## Đối soát và đóng

```text
larklink finance <ledger.sqlite> open <technical.sqlite> <request-id> <fee.json>
larklink finance <ledger.sqlite> receive <order-id> <receipt.json>
larklink finance <ledger.sqlite> link-report <technical.sqlite> <request-id> <report-version>
larklink finance <ledger.sqlite> show <order-id>
larklink df close <request-id> <ledger.sqlite> <close.json>
```

Phí tham chiếu là **115 USDT**, thu **VND qua chuyển khoản**. Xem [định dạng fee và receipt](../../products/larklink/pilot/README.md). `close.json` chứa `reason`. CLI kiểm thực thu khớp và SHA-256 của bản giao mới nhất trước khi gửi xác nhận đóng. Ops kiểm quyền Founder và xác nhận theo mã phiếu, mã đơn, revision và phiên bản báo cáo. Khi đóng, backend chặn quyền gọi API theo hồ sơ. Thu hồi thêm key ID theo thủ tục cấp và thu hồi.

Dùng [phiếu chuẩn bị dữ liệu hóa đơn](INVOICE_TEMPLATE.md) khi đối chiếu với kế toán.

## Nghiệm thu nền tảng

Trên Windows và macOS, cài từ tarball, xác nhận `larklink --help`, rồi chạy `npm test` và `npm run test:cli` từ checkout có dependency kiểm thử. Kiểm PDF có tiếng Việt và đúng phiên bản, chạy lại plan và xác nhận không sinh phiếu hoặc run trùng. Nếu khách chọn iPhone/iPad, nghiệm thu riêng luồng trình duyệt của khách qua staging HTTPS và ghi bằng chứng vào phiếu AC-23. Ops nội bộ dùng loopback.

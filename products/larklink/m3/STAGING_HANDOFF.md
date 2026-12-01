# Phiếu chuẩn bị kết nối staging

**Trạng thái** · Đã chuẩn bị mẫu cấu hình và diễn tập local. Các giá trị môi trường khách chờ hai bên xác nhận. Người vận hành lưu bản đã điền trong kho hồ sơ có phân quyền.

## Cấu hình hai bên xác nhận

| Điều kiện | Phương án chuẩn bị | Giá trị đã duyệt |
|---|---|---|
| Luồng staging và app build | Một backend staging, một luồng nghiệp vụ, ghi phiên bản ứng dụng, kỹ sư phối hợp và cửa sổ thử | Chờ xác nhận |
| Endpoint và TLS | Backend khách gọi HTTPS qua đường truy cập riêng được hai bên duyệt. Lớp HTTPS chuyển đúng hai route INT-01 về runtime Larklink tại `127.0.0.1:4311`. Xác minh hostname, chuỗi chứng chỉ và chế độ truy cập từ backend staging | Chờ hạ tầng, hostname và giới hạn truy cập |
| Route cho khách | Cho phép `POST /v1/feed-checks` và `GET /v1/feed-checks/<runId>`. Chuyển nguyên `Authorization`, `Idempotency-Key`, `Location`, status và JSON. Tắt tự thử lại POST ở lớp trung gian. Màn hình M2 trên cổng 4322 dùng nội bộ | Chờ duyệt đường kết nối |
| Runtime và dữ liệu | Bản dựng có commit và SHA-256. Tệp SQLite và kho hồ sơ nằm tại môi trường local do Larklink vận hành. Chốt nơi giữ bản sao và danh tính được phép | Chờ duyệt nơi chạy và người phụ trách |
| Chính sách DF-01 | ETH/USD Ethereum Mainnet, chain 1, proxy và decimals theo cấu hình đã kiểm. Chốt nguồn metadata, phiên bản, heartbeat, grace, giới hạn nghiệp vụ và người duyệt | Chờ chính sách theo luồng khách |
| Thời hạn endpoint và khóa | Ghi giờ mở và đóng UTC, hạn của từng khóa nằm trong cửa sổ endpoint. Đặt lịch vận hành ngắt route khi cửa sổ kết thúc và ghi người phụ trách | Chờ ngày giờ và người trực |
| Thăm dò và hỗ trợ | Tối thiểu 2 giây giữa GET. Mốc đề xuất 8 giây mỗi HTTP request, 45 giây cho thao tác. Chốt đầu mối kỹ thuật và kênh phản hồi theo SLA 3 ngày làm việc | Chờ hai bên xác nhận |
| Bằng chứng và lưu giữ | Chốt phạm vi dữ liệu, mã lưu chứng cứ, người được truy cập, thời hạn theo CORE-05 và người ký ma trận AC-23 | Chờ xác nhận |

Trước buổi thử, kiểm backend staging đi được qua đường HTTPS đã duyệt, đường ngoài phạm vi bị chặn, và mã lỗi/Location đi qua lớp trung gian đúng như API local. Cấu hình ứng dụng và cấu hình hồ sơ phải cùng mã và phiên bản. [Mẫu backend](staging-client.example.json) · [Mẫu hồ sơ staging](staging-request.example.json)

## Nạp hồ sơ vào kho

Tạo bản riêng của `staging-request.example.json`, điền đủ intake và chính sách đã duyệt. Runtime kiểm trường bắt buộc và tính `maxAgeSec = min(heartbeatSec + graceSec, businessMaxSec)`. Mẫu để các giá trị chưa xác nhận trống để chặn nạp nhầm. Đưa đường dẫn tệp riêng cho lệnh local.

```powershell
$entry = 'products/larklink/m1/main.mjs'
$db = '../runs.sqlite'
$request = 'HS-STAGING-EXAMPLE'
$customer = 'CUSTOMER-EXAMPLE'
node $entry $db request-add-staging ../restricted/staging-request.json operator
node $entry $db status $request
node $entry $db ready $request 0 operator 'Confirmed staging scope and policy'
```

`ready` dùng revision trả từ `status`. Ở bước thử lại đã duyệt, truyền thêm mã lần lỗi vào cuối lệnh `ready`; ứng dụng gửi cùng mã đó trong `retryOfRunId`.

## Cấp, đổi và thu hồi khóa

1. **Cấp.** Xác nhận mã khách, mã hồ sơ, quyền nhận và mốc hết hạn UTC. Từ PowerShell vận hành, đặt `$expiresUtc` theo cửa sổ đã duyệt và nhận kết quả vào biến cục bộ. Chuyển token một lần qua kênh secret đã thống nhất để backend nạp. Ghi `keyId`, mã khách/hồ sơ, người cấp, hạn UTC và tham chiếu chuyển giao. Lệnh liệt kê chỉ hiện metadata, SQLite giữ hash của token.
2. **Đổi.** Cấp khóa mới cho cùng khách và hồ sơ. Nạp vào backend, kiểm GET lần đã biết hoặc POST lặp cùng khóa idempotency và nội dung. Xác nhận giữ nguyên mã lần chạy, rồi thu hồi khóa cũ. Kiểm khóa cũ trả **401**.
3. **Thu hồi.** Thu hồi từng khóa theo `keyId` khi hết cửa sổ, đổi người nhận hoặc có sự cố. Hạn dùng của khóa được runtime áp dụng. Khi kết thúc quyền đối với toàn hồ sơ, dùng `access-revoke` để các khóa còn hợp lệ cũng nhận **404** cho hồ sơ đó. Ghi thời gian, lý do, người thao tác và kết quả kiểm. Ngắt ingress theo cửa sổ đã chốt.
4. **Phục hồi.** Bản SQLite phục hồi theo CORE-05 thu hồi các khóa staging có trong bản sao trước khi xuất tệp. Kiểm quyền, đối chiếu sổ và tái cấp sau khi người vận hành duyệt lại cửa sổ.

```powershell
$issued = node $entry $db key-add-staging $customer $request $expiresUtc | ConvertFrom-Json
node $entry $db key-list $customer
node $entry $db key-revoke $oldKeyId
node $entry $db access-revoke $request operator 'End of staged access window'
```

Nạp token từ `$issued.token` trực tiếp qua kênh được duyệt. Giữ token ngoài Git, log, chat và frontend. `key-add` là lệnh diễn tập cũ theo phạm vi khách. Dùng `key-add-staging` cho luồng staging để áp phạm vi hồ sơ và hạn dùng.

[Hướng dẫn API](API_GUIDE.md) · [Ma trận AC-23](AC-23_MATRIX.md)

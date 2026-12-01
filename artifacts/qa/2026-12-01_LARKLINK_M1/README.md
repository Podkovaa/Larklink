# Nghiệm thu kỹ thuật M1 · Larklink Feed Policy Check

**01/12/2026 · T7–T8 và ba ca qua API local đạt · Chi mới 0 đồng.** Bản dựng Windows local, Node.js v24.15.0 và SQLite tích hợp. [Quyết định chuyển M1](../../product/2026-12-01_LARKLINK_M1_APPROVAL.md)

## T7–T8 · INT-01 và PLT-02

| Ca | Kết quả |
|---|---|
| T7 · Idempotency | 12 POST đồng thời và một lần gửi tuần tự với thứ tự trường JSON khác đều trả cùng mã lần chạy và `Location`. Dùng cùng khóa với nội dung khác trả `409 idempotency_conflict`. Đổi khóa API của cùng khách vẫn tra được lần cũ. Khách khác có phạm vi khóa riêng. |
| T8 · Lần kiểm mới và thử lại | Khóa mới khi hồ sơ đang chạy trả `409 run_in_progress`. Sau khi người vận hành chuyển hồ sơ về Sẵn sàng, phép kiểm mới tạo mã riêng. Thử lại phép kiểm lỗi cần được duyệt, có mã riêng và liên kết lần cũ. |
| T8 · Quyền | GET một lần chạy ngoài quyền và GET mã không tồn tại cùng trả `404 not_found`. Khóa đã thu hồi trả 401. Thu hồi quyền hồ sơ chặn cả GET và POST gửi lặp. |
| PLT-02 · Gián đoạn | Lỗi giữa giao dịch tiếp nhận trả 503 và có thể gửi lại cùng khóa. Sau khi dừng tiến trình, việc đã bắt đầu ghi `run_interrupted` và chuyển Chờ rà soát, việc còn trong hàng chờ chạy tiếp đúng một lần. Lỗi ghi bằng chứng được ghi là `evidence_write_failed` khi kho cho phép chốt lại. |

**13/13** kiểm thử đạt trên gói lấy từ Git, gồm 6 ca M1 và 7 ca hồi quy M0. [Log TAP](acceptance-results.tap)

## Ba ca qua HTTP local

Ba ca dùng JSON-RPC chạy local có dữ liệu và lỗi do bộ kiểm thử kiểm soát. Mỗi ca đi qua POST và GET của INT-01, dùng bộ đọc và máy kiểm từ M0. Bản ghi gồm phản hồi HTTP, mã lần chạy và bằng chứng nội bộ tương ứng.

| Ca | POST → GET | Trạng thái và kết luận |
|---|---|---|
| T2 · Quá hạn 7.201 giây | 202 → 200 | `completed / stale`, lý do `max_age_exceeded`. Giữ quan sát cùng nhãn quá hạn. |
| T4 · RPC timeout | 202 → 200 | `system_error / unreadable`, lý do `rpc_timeout`. Quan sát trống. |
| T3 · Sai decimals | 202 → 200 | `completed / config_mismatch`, lý do `decimals_mismatch`. Quan sát trống. |

[Bằng chứng HTTP](local-http-evidence.json)

Đã chạy thêm luồng chuẩn bằng CLI và RPC Ethereum công khai. POST nhận 202 và GET nhận 200 với kết luận `meets_policy`. Hai lệnh đọc dùng cùng block và mã bằng chứng khớp giữa API và kho. Các ca trên ứng dụng khách vẫn ghi **Chưa kiểm**. [Log chạy với feed thật](cli-live-smoke.json)

## Dựng lại và chạy local

Chạy `archiveCommand` trong bản kê, xác nhận SHA-256 và giải nén gói vào thư mục `source`. Đặt bản kê ở thư mục cha. Bộ kiểm thử chạy bằng `node --test products/larklink/m0/acceptance.test.mjs products/larklink/m1/acceptance.test.mjs` từ `source`. Đã tạo lại ZIP và đối chiếu hash trùng gói đã chạy. [Bản kê build](build-manifest.json)

Từ `source`, mở một PowerShell để tạo hồ sơ mẫu và giữ token trong biến. SQLite lưu chứng cứ và hash của khóa. Dùng thư mục local có quyền truy cập phù hợp cho tệp SQLite và các tệp đi kèm.

```powershell
$entry = 'products/larklink/m1/main.mjs'
$db = '../runs.sqlite'
$id = 'HS-M1-DEMO'
$key = node $entry $db key-add SAMPLE-LOCAL | ConvertFrom-Json
node $entry $db request-demo $id SAMPLE-LOCAL operator
node $entry $db ready $id 0 operator 'Approved internal feed check'
```

Từ một PowerShell khác ở cùng thư mục `source`, chạy `node products/larklink/m1/main.mjs ../runs.sqlite serve ../build-manifest.json 4311`. API lắng nghe tại `127.0.0.1`. Quay lại cửa sổ có biến `$key` để gửi phép kiểm.

```powershell
$base = 'http://127.0.0.1:4311'
$headers = @{ Authorization = "Bearer $($key.token)" }
$postHeaders = $headers + @{ 'Idempotency-Key' = 'demo-1' }
$body = @{ requestId = $id; policyId = 'ETH-USD-M0-INTERNAL'; policyVersion = '1' } | ConvertTo-Json
$accepted = Invoke-WebRequest -Method Post -Uri "$base/v1/feed-checks" -Headers $postHeaders -ContentType 'application/json' -Body $body
$location = @($accepted.Headers.Location)[0]
Start-Sleep -Seconds 2
$result = Invoke-RestMethod -Uri ($base + $location) -Headers $headers
$result
```

Nếu kết quả còn `running`, thăm dò lại với nhịp tối thiểu 2 giây. Người vận hành xem trạng thái bằng `status <request-id>` và bằng chứng bằng `evidence <run-id>`. Khi duyệt lần mới hoặc thử lại, lấy revision hiện tại từ `status` rồi chạy `ready <request-id> <revision> <operator> <reason> [retry-of-run-id]`. Các lệnh vận hành gọi qua cùng entry point và cùng tệp SQLite.

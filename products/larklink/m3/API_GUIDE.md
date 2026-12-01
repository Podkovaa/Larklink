# Gọi API kiểm feed từ backend staging

Larklink tiếp nhận yêu cầu đã được người vận hành chuyển **Sẵn sàng**. Backend staging gửi mã hồ sơ và phiên bản chính sách hai bên đã chốt. Mỗi lần kiểm trả về mã lần chạy và mã bằng chứng để kỹ sư đối chiếu.

## Cấu hình backend

Dùng [mẫu cấu hình ứng dụng](staging-client.example.json) và điền endpoint HTTPS riêng, `requestId`, `policyId` và `policyVersion` đã được bàn giao. Dùng biến `LARKLINK_FEED_API_KEY` lấy từ kho secret của backend. Mẫu mã [client.mjs](client.mjs) chạy bằng Node có `fetch`.

```js
import { readFile } from 'node:fs/promises';
import { createFeedCheckClient, decideFeedUse } from './client.mjs';

const config = JSON.parse(await readFile('./staging-client.json', 'utf8'));
const client = createFeedCheckClient(config, { apiKey: process.env.LARKLINK_FEED_API_KEY });

export async function checkForOperation(operation, saveRunId) {
  // idempotencyKey was persisted when this business operation was created.
  const result = await client.check(operation.idempotencyKey, {
    onAccepted: runId => saveRunId(operation.id, runId),
  });
  return { runId: result.runId, evidenceId: result.evidenceId, ...decideFeedUse(result) };
}
```

Ứng dụng cần giữ khóa idempotency cho từng thao tác trước POST đầu tiên. Nếu khởi động lại khi đã có `runId`, dùng `client.wait(runId)` để lấy kết quả. Nếu chưa biết POST có được tiếp nhận, gửi lại **cùng khóa và cùng nội dung**. Khóa mới dùng cho phép kiểm mới sau khi hồ sơ lại Sẵn sàng.

## Hợp đồng HTTP

| Lời gọi | Yêu cầu | Phản hồi |
|---|---|---|
| `POST /v1/feed-checks` | `Authorization: Bearer <key>`, `Idempotency-Key` từ 1 đến 128 ký tự thuộc chữ, số, dấu chấm, gạch ngang hoặc gạch dưới, `Content-Type: application/json`. Thân gồm `requestId`, `policyId`, `policyVersion`, đều là chuỗi. | `202 Accepted` và `Location: /v1/feed-checks/<runId>`. POST lặp cùng khách, khóa và nội dung trả đúng mã lần chạy và `Location`, kể cả khi lần chạy đã kết thúc. |
| `GET /v1/feed-checks/<runId>` | Cùng cơ chế Bearer và quyền đối với hồ sơ. | `200 OK`. Trạng thái `running`, `completed` hoặc `system_error`. Khi còn chạy, kết luận, quan sát và mã bằng chứng để trống. |

Lần thử lại do người vận hành duyệt dùng khóa idempotency mới và thêm `retryOfRunId` là mã của lần lỗi được phép thử lại. Hệ thống tạo một mã mới có liên kết với lần cũ.

Thăm dò tối thiểu **2 giây** giữa các lượt GET và dừng khi đạt trạng thái cuối hoặc hết thời gian đã thống nhất. Cấu hình mẫu đề xuất 8 giây cho mỗi HTTP request, 45 giây cho cả thao tác và tối đa 3 lần POST cho lỗi truyền tải hoặc 503. Chốt lại các giá trị với kỹ sư khách trước khi dùng.

| HTTP hoặc tình huống | Xử lý |
|---|---|
| `400 invalid_input` | Sửa thân yêu cầu hoặc khóa idempotency. |
| `401 invalid_credentials` | Gặp đầu mối Larklink để xác nhận khóa, hạn dùng và thu hồi. |
| `404 not_found` | Kiểm tra mã hồ sơ/lần chạy và quyền được cấp. |
| `409 idempotency_conflict` | Đối chiếu khóa đã lưu và nội dung gốc của thao tác. |
| `409 run_in_progress` | Theo dõi lần hiện tại. Phép kiểm mới cần hồ sơ Sẵn sàng. |
| `409 request_not_ready`, `policy_not_approved`, `retry_not_allowed` | Yêu cầu người vận hành rà soát trạng thái, phiên bản chính sách hoặc quyền thử lại. |
| `503 service_unavailable` hoặc lỗi truyền tải | Khi chưa rõ kết quả POST, gửi lại cùng khóa và cùng nội dung trong ngân sách thời gian. Khi đã có mã lần chạy, tiếp tục GET mã đó. |
| Hết thời gian thăm dò | Giữ mã lần chạy, chuyển trường hợp sang rà soát và có thể tiếp tục GET lần đã nhận. |

## Dùng kết quả

Backend chỉ chuyển giá sang bước nghiệp vụ tiếp theo khi lần chạy `completed` với `observationResult: meets_policy`. Giá và giá nguyên dùng chuỗi thập phân, giữ nguyên độ chính xác khi lưu. Kết luận `stale` có thể kèm quan sát để đối chiếu. `unreadable`, `config_mismatch`, `invalid_data` hoặc kết luận trống cần người vận hành rà soát. Lỗi RPC của lần đã được tiếp nhận thường xuất hiện dưới GET **200** với `system_error / unreadable`.

Trong log nghiệm thu, giữ mã lần chạy, mã bằng chứng, phiên bản ứng dụng, trạng thái và hành vi đã quan sát. Lọc Bearer token, header nhạy cảm, dữ liệu riêng và địa chỉ nội bộ trước khi chia sẻ.

[Phiếu kết nối và quy trình khóa](STAGING_HANDOFF.md) · [Ma trận bốn ca](AC-23_MATRIX.md)

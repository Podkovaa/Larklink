# Đặc tả API và máy kiểm chính sách feed

**Dự thảo 0.1 · 30/11/2026 · GR-08 · INT-01, PLT-04, PLT-02 · Chờ Founder duyệt trước M0**

Pilot DF kiểm một feed ETH/USD trên Ethereum Mainnet cho một luồng staging. Ứng dụng khách yêu cầu một phép kiểm theo phiên bản chính sách đã duyệt, đọc kết luận qua API và dùng mã lần chạy để đối chiếu bằng chứng. Gói DF gồm bốn ca nghiệm thu cùng kỹ sư khách. Luồng hồ sơ theo [CORE-01/CORE-02](CORE-01_CORE-02_DF-01_SPEC.md) và dữ liệu theo [DF-01](CORE-01_CORE-02_DF-01_SPEC.md#df-01-cấu-hình-và-tiêu-chí-nghiệm-thu-feed).

## 1. INT-01 · Hợp đồng API v1

| Lời gọi | Đầu vào | Kết quả |
|---|---|---|
| `POST /v1/feed-checks` | `Authorization: Bearer <key>`, `Idempotency-Key` dài 1–128 ký tự ASCII thuộc nhóm chữ, số, dấu chấm, gạch ngang hoặc gạch dưới. JSON gồm `requestId`, `policyId`, `policyVersion`. Thêm `retryOfRunId` khi thử lại lần lỗi đã được người vận hành cho phép. | `202 Accepted` sau khi ghi bền vững, có `Location: /v1/feed-checks/{runId}` và bản ghi lần chạy. |
| `GET /v1/feed-checks/{runId}` | Khóa API của bên có quyền với hồ sơ. | `200 OK` và trạng thái hiện tại của lần chạy. |

Mọi mã và phiên bản trong JSON là chuỗi từ hồ sơ đã chốt. Chỉ nhận các trường đã nêu. Chain, proxy, đơn vị, decimals, RPC và ngưỡng lấy từ chính sách đã duyệt. Người vận hành tạo hồ sơ, xác nhận mục đích, môi trường, người nhận và chuyển Sẵn sàng trong luồng CORE-01 trước khi khách tạo lần chạy mới.

```json
{
  "requestId": "HS-2026-0042",
  "policyId": "ETH-USD-ETHEREUM",
  "policyVersion": "0.2",
  "runId": "LC-2026-0087",
  "retryOfRunId": null,
  "runStatus": "completed",
  "observationResult": "meets_policy",
  "reasonCode": null,
  "observation": {
    "chainId": 1,
    "proxy": "0x5f4eC3Df9cbd43714FE2740f5E3616155c5b8419",
    "unit": "USD/ETH",
    "answer": "234567890123",
    "decimals": 8,
    "price": "2345.67890123",
    "updatedAt": "2026-11-27T02:30:00Z",
    "observedAt": "2026-11-27T03:30:00Z",
    "ageSec": 3600,
    "maxAgeSec": 7200
  },
  "evidenceId": "EV-2026-0087"
}
```

Ví dụ dùng fixture. Khi `running`, kết luận, quan sát và mã bằng chứng là `null`. Sau khi kết thúc, `observation` chỉ có cho `meets_policy` hoặc `stale`. Ứng dụng chỉ dùng giá để đi tiếp khi kết luận là `meets_policy`. `evidenceId` là mã tham chiếu được cấp quyền, dùng khi đối chiếu với người vận hành và báo cáo. Phản hồi API không chứa dữ liệu RPC gốc hoặc URL nội bộ. Giá nguyên và giá quy đổi là chuỗi thập phân.

| HTTP | Mã lỗi trong `error.code` | Xử lý của ứng dụng |
|---|---|---|
| 400 | `invalid_input` | Sửa thân yêu cầu hoặc khóa idempotency. |
| 401 | `invalid_credentials` | Kiểm tra khóa API qua đầu mối đã thống nhất. |
| 404 | `not_found` | Dùng cùng phản hồi cho hồ sơ hoặc lần chạy không tồn tại và nằm ngoài quyền. |
| 409 | `idempotency_conflict`, `run_in_progress`, `request_not_ready`, `policy_not_approved`, `retry_not_allowed` | Xử lý theo mã lỗi. Với `run_in_progress`, đợi lần hiện tại kết thúc và xác nhận điều kiện Sẵn sàng trước khi gửi lại. |
| 503 | `service_unavailable` | Nếu chưa biết yêu cầu đã được tiếp nhận hay chưa, gửi lại cùng khóa và cùng dữ liệu. |

Lỗi đọc RPC sau khi nhận yêu cầu là kết quả của lần chạy và được đọc bằng GET với HTTP 200. Khách có thể thăm dò URL trong `Location` với nhịp chờ tối thiểu 2 giây và dừng khi đạt trạng thái cuối hoặc hết thời gian chờ đã chốt với staging.

## 2. PLT-02 · Idempotency, chạy mới và khôi phục

| Tình huống | Kết quả bắt buộc |
|---|---|
| Cùng khách, cùng khóa, cùng dữ liệu | Một lần chạy. POST lặp trả cùng `runId` và `Location`, kể cả khi lần chạy đã chốt. GET lấy trạng thái hiện tại. |
| Cùng khách, cùng khóa, khác dữ liệu | HTTP 409 `idempotency_conflict`. Giữ lần chạy ban đầu. |
| Khóa mới, hồ sơ Sẵn sàng, có chính sách đã duyệt | Một phép kiểm mới trong cùng hồ sơ. Nó có mã và mốc quan sát riêng. |
| Khóa mới khi hồ sơ đã có lần đang chạy | HTTP 409 `run_in_progress`. Không tạo lần chạy thứ hai. |
| Khóa mới, `retryOfRunId` hợp lệ | Người vận hành đã ghi lý do, duyệt thử lại và chuyển hồ sơ về Sẵn sàng. Tạo lần chạy mới liên kết lần lỗi cùng hồ sơ. |

- Phạm vi khóa là **mã khách đã xác thực + POST v1 + khóa idempotency**. Đổi khóa API của cùng khách vẫn giữ phạm vi. So nội dung bằng biểu diễn chuẩn của các trường đã kiểm tra, giữ nguyên giá trị chuỗi và bỏ ảnh hưởng của thứ tự trường JSON.
- Kiểm quyền và trạng thái thu hồi truy cập trước khi tra khóa. Với quyền còn hiệu lực, tra khóa đã nhận trước khi kiểm lại trạng thái Sẵn sàng hoặc phiên bản chính sách hiện hành. Gửi lặp một lần đã nhận vẫn tra được sau khi hồ sơ chuyển Chờ rà soát.
- Ghi ràng buộc khóa, bản ghi lần chạy, snapshot chính sách, chuyển hồ sơ sang Đang xử lý và công việc chờ chạy trong một giao dịch lưu trữ. Ràng buộc duy nhất theo khóa và tối đa một lần chạy hoạt động trên mỗi hồ sơ phải có hiệu lực cả khi yêu cầu đến đồng thời. Lỗi trước khi tiếp nhận không giữ khóa. Giữ khóa đã tiếp nhận đến khi xóa hồ sơ theo CORE-05.
- Khi hoàn thành, chốt trạng thái và tham chiếu bằng chứng cùng nhau. Sau sự cố, xử lý tiếp công việc đã lưu và chưa bắt đầu. Lần đã bắt đầu nhưng bị gián đoạn phải chốt lỗi hệ thống với kết luận trống, ghi dấu vết khôi phục và chuyển Chờ rà soát. Người vận hành quyết định có thử lại dưới mã mới. Lần chạy đã chốt được giữ nguyên.
- INT-03 ghi một nghĩa vụ phí cho **đơn DF**. Lời gọi lặp, kiểm mới và thử lại trong đơn không tạo nghĩa vụ phí mới. Sổ có mã đơn, mã hồ sơ, các lần chạy liên quan, giá tham chiếu, số VND và tham chiếu chứng từ thực thu. Kiểm hành vi này ở M2.

## 3. PLT-04 · Đầu vào, thứ tự đánh giá và kết luận

Máy kiểm nhận snapshot chính sách đã duyệt, quan sát thô hoặc lỗi đọc đã phân loại, và mốc quan sát UTC do runtime cung cấp. Nó trả kết luận và lý do theo quy tắc dưới đây, cho cùng kết quả khi tái xử lý cùng đầu vào. Runtime chịu trách nhiệm đọc RPC, lấy thời gian, lưu bằng chứng và quản lý vòng đời.

1. Trước khi chạy, kiểm đủ cấu hình DF-01, nguồn metadata, heartbeat, grace, mức nghiệp vụ, người duyệt và phiên bản. Tính `maxAgeSec = min(heartbeatSec + graceSec, businessMaxSec)`, ghi vào snapshot. Thiếu cấu hình hoặc chưa duyệt chặn chuyển Sẵn sàng. Fixture `ETH-USD-TEST-7200` dùng ngưỡng 7.200 giây.
2. Đối chiếu chain ID và proxy với cấu hình đã chốt, so giá trị hex của địa chỉ hợp lệ. Khi sai nguồn đã xác định, dừng với `config_mismatch`. Nếu còn cần dữ liệu và RPC thất bại, trả `unreadable`.
3. Khi đọc được, đối chiếu decimals. Thiếu trường bắt buộc trong phản hồi nguồn, giá gốc không dương, `updatedAt` bằng 0 hoặc nằm sau `observedAt` dẫn đến `invalid_data`. Giữ giá nguyên bằng số nguyên chính xác và quy đổi sang chuỗi, tránh làm tròn bằng số thực.
4. Lấy `observedAt` từ runtime sau khi nhận dữ liệu. Dùng Unix timestamp nguyên theo giây cho cả hai mốc và lưu dạng UTC. Tuổi `observedAt - updatedAt` lớn hơn ngưỡng là `stale`. Tuổi bằng hoặc thấp hơn ngưỡng là `meets_policy`.

| `runStatus` | `observationResult` | Ví dụ `reasonCode` |
|---|---|---|
| `running` | `null` | `null` |
| `completed` | `meets_policy` | `null` |
| `completed` | `stale` | `max_age_exceeded` |
| `completed` | `config_mismatch` | `chain_mismatch`, `proxy_mismatch`, `decimals_mismatch` |
| `completed` | `invalid_data` | `missing_feed_field`, `non_positive_answer`, `invalid_updated_at` |
| `system_error` | `unreadable` | `rpc_timeout`, `rpc_error`, `block_changed` |
| `system_error` | `null` | `run_interrupted`, `observation_clock_unavailable`, `evidence_write_failed` |

Trường hợp đồng thời có nhiều vấn đề dùng lỗi đầu tiên theo thứ tự đánh giá. Lỗi kết nối, HTTP hoặc JSON-RPC thuộc nhóm lỗi đọc. Phản hồi thành công ở tầng RPC nhưng dữ liệu feed thiếu hoặc giải mã sai thuộc nhóm dữ liệu không hợp lệ. Bằng chứng giữ mọi trường đã có. RPC timeout không xuất giá thay thế. Kết luận máy kiểm và kết quả ứng dụng staging được lưu riêng. Khi khách chưa chạy hoặc thiếu bằng chứng app, báo cáo ghi **Chưa kiểm** cho ca ứng dụng.

## 4. Đọc có truy vết, khôi phục và bàn giao staging

- **M0** xác minh chain, lấy block number/hash, gọi `decimals()` và `latestRoundData()` tại cùng block. Ưu tiên chỉ định block bằng hash khi RPC hỗ trợ. Nếu chỉ hỗ trợ số block, xác nhận hash trước và sau khi đọc, chốt lỗi nguồn nếu hash đổi. Bản ghi gốc giữ các trường truy vết, snapshot cấu hình, từng lần thử nếu có, thời điểm, bản kê build và tham chiếu/hash bằng chứng. Trường không lấy được để trống kèm lý do.
- **M2** dùng bản ghi M0 để chạy lại bộ quy tắc ở đúng `observedAt` và sinh báo cáo phiên bản từ mã hồ sơ. Hỏng ghi bằng chứng lập bản ghi lỗi khi kho phục hồi. Lần chạy thiếu bằng chứng không xác nhận được thước đo tái lập.
- **Đề xuất kết nối M3** là staging phía máy chủ gọi HTTPS qua đường truy cập riêng được hai bên duyệt, tới runtime do Larklink vận hành. Local giữ kho chính. Site giữ vai trò demo. Người vận hành cấp và thu hồi khóa theo khách qua kênh bí mật. Khóa giữ ở backend staging, giao diện vận hành chỉ mở trong môi trường nội bộ đã duyệt.
- Trước khi ký đơn, ghi nơi chạy, người vận hành, cách kết nối, thời hạn endpoint và khóa, điều kiện tái cấp hoặc thu hồi, thời gian chờ staging và đầu mối hỗ trợ theo SLA phản hồi. Dùng cấu hình kiểm thử do kỹ sư kiểm soát cho các ca lỗi. Ma trận ghi rõ ca nào dùng lỗi có kiểm soát hoặc lỗi tự nhiên, phiên bản app, hành vi quan sát và người xác nhận.

## 5. Tiêu chí duyệt

| Mốc | Phép kiểm tối thiểu |
|---|---|
| M0 | T1–T6 theo [build plan](BUILD_PLAN_FEED_POLICY_CHECK.md#5-tập-kiểm-thử-và-bằng-chứng), tương ứng AC-06–12, AC-21 và AC-24. Một lần đọc thật AC-18 tại môi trường định giao kèm bản kê build. |
| M1 | T7–T8, quyền theo hồ sơ, khôi phục việc đã nhận, và ba ca quá hạn, RPC lỗi, sai cấu hình qua API. |
| M2 | Tái lập AC-22, duyệt/bàn giao phiên bản theo AC-14–16, một nghĩa vụ phí theo đơn, kiểm quyền và vòng đời dữ liệu CORE-05. |
| M3 | AC-23 đủ bốn ca staging. Chứng minh một phép kiểm mới qua cùng kết nối và gửi lặp đúng ngữ nghĩa. Gắn chứng từ thực thu khi đủ điều kiện. |

Founder duyệt phạm vi kỹ thuật, nguồn mã và môi trường dự kiến trước M0. Phiên bản chính sách khách, cách nối staging và thời hạn dùng endpoint được xác nhận với khách trước khi ký đơn. Timeline và phần việc phụ thuộc lịch khách nằm trong [kế hoạch xây dựng](BUILD_PLAN_FEED_POLICY_CHECK.md).

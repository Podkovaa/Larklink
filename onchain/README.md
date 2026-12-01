# Bằng chứng báo cáo DF trên chuỗi

`ReportRecorder` lưu SHA-256 của manifest theo ID của phiên bản đã bàn giao. Luồng DF đang thu và đối soát VND trong sổ riêng. `RewardEscrow` có suite kiểm thử riêng trong cùng dự án Hardhat.

## Build, test và deploy local

Từ thư mục `onchain`:

```text
npm ci
npx hardhat clean
npm run compile
npm test
npm run deploy
```

Lệnh deploy mặc định chỉ triển khai `ReportRecorder` trên Hardhat. Cấu hình receipt local nằm ở `artifacts/deployments/hardhat.json`, gồm mạng, chain ID, địa chỉ và tx hash. Có thể gọi `node onchain/scripts/deploy.js recorder` từ gốc repo. Script so sánh chain ID của provider với mạng được chọn và giá trị `TARGET_CHAIN_ID` nếu được đặt, rồi build lại trước khi gửi giao dịch. Chọn một mạng thật cần quyết định triển khai riêng của Founder.

## Định dạng CRE

Owner cấu hình địa chỉ Forwarder và cặp workflow ID/chủ sở hữu đã duyệt. Receiver nhận metadata CRE production 64 byte. Payload dùng `abi.encode(bytes32 reportId, bytes32 manifestHash)`, với ID của phiên bản DF và SHA-256 do backend tính trên manifest. Retry cùng cặp giữ nguyên bản ghi. Một phiên bản sửa dùng ID riêng.

## E2E DF và bằng chứng bàn giao

Từ gốc repo, chạy `npm ci --prefix onchain` rồi `npm run test:attestation`. Dùng Python có ReportLab như trong README gốc. Bài kiểm chạy bốn ca AC-23, kết xuất báo cáo, tạo manifest, xác thực yêu cầu JSON-RPC/JWT qua gateway mô phỏng, ghi lên recorder Hardhat và diễn tập mất phản hồi sau khi giao dịch đã ghi.

Khi backend có publisher, dùng các lệnh sau qua Ops loopback:

```text
larklink df attest <request-id> <report-version>
larklink df attestation <request-id> <report-version>
larklink df manifest <request-id> <report-version> <output.json>
```

Chỉ tạo manifest cho phiên bản đã bàn giao. Backend lưu ID ngẫu nhiên của phiên bản và SHA-256 của ba file PDF, JSON và phụ lục AC-23. Gateway nhận ID và hash manifest. File manifest giữ nguyên byte khi xuất. Kiểm SHA-256 của file manifest với giá trị đã ghi trên recorder và đối chiếu từng hash trong danh sách `files` với file bàn giao tương ứng.

`attest` tra recorder trước khi gửi. Khi gateway đã nhận hoặc kết quả chưa rõ, hồ sơ ở trạng thái `pending`. Chạy lại `attest` để đối chiếu sự kiện `ReportStored` và receipt. Chỉ dùng `--retry` sau khi kiểm lượt trước đã dừng hoặc xác nhận không có giao dịch đang chờ. Backend yêu cầu tối thiểu 60 giây từ lần gửi trước. Bản ghi đã xác nhận giữ nguyên ID, hash và tx hash ban đầu.

## Cấu hình publisher

`node onchain/scripts/df-ops.mjs <database> [port]` dùng các khóa và cấu hình Ops như `larklink ops`. Đặt các biến sau từ hồ sơ triển khai đã duyệt:

| Chế độ | Cấu hình |
|---|---|
| Hardhat | `LARKLINK_ATTESTATION_MODE=hardhat`, `LARKLINK_ATTESTATION_RPC` trỏ vào HTTP loopback 127.0.0.1, `LARKLINK_RECORDER_ADDRESS`, `LARKLINK_RECORDER_FORWARDER` là signer local được cấp quyền, `LARKLINK_RECORDER_FROM_BLOCK`, `LARKLINK_CRE_WORKFLOW_ID` và `LARKLINK_CRE_WORKFLOW_OWNER`. Chain ID cố định là 31337. |
| CRE | `LARKLINK_ATTESTATION_MODE=cre`, RPC HTTPS, `LARKLINK_ATTESTATION_CHAIN_ID`, địa chỉ recorder/Forwarder và block deploy như trên. Thêm `LARKLINK_CRE_GATEWAY`, `LARKLINK_CRE_WORKFLOW_ID` và `LARKLINK_CRE_TRIGGER_KEY` từ kho bí mật. Workflow phải cho phép địa chỉ của khóa trigger. Chỉ bật `LARKLINK_CRE_LIVE=1` sau khi Founder duyệt mạng và chi phí. |

Workflow ở [cre/df-attestation](cre/df-attestation/). File cấu hình mẫu dùng địa chỉ 0 để chờ cấu hình đã duyệt. Dùng Bun với SDK trong thư mục workflow để build WASM. Bài E2E local mô phỏng gateway và Forwarder. Xác nhận trên CRE và Sepolia thuộc mốc riêng trong [checklist tích hợp](INTEGRATION_CHECKLIST.md).

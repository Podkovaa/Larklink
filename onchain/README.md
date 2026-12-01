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

Suite Hardhat dùng metadata mô phỏng đúng cấu trúc production và xác minh hash bằng manifest mẫu. Phần nối manifest, xác nhận giao dịch vào backend và workflow CRE triển khai thật theo [checklist tích hợp](INTEGRATION_CHECKLIST.md).

# On‑chain integration checklist for Larklink

## 1️⃣ Cuộc chuẩn bị & quyền triển khai (Network & fees)
- **Mạng**: Sepolia (test), Mainnet (production) – token USDT (or LINK) address cần xác định.
- **Registry**: Lập một `Chainlink Functions Registry` (private) để đăng ký workflow CRE – không tốn gas cho đăng ký (sử dụng `createExternalAdapter` và `addConsumer`).
- **Quyền Deploy**: Founder (address `founder`) giữ quyền `setWhitelist` trên `RewardEscrow` và quyền `setForwarder` trên `ReportRecorder`.
- **Chi phí ước tính**: < 10 tx ghi hash + 10 tx tạo escrow/tháng. Dự trù 50 CALL (read) + 10 WRITE (hash) → ≤ 0.2 ETH/tháng trên Sepolia, < 0.5 ETH trên Mainnet.
- **Whitelist**: Founder gọi `setWhitelist(operator, true)` để cho phép operator rút reward.
- **Forwarder**: Founder gọi `setForwarder(CRE_FORWARDER, true)` trên `ReportRecorder` để cho phép CRE gửi hash.

## 2️⃣ Kết nối CRE vào bước kiểm feed (DF)
- Thêm một **task** trong workflow CRE (`feedCheck`) gọi endpoint `/v1/feed-checks` của Larklink để nhận feed, thực hiện 4 ca (normal, stale, rpc‑error, config‑mismatch).
- Kết quả trả về (answer, updatedAt, decimals, decision) được **đóng gói** trong `manifest.json` và `evidence.json`.
- CRE sẽ **đọc** dữ liệu (EVM‑Read) để xác thực quyết định và **ghi** hash bằng hàm `ReportRecorder.storeHash`.
- Ghi lại `runId` trong Larklink DB (`runId -> CRE task id`) để trace.

## 3️⃣ Ghi bằng chứng bàn giao lên chuỗi (ReportRecorder)
1. Sau khi pilot hoàn tất, plugin tạo `manifest.json` chứa:
   ```json
   {
     "version": "v2.0",
     "timestamp": "2026-12-01T08:00:00Z",
     "orderId": "0x…",
     "stateHash": "0x…",
     "reportPdfHash": "0x…",
     "evidenceHash": "0x…",
     "combinedHash": "0x…"   // SHA‑256 of the three hashes concatenated
   }
   ```
2. Tính SHA‑256 của `combinedHash` (off‑chain) → `manifestHash`.
3. CRE (hoặc một script) gọi `ReportRecorder.storeHash(manifestHash)` trên Sepolia.
4. Transaction hash, contract address và `manifestHash` được lưu vào `state.json` và `logs/command‑log.json`.
5. Khi client muốn xác minh, họ tải lại các file, tính lại cùng hash và so sánh với `manifestHash` trên chain.

## 4️⃣ Escrow & thanh toán reward (RewardEscrow)
1. **Client tạo order** (off‑chain) → gửi dữ liệu tới backend → backend gọi `RewardEscrow.createOrder` với:
   - `orderId` (hash của requestId)
   - `operator` (địa chỉ ví bạn)
   - `token` (USDT address trên mạng mục tiêu)
   - `amount` (số USDT đã thỏa thuận, ví dụ 25 USDT)
   - `deadline` (thời gian tối đa để nghiệm thu, ví dụ +7 ngày)
   - `proofHash` (manifestHash ở trên)
2. **Client ký** EIP‑712 message (định dạng `SettleOrder`) → tạo `payerSig`.
3. **Operator ký** cùng message → tạo `operatorSig`.
4. **Cả hai** gửi `payerSig` + `operatorSig` + `nonce` tới `RewardEscrow.settleOrder`.
5. Hợp đồng kiểm tra:
   - Whitelist operator.
   - Re‑cover chữ ký dựa trên struct hash.
   - Nonce > order.nonce → ngăn replay.
   - Deadline chưa hết.
6. Nếu ok → token được `safeTransfer` tới operator, trạng thái chuyển sang `Settled` và phát `OrderSettled` event.
7. **Cancel**: Nếu client không đồng ý trước deadline, gọi `cancelOrder` → token trả lại client, trạng thái `Cancelled`.

## 5️⃣ Điều kiện đưa vào production
- **Local**: chạy 26 ca (normal, stale, rpc, config, hash‑mismatch, timeout…) và kiểm chứng E2E CLI.
- **Sepolia**: triển khai hợp đồng, tạo ít nhất 1 order, ký 2 chữ ký, ghi hash, xác nhận các event và receipt.
- **Staging**: chạy đầy đủ 4 ca AC‑23 qua UI khách, mô phỏng mất kết nối sau giao dịch `storeHash`, khôi phục trạng thái.
- **Production**: Founder duyệt cuối cùng:
  - Địa chỉ contract `RewardEscrow` và `ReportRecorder` trên Mainnet.
  - Whitelist operator, forwarder và domain separator cho EIP‑712.
  - Thông báo chi phí gas, giới hạn số lượt CRE (max 100 reads / tháng, 20 writes).
  - Quy trình VND: khách chuyển tiền VND tới tài khoản ngân hàng Larklink, Larklink nạp tương đương USDT vào escrow. Khi order được giải ngân, receipt có txHash, amount và proofHash được gửi cho khách để đối chiếu.

## 6️⃣ Các file cần commit (đã tạo)
```
onchain/
├─ README.md                # you are reading it
├─ package.json
├─ hardhat.config.js
├─ config/sepolia.json      # placeholder addresses (will be updated by deploy script)
├─ contracts/
│   ├─ RewardEscrow.sol
│   ├─ ReportRecorder.sol
│   └─ ERC20Mock.sol        # only for tests
├─ scripts/deploy.js        # deploy both contracts and writes addresses to config
└─ test/RewardEscrow.test.js
```

---
**Next actions** (owner‑level):
1. `cd onchain && npm install` – install Hardhat & OpenZeppelin.
2. `npx hardhat run scripts/deploy.js --network sepolia` – deploy contracts, update `config/sepolia.json`.
3. Cập nhật plugin `claim-reward.js` (đã có trong repo) để dùng địa chỉ `rewardEscrow` từ config và gọi `settleOrder` với 2 chữ ký.
4. Thêm script `upload-report.js` (tương tự) để gọi `ReportRecorder.storeHash` từ CRE (có thể triển khai dưới dạng Chainlink External Adapter).
5. Kiểm thử toàn bộ flow (local → Sepolia → Staging) và ghi lại gas usage.
6. Khi mọi thứ ổn, Founder ký quyết định đưa vào Mainnet và cập nhật `config/mainnet.json`.

---
*All contracts are written with OpenZeppelin v5, use SafeERC20, and include replay‑attack protection via nonce.  EIP‑712 domain handling must be performed off‑chain (frontend or CLI) and the resulting digest is signed by both parties.*
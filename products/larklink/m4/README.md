# CLI Larklink Feed Policy Check

M4 dùng bộ đọc và máy kiểm chính sách của Larklink để kiểm trực tiếp dữ liệu feed qua RPC đọc công khai. CLI chạy độc lập với API và màn hình pilot. Bản local này bao gồm **O01 · Health check**, **O02 · Integration check** và **INT-02 · Danh mục feed**.

## Chạy trên local

Dùng Node.js 24. Từ gốc repo hoặc gốc gói CLI đã giải nén, chạy:

```powershell
node products/larklink/m4/main.mjs list
node products/larklink/m4/main.mjs health products/larklink/m4/health.sample.json
node products/larklink/m4/main.mjs integration products/larklink/m4/integration.sample.json
node --test products/larklink/m4/acceptance.test.mjs
```

Ba lệnh đầu xuất JSON. `list` chỉ đọc danh mục local. Hai lệnh kiểm cần kết nối RPC công khai. Lệnh `node --test` dùng fixture.

## O01 · Health check

File JSON có dạng `{ "feeds": [ ... ] }` với 1–50 dòng. Mỗi dòng có `feedId` thuộc danh mục. `maxAgeSec` tùy chọn, mặc định bằng heartbeat của feed. Ngưỡng tối đa chấp nhận bằng đúng `maxAgeSec`. Với Arbitrum One, có thể đặt `sequencer.gracePeriodSec` và `sequencer.maxBlockAgeSec`. Mặc định tương ứng là 3.600 giây và 120 giây. Mỗi feed có một kết quả và vị trí dòng. Một dòng lỗi vẫn giữ kết quả các dòng còn lại. [Cấu hình mẫu O01](health.sample.json)

## O02 · Integration check

File JSON có dạng `{ "checks": [ ... ] }` với 1–50 dòng. Mỗi dòng gồm `feedId` và `expected` có `chainId`, `proxy`, `decimals`, `unit`, `maxAgeSec`, `minPrice` và `maxPrice`. Chọn giá trị theo cấu hình thực tế của ứng dụng. Kiểm chain, proxy, decimals và đơn vị trước với danh mục, rồi đối chiếu chain và decimals khi đọc RPC.

Giới hạn giá là chuỗi thập phân. Cả hai đầu khoảng được tính đạt và được so chính xác bằng số nguyên sau khi đồng nhất thang đo. Với feed Arbitrum One, khai báo thêm `sequencer.gracePeriodSec` và `sequencer.maxBlockAgeSec`. CLI đọc giá và sequencer ở cùng block, từ chối khi sequencer dừng, block quá cũ hoặc khoảng chờ phục hồi còn hiệu lực. Khi thời gian từ lúc phục hồi bằng đúng ngưỡng, kết luận vẫn là chờ. Mốc chưa khởi tạo hoặc đến sau giờ block được báo là dữ liệu sequencer không hợp lệ. [Cấu hình mẫu O02](integration.sample.json) · [Tài liệu sequencer của Chainlink](https://docs.chain.link/data-feeds/l2-sequencer-feeds)

## Kết quả và mã thoát

| Mã | Ý nghĩa |
|---|---|
| `0` | Tất cả dòng đạt hoặc lệnh `list` hoàn tất. |
| `1` | Có dòng cần rà soát, như quá hạn, lỗi RPC, sai cấu hình, giá ngoài khoảng hoặc sequencer bị chặn. |
| `2` | Cú pháp hoặc cấu hình không hợp lệ. Khi lỗi nằm ở một dòng, JSON vẫn có kết quả từng dòng. |

`usable: true` là kết quả đạt của lần kiểm theo đầu vào. Khi `usable: false`, dữ liệu quan sát còn xuất hiện trong một số ca để đối chiếu. Xem `status`, `reasonCode`, `feedStatus` và trạng thái `sequencer` nếu có. Giá và round ID dùng chuỗi. Quan sát có block và mốc UTC khi lấy được. CLI dùng block hash khi RPC hỗ trợ. Nếu cần dùng số block, CLI kiểm lại hash trước và sau khi đọc.

## Feed và ranh giới dữ liệu

Danh mục local gồm ETH/USD, BTC/USD và LINK/USD trên Ethereum Mainnet, cùng ETH/USD trên Arbitrum One. Danh mục ghim nguồn, proxy, heartbeat, deviation và thời điểm tra cho từng feed. Mốc tuổi, giới hạn giá và cấu hình sequencer trong các file mẫu phục vụ diễn tập. [Danh mục Ethereum](https://reference-data-directory.vercel.app/feeds-mainnet.json) · [Danh mục Arbitrum](https://reference-data-directory.vercel.app/feeds-ethereum-mainnet-arbitrum-1.json) · [RPC Arbitrum One](https://docs.arbitrum.io/chain-info)

Gói CLI chỉ cần mã M4 và hai mô-đun đọc, đánh giá dùng chung. CLI gửi tham số đọc công khai tới RPC cố định của hai mạng và xuất quan sát cùng lý do đã phân loại. Cấu hình nhận đúng các trường công khai nêu trên. Hồ sơ khách, kho chạy, khóa API và sổ thực thu thuộc luồng pilot riêng.

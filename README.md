<div align="center">
  <h1>Larklink Feed Policy Check</h1>
  <p>Tích hợp Chainlink độc lập cho đội cần kiểm chính sách feed và nghiệm thu luồng staging trước khi phát hành.</p>
  <p>
    <a href="package.json"><img alt="CLI 0.2.0" src="https://img.shields.io/badge/CLI-0.2.0-095B58"></a>
    <a href="#cài-cli"><img alt="Node.js 22.13+" src="https://img.shields.io/badge/Node.js-22.13%2B-339933?logo=nodedotjs&amp;logoColor=white"></a>
    <a href="#chạy-nhanh-với-docker"><img alt="Docker Compose" src="https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&amp;logoColor=white"></a>
    <a href="https://github.com/Podkovaa/Larklink/actions/workflows/ci.yml"><img alt="Trạng thái kiểm thử và build Docker" src="https://github.com/Podkovaa/Larklink/actions/workflows/ci.yml/badge.svg?branch=main"></a>
  </p>
  <p>
    <a href="#xem-demo">Demo</a> ·
    <a href="#chạy-nhanh-với-docker">Chạy với Docker</a> ·
    <a href="products/larklink/m3/API_GUIDE.md">Tài liệu API</a> ·
    <a href="plugins/larklink/README.md">Hướng dẫn vận hành</a>
  </p>
</div>

## Xem demo

[![Màn hình Larklink Ops với hồ sơ mẫu, bốn ca AC-23 và bản báo cáo đã bàn giao](artifacts/qa/2026-12-01_LARKLINK_DF_E2E/operations.png)](artifacts/qa/2026-12-01_LARKLINK_DF_E2E/operations.png)

Hồ sơ diễn tập cho thấy bốn ca kiểm một feed **ETH/USD trên Ethereum Mainnet** và các phiên bản báo cáo có thể truy lại theo mã hồ sơ. [Báo cáo PDF mẫu](artifacts/qa/2026-12-01_LARKLINK_M2/delivered-report.pdf) · [Bằng chứng diễn tập](artifacts/qa/2026-12-01_LARKLINK_DF_E2E/README.md)

## Tính năng chính

- **Chốt chính sách trước khi chạy** qua hồ sơ ghi mạng, địa chỉ feed, đơn vị, ngưỡng độ mới và cửa sổ staging. `CORE-01`, `CORE-02`, `DF-01`
- **Gọi lại an toàn khi mất phản hồi** qua API dùng khóa theo hồ sơ. Gửi lại cùng khóa idempotency và nội dung trả về cùng mã lần chạy. `INT-01`, `PLT-02`
- **Xử lý ngoại lệ có dấu vết** với kết luận riêng cho giá quá hạn, lỗi RPC, sai cấu hình hoặc dữ liệu không hợp lệ. Người vận hành dùng ma trận AC-23 để ghi hành vi thực tế của ứng dụng. `DF-02`, `DF-03`, `PLT-04`
- **Bàn giao báo cáo có phiên bản** gồm PDF, JSON và phụ lục AC-23. Mã lần chạy, mã bằng chứng, SHA-256 và thông tin build giúp người rà soát kiểm lại kết quả. `CORE-03`, `DF-04`, `PLT-03`
- **Khép vòng hồ sơ sau bàn giao** bằng đối soát chuyển khoản VND trên sổ riêng, đóng hồ sơ, thu hồi khóa và áp dụng thời hạn lưu giữ. `INT-03`, `CORE-05`

## Công nghệ và kiến trúc

| Thành phần | Vai trò |
| --- | --- |
| Node.js, npm | CLI `larklink`, API HTTP và màn hình Ops |
| SQLite qua `node:sqlite` | Hồ sơ, chính sách, lần chạy, bằng chứng và phiên bản báo cáo |
| Chainlink Data Feeds, Ethereum JSON-RPC | Đọc feed theo yêu cầu tại một block xác định |
| Python, ReportLab | Kết xuất PDF tiếng Việt từ báo cáo đã lưu |
| Docker Compose | Chạy API và Ops bằng cùng image với volume kỹ thuật dùng chung |

```mermaid
flowchart LR
    Client[Ứng dụng staging] -->|Yêu cầu kiểm feed| API[Feed Check API]
    API -->|Đọc theo block| Feed[Chainlink ETH/USD qua Ethereum RPC]
    API -->|Lần chạy và bằng chứng| DB[(SQLite kỹ thuật)]
    Operator[Người vận hành] --> Ops[Larklink Ops và CLI]
    Ops <-->|Hồ sơ và duyệt kết quả| DB
    Ops --> Report[PDF, JSON và phụ lục AC-23]
```

## Chạy nhanh với Docker

1. Cài Git và Docker Desktop dùng Linux containers, hoặc Docker Engine kèm Compose v2. Xác nhận bằng `docker version` và `docker compose version`.
2. Clone repo bằng tài khoản GitHub có quyền truy cập.

   ```bash
   git clone https://github.com/Podkovaa/Larklink.git
   cd Larklink
   ```

3. Tạo file cấu hình Ops từ mẫu. Tạo bốn khóa khác nhau, mỗi khóa dùng 32 byte ngẫu nhiên mã hóa base64url. Chạy lệnh tạo khóa một lần cho mỗi trường có hậu tố `_KEY` rồi điền kết quả và tên người thao tác vào `docker/ops.env`.

   ```bash
   cp docker/ops.env.example docker/ops.env
   docker run --rm node:24.15.0-bookworm-slim node -e 'console.log(require("node:crypto").randomBytes(32).toString("base64url"))'
   ```

   Trên PowerShell, dùng `Copy-Item docker/ops.env.example docker/ops.env` để tạo file. Lệnh tạo khóa dùng được trong PowerShell.

4. Build từ checkout sạch để manifest trỏ đúng commit. Trong PowerShell, thay dòng `export` bằng `$env:LARKLINK_REVISION = (git rev-parse HEAD)`.

   ```bash
   export LARKLINK_REVISION="$(git rev-parse HEAD)"
   docker compose build api
   docker compose up --no-build --wait
   docker compose ps
   ```

5. Mở [màn hình Ops](http://127.0.0.1:4322/) và đăng nhập bằng khóa vận hành. Bắt đầu với [hồ sơ staging mẫu](products/larklink/pilot/staging-local.sample.json). API tại `http://127.0.0.1:4311` phục vụ `POST /v1/feed-checks` và `GET /v1/feed-checks/{runId}`. [Các bước diễn tập](products/larklink/pilot/README.md#chạy-diễn-tập-đầy-đủ) · [Hợp đồng API](products/larklink/m3/API_GUIDE.md)

> [!WARNING]
> Giữ `docker/ops.env`, khóa API và dữ liệu khách ngoài Git. Compose chỉ publish hai cổng trên `127.0.0.1`. Khi dùng staging của khách, áp dụng quy trình kết nối HTTPS riêng cho API và giữ Ops nội bộ. [Ranh giới bảo mật](governance/SECURITY_BOUNDARY.md) · [Bàn giao staging](products/larklink/m3/STAGING_HANDOFF.md)

<details>
<summary>Cấu hình, lưu dữ liệu và chuyển image sang máy khác</summary>

| Biến | Công dụng |
| --- | --- |
| `LARKLINK_REVISION` | Commit Git đầy đủ dùng khi build image và lập manifest |
| `LARKLINK_M2_OPERATOR_KEY`, `LARKLINK_M2_VIEWER_KEY`, `LARKLINK_M2_FOUNDER_KEY` | Khóa riêng cho vai trò vận hành, chỉ xem và Founder |
| `LARKLINK_M2_OPERATOR_ACTOR`, `LARKLINK_M2_FOUNDER_ACTOR` | Danh tính ghi trong thao tác có xác thực |
| `LARKLINK_SETTLEMENT_KEY` | Khóa xác nhận đối soát, dùng ở Ops và phiên CLI tài chính được phân quyền |

```bash
docker compose logs --tail 100 api ops
docker compose exec api larklink --help
docker compose down
```

`docker compose down` giữ SQLite trong volume `technical`. Dùng một tiến trình API cho mỗi kho SQLite. Lưu sổ tài chính ở kho có quyền riêng và dùng [quy trình sao lưu kỹ thuật CORE-05](artifacts/qa/2026-12-01_LARKLINK_M2/README.md#vận-hành-lưu-giữ) để quản lý hồ sơ. `docker compose down --volumes` xóa volume và dữ liệu kỹ thuật.

Image chứa `/opt/larklink-build.json` và `/opt/larklink-source.zip` để đối chiếu commit, runtime và SHA-256 khi tái lập bằng chứng. Có thể chuyển image sang Docker host cùng kiến trúc bằng `docker save` và `docker load`.

```bash
# Máy đã build
docker save -o larklink-image.tar larklink:local

# Máy đích có checkout và file cấu hình Ops riêng
docker load -i larklink-image.tar
docker compose up --no-build --wait
```

Tar image chỉ chứa phần mềm và thông tin build. Chuyển file cấu hình và dữ liệu vận hành qua kênh lưu trữ được phép của dự án. [Quy tắc truy vết](governance/ARTIFACT_LINEAGE.md)

</details>

## Cài CLI

Dùng Node.js **22.13 trở lên**, npm, Python 3 có ReportLab và `tar` hỗ trợ ZIP nếu chạy ca tái lập. Chạy từ thư mục gốc.

```bash
npm pack --ignore-scripts
npm install --global --offline --no-audit --no-fund ./larklink-plugin-0.2.0.tgz
larklink --help
```

Đặt `LARKLINK_M2_PYTHON` nếu cần chọn Python khác mặc định. Có thể chỉ định hai font TTF có glyph tiếng Việt bằng `LARKLINK_M2_FONT` và `LARKLINK_M2_FONT_BOLD`. [Lệnh và ví dụ plan](plugins/larklink/README.md)

## Cấu trúc repo

```text
plugins/larklink/       CLI đóng gói và hướng dẫn vận hành
products/larklink/      Mã đọc feed, API, Ops, báo cáo và luồng pilot DF
Functions/             Đặc tả, mã chức năng và tiêu chí nghiệm thu
governance/            Phạm vi sản phẩm, bảo mật và quy tắc truy vết
artifacts/qa/           Bằng chứng kiểm thử và báo cáo mẫu
onchain/               Hợp đồng và workflow CRE phục vụ diễn tập attestation
docker/                Mẫu cấu hình Ops và trình tạo manifest của image
```

## Lộ trình và đóng góp

Pilot tập trung nghiệm thu một feed trên một luồng staging. Kế hoạch tiếp theo gồm thử báo cáo định giá VAL, đối chiếu feed dự trữ RES và diễn tập CRE trước khi xem xét mở rộng. [Kế hoạch triển khai](products/DEPLOYMENT_PLAN.md)

Khi đề xuất thay đổi, gắn mã chức năng và dùng dữ liệu mẫu hoặc đã ẩn danh trong kiểm thử. Chạy `npm test` và `npm run test:cli` trước khi gửi PR. [Hướng dẫn dự án](AGENTS.md) · [Phân rã chức năng](Functions/Larklink%20Feed%20Policy%20Check/FUNCTIONAL_DECOMPOSITION.md)

## Giấy phép

Repo hiện chưa công bố giấy phép mã nguồn. Liên hệ người quản lý repo để xác nhận quyền sử dụng hoặc phân phối.

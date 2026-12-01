# Nghiệm thu kỹ thuật M0 · Larklink Feed Policy Check

**01/12/2026 · T1–T6 và AC-18 đạt · Chi mới 0 đồng.** Windows local, Node.js v24.15.0. Hồ sơ diễn tập `HS-M0-20261201-001`, chính sách `ETH-USD-M0-INTERNAL` v1. [Quyết định duyệt M0](../../product/2026-12-01_LARKLINK_M0_APPROVAL.md)

## T1–T6 · Fixture

| Ca | Mã nghiệm thu | Bằng chứng |
|---|---|---|
| T1 | AC-06, AC-07, AC-10, AC-21 | Giá quy đổi chính xác, đạt ở 3.600 và 7.200 giây, proxy viết thường khớp, cùng tuổi 601 giây cho hai kết quả theo ngưỡng 600 và 900 giây, thiếu chính sách chặn Sẵn sàng. |
| T2 | AC-08 | 7.201 giây cho kết luận quá hạn, giữ giá và tuổi quan sát. |
| T3 | AC-09, AC-10 | Sai chain, proxy và decimals có ba mã lý do riêng. |
| T4 | AC-12, AC-24 | Timeout và lỗi RPC cho kết luận Không đọc được, giữ lỗi đã lọc và chuyển Chờ rà soát. |
| T5 | AC-11 | Giá 0, âm, timestamp 0, timestamp tương lai và dữ liệu ABI thiếu đều cho kết luận Dữ liệu không hợp lệ. |
| T6 | AC-24 | Thiếu proxy chặn chạy. Thiếu giờ quan sát chốt lỗi với kết luận trống. Tiến trình con bị dừng sau khi ghi hồ sơ chờ. Lệnh khôi phục chốt lỗi `run_interrupted` với kết luận trống và lưu dấu vết. |

Ca bổ sung PLT-01 xác minh đọc theo số block khi RPC từ chối tham số hash. Runtime dùng cùng số block cho hai lệnh và phát hiện đổi hash khi kiểm lại. Tổng cộng **7/7** ca kiểm thử trên gói trích từ commit. [Log TAP](fixture-results.tap)

## AC-18 · Một lần đọc thật

| Trường | Kết quả |
|---|---|
| Lần chạy | `LC-M0-174f3aee-a920-4d86-9cf0-45c80ce9f6c4` |
| Bằng chứng | `EV-M0-174f3aee-a920-4d86-9cf0-45c80ce9f6c4` |
| Nguồn | `ethereum-rpc.publicnode.com`, Ethereum Mainnet, chain 1 |
| Proxy | `0x5f4eC3Df9cbd43714FE2740f5E3616155c5b8419` |
| Block | 26.532.012 · `0x9586ebefe62a98ec348e228f5afbd9ea80f628c10c10efa3424bb34dd1a32b39` |
| Round và decimals | `129127208515966897910` · 8 |
| Cập nhật và quan sát | 01:07:11 UTC và 01:34:59 UTC ngày 01/12/2026 |
| Giá quan sát | 1.658,34313338 USD/ETH |
| Kết luận | `meets_policy` · 1.668 giây, ngưỡng 7.200 giây |

`decimals()` và `latestRoundData()` dùng cùng block hash với `requireCanonical: true`. Đã phát lại bốn phản hồi đã lưu và kiểm kết quả ở đúng giờ quan sát gốc. Dữ liệu giải mã, giá, tuổi và kết luận đều khớp. Ca ứng dụng khách ghi **Chưa kiểm**. [Bằng chứng gốc](AC-18-evidence.json)

## Dựng lại gói

Từ repo Larklink, chạy `archiveCommand` trong bản kê và đối chiếu SHA-256 của ZIP. Giải nén vào thư mục `source`, đặt bản kê ở thư mục cha, rồi chạy `command` từ `source` để tạo một quan sát mới. Có thể chạy fixture bằng `node --test products/larklink/m0/acceptance.test.mjs` từ thư mục giải nén. Khi cần khôi phục một tiến trình đã dừng, dùng `node products/larklink/m0/main.mjs recover ../evidence <run-id>`.

| Bản ghi | SHA-256 |
|---|---|
| ZIP từ commit `fc834527b2438727fdf70642d8daba7b8e1a112d` | `038eb901e445f864c064fe624805aa33bd25fbfdf675711657a82a33397a960c` |
| `AC-18-evidence.json` | `53065495daa07ddff23f9fbfdb8274edc681ab319a01a6fbe7c8dca95a63bfd2` |

Đã tạo lại ZIP từ cùng commit và xác nhận SHA-256 trùng gói đã chạy. [Bản kê build](build-manifest.json)

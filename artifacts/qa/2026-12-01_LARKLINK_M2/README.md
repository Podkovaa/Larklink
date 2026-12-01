# Nghiệm thu kỹ thuật M2 · Larklink Feed Policy Check

**01/12/2026 · Hoàn tất nghiệm thu nội bộ · Chi mới 0 đồng.** Bản dựng Windows local dùng Node.js v24.15.0, SQLite và Python ReportLab. Đã chạy **17/17** bài, gồm bốn bài M2 và 13 bài hồi quy M0–M1. [Quyết định chuyển M2](../../product/2026-12-01_LARKLINK_M2_APPROVAL.md) · [Log TAP](acceptance-results.tap)

## PLT-03 và CORE-03 · Màn hình và báo cáo

Màn hình nội bộ hiển thị hồ sơ, trạng thái, lần chạy, ngoại lệ, phiên bản báo cáo và đối soát mẫu. Khóa Chỉ xem cho phép đọc trạng thái và lần chạy. Khóa Vận hành cho phép xuất báo cáo, ghi sổ và chuyển trạng thái. Đã kiểm quyền qua HTTP và tải PDF qua Chrome.

Hồ sơ mẫu `HS-M2-20261201-001` đi qua đủ bốn ca giá hợp lệ, quá hạn, lỗi RPC và sai cấu hình. Thao tác bàn giao khi thiếu duyệt bị chặn theo AC-14. Bản bàn giao v1 lưu người duyệt, người nhận, giờ UTC và tham chiếu theo AC-15. Khi mở lại theo AC-16, bản nháp v2 dẫn về v1 và bản xuất JSON/PDF v1 giữ nguyên byte. Bốn kết quả trên ứng dụng khách ghi **Chưa kiểm**. [Báo cáo JSON v1](delivered-report.json) · [Báo cáo PDF v1](delivered-report.pdf)

## AC-22 · Tái lập từ bằng chứng gốc

Từ mã hồ sơ và mã lần chạy, đối chiếu SHA-256 gói đọc, dùng đúng snapshot chính sách và chạy lại dữ liệu nguồn tại block và giờ quan sát ban đầu. Ca mẫu tái lập đúng **2.345,67890123 USD/ETH**, tuổi **3.600 giây** và kết luận `meets_policy`. Bài kiểm cũng xác nhận báo thiếu khi mất giờ quan sát và từ chối gói sai hash.

Chạy thêm bản ghi AC-18 thật của M0 bằng gói khôi phục từ đúng commit M0. Kết quả khớp **1.658,34313338 USD/ETH**, tuổi **1.668 giây** và `meets_policy`. Cả hai lượt dùng phản hồi đã lưu. [Kết quả AC-22](AC-22-replay.json) · [Dữ liệu gốc bốn lần chạy mẫu](report-run-evidence.json) · [Lượt tái lập M0](AC-22-M0-replay.json)

## INT-03 · Đối soát mẫu

Đơn `DF-M2-SAMPLE-001` có một nghĩa vụ phí với tham chiếu **115 USDT** và chứng từ mẫu **3.000.000 VND**. Gửi lặp giữ một lần chạy. Phép kiểm mới và thử lại có mã riêng và vẫn thuộc cùng nghĩa vụ. Sổ đã chặn nghĩa vụ trùng, chứng từ trùng và số tiền lệch. [Sổ đối soát mẫu](INT-03-sample.json)

## CORE-05 · Lưu, xóa và khôi phục

Diễn tập với đồng hồ giả lập. Sau Đóng, quyền API của hồ sơ bị thu hồi. Tại ngày 89 hồ sơ còn trong kho. Tại ngày 90 tác vụ xóa hồ sơ kỹ thuật, lần chạy, khóa idempotency và các bản xuất trong kho, đồng thời ghi nhật ký xóa độc lập. Khôi phục từ bản sao trước khi xóa trả lại hồ sơ còn hạn và áp lại nhật ký để loại hồ sơ đã xóa. Chứng từ mẫu vẫn truy được sau khi xóa kỹ thuật và sau khi phục hồi. Bản sao hết hạn đúng 30 ngày kể từ khi tạo và bị xóa khỏi danh mục phục hồi. Đã kiểm từ chối ghép sai sổ lưu giữ với kho và ghi tham chiếu duyệt khi diễn tập xóa sớm. [Nhật ký diễn tập](CORE-05-drill.json)

## Chạy bản dựng

Chạy `archiveCommand` trong bản kê, đối chiếu SHA-256 rồi giải nén vào `source`. Đặt bản kê ở thư mục cha. Dùng Node có `node:sqlite` và Python có ReportLab. Đặt `LARKLINK_M2_PYTHON` nếu cần chọn Python khác. PDF dùng Arial của Windows. Có thể chỉ định đường dẫn hai font TrueType hỗ trợ tiếng Việt bằng `LARKLINK_M2_FONT` và `LARKLINK_M2_FONT_BOLD`. [Bản kê build](build-manifest.json)

Từ `source`, dùng quy trình tạo hồ sơ mẫu và khởi động API trong tài liệu M1, với bản kê M2. Khởi động riêng màn hình vận hành bằng `node products/larklink/m2/main.mjs ../runs.sqlite serve 4322`, dùng cùng tệp SQLite. Nạp hai khóa local riêng biệt vào `LARKLINK_M2_OPERATOR_KEY` và `LARKLINK_M2_VIEWER_KEY`. Mỗi khóa cần tối thiểu 32 ký tự thuộc nhóm chữ, số, gạch dưới hoặc gạch ngang. Mở [màn hình local](http://127.0.0.1:4322) sau khi khởi động. [Hướng dẫn tạo hồ sơ và chạy API](../2026-12-01_LARKLINK_M1/README.md#dựng-lại-và-chạy-local)

Để tái lập một lần chạy đã lưu, dùng lệnh sau với ZIP đúng bản kê của chính lần chạy.

```powershell
node products/larklink/m2/main.mjs ../runs.sqlite replay <request-id> <run-id> <build-zip>
```

### Vận hành lưu giữ

Dùng một thư mục sao lưu có phân quyền, ngoài Git, với sổ xóa riêng khỏi tệp dữ liệu được sao lưu. Xác nhận quyền truy cập thư mục trên Windows trước khi lưu hồ sơ thật. Bản xuất nằm trong kho kỹ thuật đi cùng lịch xóa hồ sơ. Khi có bản sao đã tải xuống hay chuyển cho người nhận, ghi nhận và xử lý theo phạm vi quyền đã thỏa thuận. Hồ sơ tài chính theo lịch lưu riêng.

Các lệnh dưới đây dùng chung tệp và thư mục. Chạy `maintain` trong đợt bảo trì hằng ngày sau khi dừng các tiến trình đang giữ kho. Trước khi xóa sớm, ghi căn cứ thẩm quyền, nghĩa vụ giữ lại, phạm vi bản sao và tham chiếu phê duyệt. Lệnh `restore` xuất vào tệp mới để người vận hành kiểm tra trước khi dùng phục vụ.

```powershell
$entry = 'products/larklink/m2/main.mjs'
$db = '../runs.sqlite'
$restricted = '../restricted-retention'
node $entry $db retention $restricted backup
node $entry $db retention $restricted maintain operator
node $entry $db retention $restricted log
node $entry $db retention $restricted restore <backup-id> ../restored.sqlite
```

# Phiếu chuẩn bị dữ liệu hóa đơn và đối soát DF

Kế toán dùng phiếu nội bộ này để đối chiếu hồ sơ và lập chứng từ theo [danh sách đã rà soát](../../artifacts/legal/2026-12-01_LARKLINK_DF_ACCOUNTANT_CHECKLIST.md). Dùng bản mẫu đã ẩn danh trong Git và giữ phiếu điền thật ở kho tài chính.

| Trường | Giá trị |
|---|---|
| Mã đơn | {{order_id}} |
| Mã phiếu kỹ thuật | {{request_id}} |
| Chủ thể mua / bán | {{buyer_entity}} / {{seller_entity}} |
| Dịch vụ | Dịch vụ DF cho một feed ETH/USD, một luồng staging, ma trận AC-23 và báo cáo PDF/JSON |
| Báo giá và quy đổi | {{quote_ref}} · tham chiếu 115 USDT |
| Phí trước thuế | {{base_vnd}} VND |
| Thuế | {{tax_vnd}} VND |
| Tổng phải thu | {{expected_vnd}} VND |
| Tham chiếu hóa đơn | {{invoice_ref}} |
| Phiên bản báo cáo đã giao | {{report_version}} · {{report_sha256}} |
| Hình thức thanh toán | Chuyển khoản VND |
| Chứng từ ngân hàng | {{bank_refs}} |
| Tổng thực nhận | {{received_vnd}} VND |
| Trạng thái sổ thực thu | {{reconciliation_status}} |
| Người xác nhận, thời gian UTC | {{finance_actor}} · {{confirmed_at}} |

Chỉ điền số tiền và thời điểm thực nhận theo chứng từ ngân hàng. Giữ báo cáo kỹ thuật và chứng từ tài chính theo quyền truy cập của từng kho.

# Quyết định mở M0 · Larklink Feed Policy Check

Ngày 01/12/2026 (Asia/Bangkok). Founder duyệt bốn mục trong chat và giao Agent triển khai đến khi có đủ T1–T6 và AC-18. Founder duyệt kết quả và chỉ định người vận hành khi cần.

1. Duyệt Build Plan v0.2 và đặc tả INT-01, PLT-04, PLT-02 v0.1 trên nền CORE-01, CORE-02 và DF-01 v0.2. M0 thực hiện PLT-01, DF-01, PLT-04 và thu bằng chứng PLT-03 cho một feed ETH/USD trên Ethereum Mainnet. API và kho lần chạy thuộc M1.
2. Duyệt diễn tập với hồ sơ mẫu và ngưỡng 7.200 giây. Chính sách nghiệp vụ của khách do kỹ sư và khách xác nhận trước khi chạy luồng staging.
3. Repo Larklink là nguồn chính. Baseline là `products/larklink/baseline/larklink-local.mjs` tại commit `f06f3e797b69a5e9b21a44f123a95df1c17cd24f`, SHA-256 `b75269ed03154fed229fbd83203b63bc0b33aa26a8012664f9cfeae76dc0550d`. M0 dùng Windows/Node local, một RPC công khai đã xác minh và lưu bằng chứng mẫu hoặc đã ẩn danh trong repo. Hồ sơ thật dùng kho phân quyền khi làm với khách.
4. Ước tính 5 ngày công kỹ thuật, chi mới 0 đồng theo phương án local và RPC công khai. Báo Founder trước mọi khoản phát sinh. Trần pilot theo kế hoạch là 10 triệu đồng.

SHA-256 của các bản được duyệt trong workspace.

| Tài liệu | SHA-256 |
|---|---|
| Build Plan v0.2 | `f046c98465f0429bde619987180beb41620e5eede63c8942d06e0e4e390facc5` |
| INT-01, PLT-04, PLT-02 v0.1 | `da5c3ca66ed5f666c0ae474b0471cefb65ed77ce982904afbd48c00ae979ecaf` |
| CORE-01, CORE-02, DF-01 v0.2 | `cfc910c4615a9dbbbe32563fa034ed1151674b36a5c3a655b4fadf19a9e4a768` |

[Build Plan](../../Functions/Larklink%20Feed%20Policy%20Check/BUILD_PLAN_FEED_POLICY_CHECK.md) · [Đặc tả kỹ thuật](../../Functions/Larklink%20Feed%20Policy%20Check/INT-01_PLT-04_SPEC.md) · [CORE và DF-01](../../Functions/Larklink%20Feed%20Policy%20Check/CORE-01_CORE-02_DF-01_SPEC.md)

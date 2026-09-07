# Crypto Market-Neutral / Carry / Arbitrage Strategy Universe — R&D tiếp nhận & đánh giá OPC (Track 2)

> Ngày: 2026-09-07 · Tag: `opc-research-strategy-universe-mn-v0.1` · Trạng thái: **R&D INPUT — chưa có strategy nào được cấp vốn / đưa vào vận hành**
> Nguồn: Tài liệu Founder cung cấp (research tổng hợp 20 chiến lược hedge/market-neutral/arbitrage; viện dẫn Coinbase/Galaxy/AIMA/CFA/CME). Ghi chú nghiên cứu: **tài liệu nguồn chưa kèm URL/ngày đầy đủ** — theo convention OPC (Legal/Research source hierarchy) cần bổ sung citation trước khi dùng làm căn cứ quyết định.
> Quan hệ: bổ sung cho `FUND_OS_RESEARCH_REVIEW_2026-09-07.md` (định vị: công ty quản lý quỹ/vốn, prop trước). Không sửa Constitution, không mở desk mới (D25), không bypass evidence ladder (D1).

---

## 1. Nội dung tiếp nhận (tóm tắt)

Phân loại 4 nhóm chiến lược: **CARRY** (funding/basis/lending/staking) · **ARBITRAGE** (cross-exchange/perp-perp/CEX-DEX/stat-arb/liquidation-MEV) · **VOLATILITY** (options delta-neutral/vol-arb/gamma/relative-value) · **ALPHA/DIRECTIONAL** (trend/momentum/mean-reversion/cross-sectional/regime). OPC hiện thuộc nhóm 4; đề xuất thêm nhóm 1+2 rồi tiến nhóm 3.

Đề xuất Tier: **Tier 1** = Trend(SET-006) + Spot–Perp Funding + Spot–Futures Basis + Pairs Stat-Arb + Cross-Exchange Funding. **Tier 2** = cross-sectional stat-arb/staking+hedge/options vol/gamma/LP+hedge (sau khi có Portfolio Engine). **Tier 3** = CEX-DEX MEV/liquidation bots/HFT/options MM/DeFi leverage (chưa có moat).

Kèm khung **Strategy Due Diligence 20 câu** (nguồn return, risk premium, hedge ratio, gross/net, capacity, tail, stress, decay, kill condition...) + chú ý tail risk của "neutral" (funding/basis/liquidity stress 2025, counterparty, venue freeze).

## 2. Đối chiếu với chuẩn OPC — nhận định phù hợp / cần chặn

### 2.1 Phù hợp & nên tiếp nhận (vào research pipeline, CHƯA cấp vốn)
- **Tư duy nguồn return phải trả lời rõ "kiếm tiền từ đâu"** → khớp D1 (evidence) + chuẩn SET dossier (G2): thêm mục "source of return / risk premium / hedge policy".
- **Funding/Basis/Pairs thuộc futures & multi-venue của pj04** (DOC-01 pj04 đã có knowledge base funding/liquidation/short) — research track tự nhiên, không mở desk mới (D25). Cross-exchange cần ≥2 venue + Execution Router (G4) — đúng thứ tự đã định.
- **Tail risk của market-neutral + "neutral ≠ risk-free"** → khớp quan điểm Risk-first; bổ sung risk map từng strategy (N8) và factor exposure (beta/delta/gamma/vega/funding/basis/venue/counterparty/liquidity) cho Fund Risk Engine (L3) — đúng phần "Neutral" định nghĩa lại trong memo trước.
- **DD 20 câu + capacity + decay/retirement** → bổ sung chuẩn Strategy Factory (khớp "strategy hôm nay tốt ≠ 5 năm nữa tốt").

### 2.2 Cần chặn / chưa theo đuổi (lý do OPC)
| Chiến lược/ý tưởng | Vì sao chưa làm | Điều kiện mở |
|---|---|---|
| Chạy song song nhiều strategy bằng **bot riêng lẻ** | Trái định hướng multi-strategy portfolio — cần Portfolio/Capital/Hedge engine trước (BLOCKER G6 wire risk/kill switch) | M1 xong fund layer tối thiểu |
| **Ratings 9-10/10** trong tài liệu | Là đánh giá chủ quan của nguồn cung cấp, chưa qua evidence ladder OPC (backtest reproducible/OOS/WFA/regime/fee/slippage) → không dùng làm căn cứ cấp vốn | Từng strategy qua Quant validation + Risk gate |
| **Options selling / gamma / vol-arb** (Tier 2–3) | Tail risk lớn, infrastructure cao, OPC chưa có options execution | Sau khi có nhóm 1+2 chạy ổn + Portfolio Engine |
| **CEX-DEX/MEV/liquidation/HFT** | Cạnh tranh khốc liệt, cần moat về infra/latency (bản thân nguồn ghi nhận) | Không ưu tiên (giữ ở research) |
| **Lending/credit arb** | Nguy cơ pháp lý (hoạt động tín dụng) + counterparty/smart-contract | Legal triage từng cấu trúc trước khi dùng |
| **Staking/LP + hedge** | Yield tới từ smart-contract/validator risk; chưa khớp hạ tầng hiện tại | Tier 2 khi có hedge engine |
| Giả định "market-neutral = an toàn" | Sai — tail risk 2025 (funding/basis/liquidity/counterparty stress) | Đã ghi nhận; Fund Risk Engine theo factor exposure |

## 3. Đề xuất tích hợp (chờ Founder chốt — không tự làm)
1. **Bổ sung "Strategy Due Diligence 20 câu"** làm chuẩn trong SET dossier (G2) — mọi strategy mới phải qua.
2. **Strategy Universe + Tier** → lưu làm bản đồ research (không phải danh sách được cấp vốn); mỗi strategy vào R&D pipeline phải có dossier riêng.
3. **Research track pj04 (futures):** Funding neutral (spot+perp), Basis (spot+futures), Pairs stat-arb — theo D25 (Founder mở) + gắn với DOC-01 knowledge base đã có.
4. **Citation bổ sung** (Coinbase/Galaxy/AIMA/CME URL + ngày) trước khi dùng làm căn cứ chính thức.

## 4. Câu hỏi chờ Founder
1. Tài liệu này có phải là **material #1** trong bộ tài liệu anh định gửi cho "bài toán tổng quan" không — hay anh gửi tiếp các tài liệu khác (model fund, legal, số liệu) để em gộp trước khi dựng bộ tài liệu chuẩn?
2. Có duyệt đưa **DD 20 câu** vào chuẩn SET dossier (G2) ngay không?
3. Anh muốn em mở **research track đầu tiên cho pj04** (funding/basis/pairs) để chuẩn bị dossier + backtest plan — hay chờ tới khi anh chốt bộ tài liệu tổng quan?
4. Có cần em ghi nhận danh sách **citation cần bổ sung** để anh gửi link nguồn không?

> Nguyên tắc: Agent đề xuất, Founder chốt. File này là R&D input — không cấp vốn, không mở desk mới, không sửa Constitution/quyết định APPROVED.

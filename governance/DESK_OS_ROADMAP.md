# OPC Desk OS — Roadmap xây dựng đủ module sản phẩm (v0.1)

> Ngày: 2026-08-26 · Tag: `opc-desk-os-roadmap-v0.1` · Trạng thái: **PLAN — theo chỉ đạo Founder (2026-08-26), bổ trợ `DESK_OS_RFC.md` (APPROVED) + `DESK_OS_BOT_STANDARDS.md`**
> Vai trò: Agent soạn roadmap; Founder chốt bảng module + thứ tự kickoff từng mục. Không sửa Constitution.

---

## 1. Nguyên tắc roadmap (theo yêu cầu Founder)

1. **Mỗi sản phẩm = 1 folder/repo riêng** — chuẩn như pj03 (Trading Spot), pj04 (Futures Engine). Không nhồi nhiều sản phẩm vào một repo.
2. **Phát triển độc lập** — mỗi module tự tiến, không bị ảnh hưởng tiến độ bởi module khác (song song, không chờ nhau).
3. **Xây kỹ chiến lược từng module TRƯỚC khi tích hợp** — module phải qua đủ gate (backtest reproducible + cost + paper) rồi mới được phép vào hệ thống tổng.
4. **Tích hợp phải được note lại** — mỗi lần một module được tích hợp vào hệ thống tổng OPC đều ghi rõ vào Integration Ledger (module/version/engine/risk/commit/gate/vốn...).
5. Mọi module tuân thủ chuẩn production (`DESK_OS_BOT_STANDARDS.md`) + Constitution (deterministic core, risk gate, kill switch, no-withdraw, fail-closed).

---

## 2. Kiến trúc mục tiêu — hệ thống tổng + các module

```
                OPC — HỆ THỐNG TỔNG (master)
   Company OS + Desk OS control plane + Integration Ledger
   (governance · risk/portfolio · kill switch · NAV/EOD · KPI · AI điều phối)
                     |
        tích hợp (có note từng lần)
                     |
   ┌────────┬────────┼────────┬────────┬────────┐
   v        v        v        v        v        v
 pj03     pj04     pj05     pj06     pj07     pj08 ...
 SPOT     FUT     DCA      GRID     TREND    MR
 ENGINE  ENGINE   DESK     DESK     DESK     DESK
   (đang có)       (mới — mỗi module 1 folder, xây kỹ rồi mới tích hợp)
   + pj09 ARB (research) + pj10 MM (research) — tích hợp khi vốn đủ ngưỡng
```

> Bản chất: **OPC master = nơi tích hợp + điều phối**; mỗi module phát triển như dự án con độc lập (LAB tier), khi đạt chuẩn mới "tích hợp vào hệ thống tổng OPC" (FACTORY tier) và được note.

---

## 3. Module registry (bảng đề xuất — Founder chốt tên/thứ tự)

| ID | Folder đề xuất | Sản phẩm / Chiến lược | Venue | Loại | Trạng thái | Vốn theo D22 |
|---|---|---|---|---|---|---|
| **OPC** | `C:\Workspace\OPC` | Hệ thống tổng: governance + control plane + ledger | — | MASTER | Đang có (Phase 0 + RFC APPROVED) | — |
| **pj03** | `pj03-AI CRYPTO TRADING AGENT` | Spot Engine (base: data/indicator/risk/execution spot) | Binance+OKX spot | ENGINE | Đang có — đóng red flag P1-01 | — |
| **pj04** | `pj04-FUTURE ENGINE` | Futures Engine (base: MDE + SET-006) | Binance USDⓈ-M → OKX | ENGINE | Đang có — paper; wire risk/kill-switch | — |
| **pj05** | (chờ chốt tên) | DCA Desk — tích sản dài hạn (spot) | pj03 | DESK | MỚI | Vốn thấp, ưu tiên P1 |
| **pj06** | (chờ chốt tên) | Grid Desk — mean reversion range, regime-gated | pj03 | DESK | MỚI | Vốn TB |
| **pj07** | (chờ chốt tên) | Trend/Momentum Desk — (SET-006 base + mở rộng) | pj03/pj04 | DESK | MỚI (tách/mở rộng) | Vốn TB — desk live đầu (D18) |
| **pj08** | (chờ chốt tên) | Mean Reversion Desk | spot/futures | DESK | MỚI | Vốn nhỏ (rủi ro cao) |
| **pj09** | (chờ chốt tên) | Arbitrage Desk (cross-exchange + funding) | Binance↔OKX | DESK | MỚI — research/paper trước | ≥ $2k mới tích hợp live |
| **pj10** | (chờ chốt tên) | Market Making Desk | futures/spot | DESK | MỚI — research/paper trước | ≥ $10k mới tích hợp live |

> Ghi chú quan hệ ENGINE ↔ DESK: pj03/pj04 là **execution engine + shared core** (data/indicator/journal/notify). Các DESK module **tái dùng engine qua interface chuẩn** khi tích hợp, nhưng vẫn phát triển độc lập ở folder riêng (không block nhau). Tên folder chính thức chốt ở mục 7.

---

## 4. Lộ trình theo track (song song — không block nhau)

```
TRACK 0 — Nền tích hợp (bắt đầu trước):
  M1: control plane (Journal/NAV/EOD + Reconciliation + RiskEngine + Kill switch)
      + Integration Ledger (`governance/INTEGRATIONS.md`) + chuẩn module gate
      + chốt vị trí control plane code

TRACK 1 — Engine base (song song, độc lập):
  pj04 harden: wire RiskEngine + kill switch executable + sizer + mainnet gate
     -> TREND Desk (futures) small live đầu tiên (D18/D19)
  pj03: đóng red flag (reproducibility/fail-closed/versioning) -> Spot base sẵn sàng

TRACK 2 — Strategy modules (song song, độc lập từng module):
  DCA (pj05) -> Grid (pj06) -> TREND mở rộng (pj07) -> MR (pj08)
  Mỗi module: spec -> reproducible backtest + cost -> paper trên engine
              -> gate -> TÍCH HỢP (note vào Ledger) -> cấp vốn theo D22

TRACK 3 — Research trước (không chặn Track 1/2):
  ARB (pj09) + MM (pj10): research + paper + hạ tầng (latency/fee tier/sub-account)
  -> tích hợp live khi vốn đạt ngưỡng (≥ $2k / ≥ $10k)

VÒNG REVIEW: monthly KPI (mỗi module tích hợp vào vòng đánh giá)
            + quarterly capital allocation theo D22 (rủi ro cao = vốn nhỏ)
```

> Lý do tách track: theo yêu cầu Founder — mỗi module tự tiến; lỗi/chậm của module này KHÔNG kéo module khác; chiến lược nào cũng được xây kỹ đủ trước khi tích hợp.

---

## 5. Module lifecycle & gate (xây kỹ TRƯỚC khi tích hợp)

Mỗi module (DESK) phải qua đủ các bước — độc lập, không phụ thuộc module khác:

```
g1  SPEC: module spec + risk profile + vốn dự kiến        (R&D + Product + Quant)
g2  EVIDENCE: reproducible backtest + cost model + regime (Quant)
g3  PAPER: chạy paper/testnet trên engine N ngày           (Engineering + QA)
g4  GATE: Risk review + Security review                    (BLOCK/PASS)
g5  TÍCH HỢP: Founder approve -> note Ledger -> wire control plane
             -> cấp vốn theo D22 -> live (small trước)
g6  VẬN HÀNH: vào monitoring + KPI monthly/quarterly
```

**Điều kiện tối thiểu để note tích hợp (mẫu):** module version · strategy version · engine version · code commit · backtest report · paper kết quả · risk rules version · security review · Founder approval · vốn cấp · KPI baseline.

> Nguyên tắc: module chưa qua g1–g4 KHÔNG được vào Integration Ledger. Không có kiểu "tích hợp sơ bộ rồi tính sau".

---

## 6. Integration Ledger (mẫu — file chính thức tạo ở M1)

File: `governance/INTEGRATIONS.md` — mỗi lần tích hợp 1 module = 1 dòng, ghi rõ "đã tích hợp vào hệ thống tổng OPC":

| Ngày | Module | Version | Engine | Backtest | Paper | Risk rules | Security | Founder | Vốn | Trạng thái |
|---|---|---|---|---|---|---|---|---|---|---|
| 2026-08-26 | (trống — chờ M1) | — | — | — | — | — | — | — | — | — |

---

## 7. Việc tiếp theo & open items (chờ Founder chốt)

1. **Duyệt bảng module §3** — xác nhận danh sách + tên folder chính thức (pj05 DCA? pj06 Grid? pj07 TREND? pj08 MR? pj09 ARB? pj10 MM?).
2. **Kickoff thứ tự**: đề xuất bắt đầu **Track 0 (M1 control plane + Ledger)** và **Track 1 pj04 harden** song song — pj04 gần chuẩn nhất, đúng hướng "futures-test trước" (D18).
3. **Vị trí control plane code** (open §11 RFC): OPC repo mỏng hay repo điều phối riêng — chốt ở M1.
4. Tạo `governance/INTEGRATIONS.md` khi M1 bắt đầu.
5. Commit `84c6722` (RFC + Decision Log D17–D22) hiện chưa push — anh cho phép push lên origin?

---

> Nguyên tắc: Agent đề xuất, Founder chốt. Roadmap này chỉ có hiệu lực thiết kế; mỗi module được tạo folder + phát triển là một quyết định riêng, có gate riêng.
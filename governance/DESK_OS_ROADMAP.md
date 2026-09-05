# OPC Desk OS — Roadmap xây dựng đủ module sản phẩm (v0.2)

> Ngày: 2026-08-26 · Tag: `opc-desk-os-roadmap-v0.2` · Trạng thái: **PLAN — chuẩn hoá theo Founder (D23/D24 chốt, không hỏi lại)**
> Vai trò: Agent soạn roadmap + note kickoff; **Founder tự implement sản phẩm khi phù hợp**. Không sửa Constitution.

---

## 1. Nguyên tắc roadmap

1. **Mỗi sản phẩm = 1 repo/folder riêng** chuẩn pjNN (D23 — tên đã chốt, không hỏi lại).
2. **Phát triển độc lập** — mỗi module tự tiến, không bị ảnh hưởng tiến độ bởi module khác.
3. **Xây kỹ chiến lược từng module TRƯỚC khi tích hợp** — module phải qua đủ gate (spec → backtest reproducible + cost → paper → risk/security) mới được tích hợp.
4. **Repo model (D24):** mỗi sản phẩm giữ repo riêng; sẽ **merge chung vào repo OPC khi sản phẩm chạy tốt và ổn định doanh số**. Mỗi lần tích hợp/vào hệ thống tổng OPC đều note vào Integration Ledger.
5. Mọi module tuân thủ chuẩn production (`DESK_OS_BOT_STANDARDS.md`) + Constitution (deterministic core, risk gate, kill switch, no-withdraw, fail-closed).

---

## 2. Kiến trúc mục tiêu

```
                OPC — HỆ THỐNG TỔNG (master)
   Company OS + Desk OS control plane + Integration Ledger
   (governance · risk/portfolio · kill switch · NAV/EOD · KPI · AI điều phối)
                     |
        tích hợp (note Ledger)  →  merge repo khi chạy tốt + ổn định doanh số
                     |
   ┌────────┬────────┼────────┬────────┬────────┬────────┐
   v        v        v        v        v        v        v
 pj03     pj04     pj05     pj06     pj07     pj08     pj09/pj10
 SPOT     FUTURES  DCA      GRID     TREND    MR       ARB / MM
 ENGINE   ENGINE   DESK     DESK     DESK     DESK     (research)
   (đang có — base engine)   (module mới: mỗi module 1 repo riêng)
```

> **Master = OPC** (nơi tích hợp + điều phối + control plane). Mỗi module là dự án con độc lập (LAB tier); khi đạt chuẩn mới tích hợp vào hệ thống tổng OPC (FACTORY tier); khi chạy tốt + doanh số ổn định mới merge repo chung vào OPC (D24).

---

## 3. Module registry — tên chuẩn (D23, chốt 2026-08-26)

| ID | Folder / Repo | Sản phẩm | Venue | Loại | Trạng thái | Vốn theo D22 |
|---|---|---|---|---|---|---|
| **OPC** | `C:\Workspace\OPC` | Hệ thống tổng: governance + control plane + ledger | — | MASTER | Đang có (Phase 0 + RFC APPROVED) | — |
| **pj03** | `pj03-AI CRYPTO TRADING AGENT` (giữ tên) | Spot Engine (base) | Binance+OKX spot | ENGINE | Đang có — đóng red flag P1-01 | — |
| **pj04** | `pj04-FUTURE ENGINE` | **Futures Engine** (base: MDE + SET-006) | Binance USDⓈ-M → OKX | ENGINE | Đang có — paper; wire risk/kill-switch | — |
| **pj05** | `pj05-DCA` | **DCA Desk** — tích sản dài hạn (spot) | pj03 | DESK | MỚI | Vốn thấp, ưu tiên P1 |
| **pj06** | `pj06-GRID` | **Grid Desk** — range, regime-gated | pj03 | DESK | MỚI | Vốn TB |
| **pj07** | `pj07-TREND-MOMENTUM` | **Trend/Momentum Desk** (SET-006 base + mở rộng) | pj03/pj04 | DESK | MỚI (tách/mở rộng) | Vốn TB — desk live đầu (D18) |
| **pj08** | `pj08-MEAN-REVERSION` | **Mean Reversion Desk** | spot/futures | DESK | MỚI | Vốn nhỏ (rủi ro cao) |
| **pj09** | `pj09-ARBITRAGE` | **Arbitrage Desk** (cross-exchange + funding) | Binance↔OKX | DESK | MỚI — research/paper trước | ≥ $2k mới tích hợp live |
| **pj10** | `pj10-MARKET-MAKING` | **Market Making Desk** | futures/spot | DESK | MỚI — research/paper trước | ≥ $10k mới tích hợp live |

> Naming rule (D23): folder mới luôn đặt `pjNN-<TÊN_SẢN_PHẨM>` theo danh sách trên; folder tiếp theo (pj11+) cùng quy tắc. **Không hỏi lại tên nữa.**
> Quan hệ ENGINE ↔ DESK: pj03/pj04 là execution engine + shared core. DESK module tái dùng engine qua interface chuẩn khi tích hợp nhưng phát triển độc lập ở repo riêng.

---

## 4. Lộ trình & kickoff (NOTE — Founder tự implement khi phù hợp)

```
TRACK 0 — Nền tích hợp (đề xuất làm trước):
  M1: control plane (Journal/NAV/EOD + Reconciliation + RiskEngine + Kill switch)
      + Integration Ledger (`governance/INTEGRATIONS.md`) + chuẩn module gate

TRACK 1 — Engine base (đang có, harden dần):
  pj04: wire RiskEngine + kill switch executable + sizer + mainnet gate
     -> TREND Desk (futures) small live đầu tiên (D18/D19)
  pj03: đóng red flag (reproducibility/fail-closed/versioning)

TRACK 2 — Strategy modules (mỗi module 1 repo, độc lập):
  pj05 DCA -> pj06 Grid -> pj07 Trend/Momentum -> pj08 Mean Reversion
  Mỗi module: spec -> backtest reproducible + cost -> paper trên engine
              -> gate -> TÍCH HỢP (note Ledger) -> cấp vốn theo D22

TRACK 3 — Research trước (không chặn Track 1/2):
  pj09 ARB + pj10 MM: research + paper + hạ tầng (latency/fee tier/sub-account)
  -> tích hợp live khi vốn đạt ngưỡng (≥ $2k / ≥ $10k)

VÒNG REVIEW: monthly KPI (module đã tích hợp) + quarterly capital theo D22
MERGE: module nào chạy tốt + doanh số ổn định -> merge repo chung vào OPC (D24)
```

> **Kickoff:** thứ tự khuyến nghị ghi tại đây; **Founder tự vào implement từng sản phẩm khi phù hợp** — Agent không tự khởi động module mới khi chưa được yêu cầu.

---

## 5. Module lifecycle & gate (xây kỹ TRƯỚC khi tích hợp)

```
g1  SPEC: module spec + risk profile + vốn dự kiến        (R&D + Product + Quant)
g2  EVIDENCE: reproducible backtest + cost model + regime (Quant)
g3  PAPER: chạy paper/testnet trên engine N ngày           (Engineering + QA)
g4  GATE: Risk review + Security review                    (BLOCK/PASS)
g5  TÍCH HỢP: Founder approve -> note Ledger -> wire control plane
             -> cấp vốn theo D22 -> live (small trước)
g6  VẬN HÀNH: monitoring + KPI monthly/quarterly;
             chạy tốt + doanh số ổn định -> MERGE repo vào OPC (D24)
```

**Điều kiện tối thiểu để note tích hợp:** module version · strategy version · engine version · code commit · backtest report · paper kết quả · risk rules version · security review · Founder approval · vốn cấp · KPI baseline.

---

## 6. Integration Ledger

File: `governance/INTEGRATIONS.md` — tạo khi M1 bắt đầu. Mỗi lần tích hợp 1 module = 1 dòng:

| Ngày | Module | Version | Engine | Backtest | Paper | Risk rules | Security | Founder | Vốn | Trạng thái |
|---|---|---|---|---|---|---|---|---|---|---|
| (chờ M1) | — | — | — | — | — | — | — | — | — | — |

---

## 7. Trạng thái quyết định & việc tiếp theo

- **D23 — Tên module chuẩn:** chốt (mục 3). Không hỏi lại.
- **D24 — Repo model:** mỗi sản phẩm repo riêng → merge chung vào OPC khi chạy tốt + ổn định doanh số. Chốt.
- **Kickoff:** chỉ note thứ tự (mục 4); Founder tự implement khi phù hợp.
- **Control plane code:** đặt trong OPC (master) khi mở M1 — theo D24 (OPC là nơi tích hợp/merge cuối).
- **Push:** các commit governance đã push lên origin (2026-08-26).
- **Framing:** Desk OS được nhìn qua reference **AI-Native Crypto Fund Management OS** — `FUND_OS_ARCHITECTURE_V2.md` (tầng L0–L6; gap G1–G9 trong `FUND_OS_GAP_ANALYSIS.md`). Tên repo pjNN giữ nguyên (D23); labels desk→strategy, control plane→fund layer.

---

> Nguyên tắc: Agent đề xuất, Founder chốt. Mỗi module được tạo repo + phát triển là quyết định riêng, có gate riêng.
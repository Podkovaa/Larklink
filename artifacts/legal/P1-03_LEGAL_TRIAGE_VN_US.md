# P1-03 — Legal Triage (Consolidated: Việt Nam + Mỹ)

> Task: `P1-03` · Ngày: 2026-08-26 · Tag: `opc-p1-03-v0.1`
> Nguồn chi tiết: [`P1-03-legal-triage-vietnam.md`](P1-03-legal-triage-vietnam.md) · [`P1-03_legal-triage_US_2026-08-26.md`](P1-03_legal-triage_US_2026-08-26.md)
> Phạm vi: pre-build risk classification cho C1 (Indicator) · C2 (Signal) · C3 (Bot) — **KHÔNG phải legal opinion; chỗ nào FLAG cần qualified counsel.**
> Verdict: `LOW / MEDIUM / HIGH / BLOCKED` (risk) → map gate `PASS / FLAG / BLOCK`.

---

## 1. Verdict matrix (2 vùng × 3 candidate)

| Candidate | 🇻🇳 Việt Nam | 🇺🇸 Mỹ | Kết luận chung |
|---|---|---|---|
| **C1 — Indicator** | **LOW → PASS** | **LOW → PASS** (điều kiện marketing) | ✅ **An toàn bán ở cả VN + US** — chỉ cần disclaimer + claim review |
| **C2 — Signal/Alert** | **MEDIUM → FLAG** (luật sư VN) | **MEDIUM → FLAG** (luật sư US; CTA grey) | ⚠️ **FLAG cả 2** — cần counsel trước khi bán có phí |
| **C3 — Automated Bot** | **HIGH → FLAG/BLOCK** (launch ngoài VN trước) | **HIGH → FLAG→BLOCK** (CTA registration) | 🛑 **FLAG/BLOCK cả 2** — cần registration/structure + counsel |

> **Hội tụ rõ:** cả VN và US đều xếp **C1 = an toàn nhất, C3 = rủi ro nhất**. Điều này **xác nhận** thứ tự đề xuất của P1-02 (C1 → C2 → C3).

---

## 2. Red lines chung (BLOCK tuyệt đối, khớp Constitution)

| Red line | VN | US | Constitution |
|---|---|---|---|
| Quyền withdraw/transfer/custody trên tài khoản khách | BLOCK | BLOCK | #7 |
| Bán như "managed/we trade for you" không đăng ký CTA/portfolio mgmt | BLOCK (license chứng khoán) | BLOCK (CTA/IA) | — |
| Advice cá nhân hoá không đăng ký RIA/IA | BLOCK | BLOCK | — |
| Profit guarantee / win-rate-only / fake testimonials | BLOCK (Luật Quảng cáo) | BLOCK (FTC §5) | #3, #8 |
| Pooling tiền khách (shared wallet/PnL pool) | BLOCK | BLOCK (CPO) | #7 |
| Trade token bị SEC coi là securities mà chưa phân tích IA | — | BLOCK | — |
| LLM thấy API key / credential khách | BLOCK | BLOCK | #7 |

---

## 3. Yêu cầu human counsel (KHÔNG thể tự triage)

| Cần luật sư | VN | US |
|---|---|---|
| C2: classification opinion (advice vs data feed / CTA vs publisher exclusion) | ✅ | ✅ |
| C3: registration roadmap (portfolio mgmt / CTA-RIA; discretionary vs tool) | ✅ | ✅ |
| T&C + privacy notice + marketing copy sign-off | ✅ | ✅ |
| Tax structuring (VAT class, cross-border, CIT/PIT) | ✅ | — |
| Token-by-token securities sweep (symbol universe) | — | ✅ |
| State IA/MT sweep (mục tiêu từng bang) | — | ✅ |

---

## 4. Điều kiện để mở từng candidate (rollout theo D15: VN + US trước)

| Candidate | Điều kiện release |
|---|---|
| **C1** | Disclaimer chuẩn + claim review (Gate 10) + tax registration. **Đủ điều kiện bán ngay** ở VN + US. |
| **C2** | Cần counsel VN + US trước; US: giữ `≤15 clients/12mo` (NFA de minimis) **hoặc** geofence US; không cá nhân hoá; không mở rộng sang stocks/forex (→ BLOCK). |
| **C3** | **Launch ngoài VN/US trước**; quay lại VN sau khi luật pilot rõ (2026+); US cần quyết định CTA registration + non-discretionary tool framing. |

---

## 5. RE-REVIEW triggers (Legal memory)

1. **VN**: khi Nghị định/thông tư hướng dẫn Resolution 05/2025/NQ-CP được ban hành; khi MOF chốt thuế crypto (0.1% draft).
2. **US**: khi CLARITY Act / "Regulation Crypto Assets" thành luật cuối; thay đổi phân loại SEC-CFTC token; FinCEN 2023 NPRM.
3. **Cả 2**: khi bất kỳ candidate đổi version/business model/jurisdiction → RE-REVIEW REQUIRED.

---

> Agent (LEGAL-001) chỉ phân loại rủi ro; **Founder + qualified counsel chốt**. Không có Legal PASS → không release (CLAUDE.md §4).

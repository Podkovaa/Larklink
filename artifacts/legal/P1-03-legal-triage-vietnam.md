# P1-03 — Legal Triage: Vietnam (C1 / C2 / C3)

- **Author:** Legal/Compliance Agent (LEGAL-001)
- **Date:** Early 2026 (research window: 2025 – early 2026, web search)
- **Jurisdiction:** Vietnam (Founder based in Hanoi, VN; global customers)
- **Type:** Pre-build risk classification — NOT a legal opinion; human VN counsel required where flagged.
- **Scope:** C1 Trend-Pyramid Indicator · C2 Signal/Alert service · C3 Automated Trading Bot
- **Verdict model:** LOW / MEDIUM / HIGH / BLOCKED (risk) → maps to gate verdict PASS / FLAG / BLOCK.

Every claim below follows: **Source + Date + Jurisdiction + Confidence + Interpretation**. "Settled" = clear law; "grey" = interpretation risk.

---

## 1. Jurisdiction snapshot (VN) — crypto stance, regulators, framework

**Key regulators:** State Bank of Vietnam (SBV — payments, AML, credit), State Securities Commission / Ministry of Finance (SSC–MOF — securities, and now the crypto-asset pilot), Ministry of Finance (tax), Ministry of Industry & Trade (consumer protection, e-commerce).

**Crypto legal status — the "settled" core:**

1. **Crypto/virtual assets are NOT legal tender and NOT a legal means of payment in VN.**
   Source: Decree 52/2024/ND-CP on non-cash payments (SBV), effective 1 Jul 2024 + Law on Digital Technology Industry 2025 (NA, effective 1 Jul 2025) + Law on AML 2022.
   Date: 2024–2025 · Jurisdiction: VN · Confidence: **High (settled)** · Interpretation: Payment services may only be provided by SBV-licensed institutions; using Bitcoin/crypto to pay for goods/services is prohibited and sanctioned; **holding/investing in crypto by individuals is not itself prohibited**, but is unprotected.
   Sources: [VietlawOnline/LuatVietnam](https://www.vietlawonline.com/vn/khong-duoc-phep-dung-bitcoin-lam-phuong-tien-thanh-toan-gdpl44592.html?lang=vn), [SBLaw](https://sblaw.vn/payment-using-virtual-currency/), [Duane Morris (17 Jul 2025)](https://blogs.duanemorris.com/vietnam/2025/07/17/vietnam-new-milestone-for-virtual-assets-and-cryptocurrencies-the-law-on-digital-technology-industry-what-you-should-know/)

2. **2025–2026 turning point: crypto moved from "grey zone" to a licensed pilot market.**
   Source: Law on Digital Technology Industry 2025 (Art. on virtual assets + digital platforms) — first statutory recognition of virtual assets; Government Resolution 05/2025/NQ-CP approving the pilot framework; SSC began accepting licence applications for crypto-asset trading platforms, target: licences by mid-Jan 2026; pilot reported capped at ~5 licensed exchanges.
   Date: Jun 2025 – Jan 2026 · Jurisdiction: VN · Confidence: **High** on the direction; **Medium** on exact pilot parameters (reported duration varies: ~2-year vs ~5-year pilot; conditions incl. capital + operational capacity).
   Interpretation: A VASP-licensing regime is being stood up NOW. This changes the calculus for C2/C3: providers of crypto-related services to VN residents may become licensable/reviewable rather than merely "unregulated".
   Sources: [Allen & Gledhill](https://www.allenandgledhill.com/perspectives/articles/31332/vnkh-vietnam-establishes-digital-technology-framework-and-launches-crypto-asset-market-pilot-program), [Mondaq — licence applications open](https://webiis08.mondaq.com/fin-tech/1736116/), [SGGP — SSC licensing process](https://en.sggp.org.vn/state-securities-commission-begins-licensing-process-for-crypto-asset-exchanges-post123431.html), [SGGP — mid-Jan deadline](https://en.sggp.org.vn/finance-ministry-races-to-license-crypto-platforms-by-mid-january-deadline-post123148.html), [Krysos Trust on Res. 05/2025/NQ-CP](https://krysostrust.com/insights/vietnam-vasp-licensing-resolution-05-2025-nq-cp), [InvestGlobal — 5-year trial](https://en.investglobal.vn/article/detail/five-year-test-run-for-vietnam-s-digital-asset-market.html)

3. **AML is live for virtual assets.**
   Source: Law on AML 14/2022/QH15 (eff. 1 Mar 2023) + Circular 06/2024/TT-NHNN (SBV, eff. 30 Jun 2024) — adds 15 suspicious-transaction indicators involving virtual assets.
   Date: 2023–2024 · Jurisdiction: VN · Confidence: **High (settled)** · Interpretation: Even unlicensed actors can be pulled in via AML reporting expectations and bank-side scrutiny; VN banks actively block fiat on-ramps to crypto exchanges.
   Source: [baovephapluat.vn](https://baovephapluat.vn/kiem-sat-24h/van-de-su-kien/bo-sung-quy-dinh-ve-dau-hieu-dang-ngo-lien-quan-tai-san-ma-hoa-de-phong-chong-rua-tien-204903.html), [VNA](https://www.vietnam.vn/en/luat-hoa-15-dau-hieu-dang-ngo-ve-rua-tien-voi-tai-san-ma-hoa)

4. **Tax on crypto for individuals: unsettled (draft).**
   Source: MOF public consultation (Nov 2025) on interim taxation of digital/crypto assets — proposed **0.1% tax on transfer price** for individuals; not yet enacted.
   Date: Nov 2025 · Jurisdiction: VN · Confidence: **Low-Medium (grey, draft only)** · Interpretation: No settled PIT/CIT treatment for crypto gains today; treat as grey until the Decree/Resolution passes.
   Sources: [Vietnam News](https://vietnamnews.vn/economy/1765675/finance-ministry-seeks-public-feedback-on-minimal-tax-on-digital-assets.html), [regfollower](https://regfollower.com/vietnam-mof-proposes-interim-tax-rules-for-crypto-assets/), [VNA — 0.1% proposal](https://www.vietnam.vn/en/ap-thue-0-1-gia-chuyen-nhuong-tai-san-ma-hoa)

**Securities / advisory licensing framework (relevant to C2, C3):**
- Law on Securities 54/2019/QH14: **securities consulting** and **fund/portfolio management** are licensed activities of securities companies and fund management companies (SSC-regulated). **Settled.** Confidence: High.
- SSC actively warns against **illegal online securities consulting** (2025) — shows enforcement appetite. Confidence: High that warnings exist; Medium on whether crypto signals fall inside (crypto is **not** a "security" under VN law today — grey).
- No general "financial advisory" licence exists in VN outside the securities context.
Sources: [SSC warning (VNA)](https://www.vietnam.vn/en/ubcknn-canh-bao-tu-van-chung-khoan-trai-phep-tren-mang), [luatdoanhtri — securities company licensing](https://luatdoanhtri.vn/securities-company-licensing-and-operating-conditions), [LuatVietnam — securities co. operations](https://www.luatvietnam.net/en/regulations-on-operation-of-securities-companies-from-february-15th-2021--vbpl109978.vlo)

**Tax / e-commerce (relevant to all candidates):**
- Founder sells from VN → **CIT 20%** on profits; **VAT** on digital goods/services (10% standard; some digital-content exemptions exist — nuanced, verify). Confidence: High on obligation, Medium on rate class of "indicators/signals/subscriptions".
- New **VAT Law 48/2024/QH15** (eff. 1 Jul 2025) expands taxpayer scope incl. individuals selling online. Settled.
- **E-commerce/digital platforms must declare & withhold tax on behalf of sellers from 2025** (Law 56/2024/QH15 amending Tax Administration Law; invoice rules per Decree 70/2025/ND-CP, eff. 1 Jun 2025). If selling via TradingView/Gumroad-type rails, confirm who withholds.
- Foreign-supplier registration portal (GDT) applies to non-resident digital suppliers (Decree 126/2020 as amended) — relevant if OPC later sells from an offshore entity.
Sources: [BDO Indirect Tax News VN](https://www.global-acc.bdo.global/en-gb/insights/tax/indirect-tax/vietnam-new-compliance-obligations-for-e-commerce-and-digital-platform-sellers), [laodong.vn — platforms withhold from 2025](https://news.laodong.vn/kinh-doanh/san-thuong-mai-dien-tu-nop-thue-thay-nguoi-ban-tu-2025-1423506.ldo), [PwC NewsBrief (Jan 2025)](https://www.pwc.com/vn/en/publications/2025/250103-some-important-changes-to-the-vietnamese-tax-administrative-rules.pdf), [Forvis Mazars — Decree 70/2025](https://www.forvismazars.com/vn/en/insights/vietnam-updates/newsletters-alerts/vietnam-tax-legal-updates/tax-alert-decree-no.-70-2025-nd-cp), [Mondaq — how VN taxes e-commerce](https://webiis08.mondaq.com/tax-authorities/1602974/)

**Consumer protection & advertising (all candidates):**
- Law on Consumer Protection 09/2023/QH15 (eff. 1 Jul 2024): bans unfair/misleading practices; distance-contract rules for online purchases. Settled.
- Law on Advertising 16/2012/QH13 + Decree 181/2013: false/misleading advertising prohibited; **guaranteed-profit claims** are high-risk marketing.
Sources: [Law on Advertising (VN Law Firm)](https://vnlawfirm.vn/van-ban/law-on-advertising-of-vietnam-2012/), [Frasers VN consumer law update](https://www.frasersvn.com/api/uploads/Legal_Update_Strengthening_Consumer_Protection_September_2023_011cb3b468.pdf)

---

## 2. Per-candidate verdict

### C1 — Trend-Pyramid Indicator (TradingView Pine Script, education/tool): **LOW** (PASS-track with conditions)

Selling a script/indicator as a tool is **software distribution, not investment advice**: VN law licenses *securities consulting/services*, not the mere sale of analysis code, and a script makes no customer-specific recommendation, holds no assets, executes nothing. Confidence: **High** that no financial-services licence is triggered; **Medium** on VAT class. Touchpoints: TradingView vendor/publishing rules (Tier 2), advertising law (no profit claims), consumer law T&C, VAT/CIT on sales. Grey area: only if marketing copy starts claiming results/guarantees, or if the script is framed as "advice". Verdict: **LOW → PASS-track** once disclaimers + claim review are in place; no human VN lawyer strictly required, but a T&C review is cheap insurance.

### C2 — Paid Signal/Alert service (BUY/WAIT/REJECT via Telegram/webhook): **MEDIUM** (FLAG-track)

A subscription delivering trade signals edges toward **investment advisory** territory. **Settled:** (a) crypto is not a "security" under the Law on Securities 2019, so a crypto-only signal feed is not squarely "securities consulting" today — no licence exists that obviously applies; (b) advertising/consumer law bans guarantees. **Grey:** (i) SSC's 2025 crackdown on unlicensed online "securities consulting" signals enforcement appetite, and its new crypto-pilot mandate means crypto-adjacent services are on its radar; (ii) if any signal is personalized (customer-specific advice) it looks far more like regulated "investment advice"; (iii) the pilot regime may eventually catch signal providers. Mitigations below materially reduce, but do not eliminate, risk. Verdict: **MEDIUM → FLAG: human VN lawyer review required before paid VN sales.**

### C3 — Automated Trading Bot (customer API keys, auto-execution, no withdrawal): **HIGH** (FLAG / effectively BLOCK for VN go-to-market)

Auto-executing trades on customer accounts under OPC's own deterministic engine is the closest VN profile to **discretionary portfolio/asset management**, which is a **licensed securities business** (fund management company / securities company, SSC) — **settled** for regulated instruments, **grey** for crypto. Additional exposure: (a) the new VASP pilot makes unlicensed "service providers" to VN residents increasingly reviewable; (b) Binance API terms + account-integrity rules restrict third-party tooling (600+ accounts banned Jul 2025 for unauthorized tools) — a multi-customer bot service needs care; (c) no custody/withdrawal rights significantly reduce MSB/escrow classification (Constitution rule 7 already hard-codes this — keep it); (d) on-boarding VN retail customers creates AML/CDD expectations. Verdict: **HIGH → FLAG with presumption of BLOCK for VN at launch; recommend launching C3 for non-VN jurisdictions first and returning to VN only after pilot-law clarity + licensed/partner structure + human VN legal opinion.**

---

## 3. Red lines / hard blockers (anything clearly prohibited)

| # | Red line | Basis | Status |
|---|---|---|---|
| R1 | Crypto used as means of payment (accepting crypto for goods/services) | Decree 52/2024/ND-CP; Law on Digital Technology Industry 2025 | **Settled — prohibited.** Never accept crypto payment from customers. |
| R2 | Providing payment services / handling customer fiat or crypto custody without SBV licence | Decree 52/2024/ND-CP | **Settled — prohibited.** No custody, no withdrawal rights (matches Constitution rule 7). |
| R3 | Operating an unlicensed crypto exchange/VASP (matching/order-book/taking customer assets) | Pilot regime Res. 05/2025/NQ-CP; general law | **Prohibited outside the licensed pilot.** OPC must never be the venue. |
| R4 | Profit guarantees / guaranteed-returns marketing | Law on Advertising 2012; consumer law 2023; OPC Constitution rule 3 | **Settled — prohibited.** No "98% win rate 🔥", no "guaranteed profit". |
| R5 | Unlicensed securities consulting/advice where the product covers *securities* (stocks, bonds, derivatives) | Law on Securities 2019 + SSC enforcement | **Settled for securities.** If C2/C3 ever adds non-crypto instruments → BLOCK without SSC licence. |
| R6 | Personal data mishandling / failure to honor consumer distance-contract rights | Law on Consumer Protection 2023, Decree 13/2023 (PDPD) | **Settled obligations.** T&C + privacy notice required. |

---

## 4. Recommended mitigations

**Product/terms (all candidates):**
- Disclaimers on every surface: *educational tool only; not investment advice; no guarantee of results; past performance ≠ future results; user executes at own risk* (C2: "non-personalized signals, no advice to any specific person").
- T&C: defined service scope, exclusion of liability for losses, no-custody statement, risk disclosure, refund/withdrawal policy per consumer law, arbitration/governing-law clause (human lawyer to draft).
- Marketing claim review gate (already in OPC lifecycle) — ban all return/win-rate claims.

**Entity & tax (Founder in Hanoi):**
- Operate via a VN-registered entity (LLC) with a tax code; register VAT; issue e-invoices; pay CIT/PIT properly. Get a VN tax advisor to classify each SKU (software/VAT-exempt vs electronic service/VAT 10%) — this is a tax-advisor question, not settled.
- If selling through TradingView/Gumroad/Paddle: confirm which party withholds/remits tax (platforms withhold from 2025 under Law 56/2024); keep records.

**Targeting & sequencing:**
- C1: fine to sell in VN now (with disclaimers + claim review).
- C2: geo-flag; do not market to VN as "investment advisory"; position as education + data feed; human VN legal review before paid VN launch.
- C3: **launch non-VN first**; exclude VN residents at sign-up until pilot law matures (2026+) and a licensed/partner structure or local legal opinion exists.

**C3-specific technical compliance:**
- Maintain Constitution rule 7: trading-only API keys, no withdrawal/transfer permission, per-customer isolated keys, kill switch, fail-closed. These also materially strengthen the legal position (no custody → not a VASP/MSB).
- Review Binance API Service Terms + account-integrity rules before launch; avoid anything resembling unauthorized third-party tooling/copy-trading aggregation.
- Light CDD/KYC for C3 subscribers (name/email/verification) to demonstrate AML posture.

**What needs a human VN lawyer (cannot be resolved by this triage):**
1. C2/C3 classification opinions (investment-advice vs data feed; portfolio-management vs software automation) before any paid VN go-live.
2. Full T&C, privacy notice (Decree 13/2023 PDPD), consumer-law compliance.
3. Tax structuring (VAT class of each SKU, cross-border sales, PIT/CIT), and tax treatment of founder compensation.
4. Ongoing monitoring of the pilot regime (Resolution 05/2025/NQ-CP implementing instruments) — re-triage once the exchange-licensing decree/resolution is published.

---

## 5. Confidence & open items

**C1 — LOW.** Confidence: High (no licence triggered; software/education). Open: VAT class of script sales; TradingView vendor-revenue-share tax handling; whether paid invite-only scripts are subject to TradingView's own marketplace rules (yes — follow Vendor Requirements). No material grey area.

**C2 — MEDIUM.** Confidence: High on "no obvious existing licence for crypto signals"; Medium on SSC/pilot re-characterization risk and on whether personalized signals = regulated advice. Open: (i) do not extend to stocks/forex/CFDs — that flips to BLOCK; (ii) monitor pilot secondary instruments; (iii) tax on subscriptions = settled business income, but user-side crypto-gain tax is draft-only.

**C3 — HIGH.** Confidence: Medium on "portfolio-management characterization" (genuinely grey until pilot law settles); High on the red lines (no custody/payment/exchange). Open: (i) exact scope of the pilot licence for "trading services" (if it captures signal/automation providers, C3 VN entry needs a licence or licensed partner); (ii) Binance API terms compliance; (iii) MOF crypto-tax final rules. Presumption: **BLOCK for VN at launch; pursue non-VN first.**

---

*This triage is legal research & compliance intelligence, not a legal opinion. Verify every citation before relying on it; the pilot framework (Resolution 05/2025/NQ-CP instruments) is fast-moving — RE-REVIEW REQUIRED when the implementing decree/resolution is published or when any candidate changes version.*

# P1-03 Legal Triage — UNITED STATES (pre-build risk classification)

- **Agent**: Legal/Compliance (LEGAL-001) · **Date**: 2026-08-26 · **Jurisdiction**: United States (customers may be US persons)
- **Scope**: pre-build classification of C1 (indicator), C2 (signals), C3 (automated bot). **NOT a legal opinion; NOT a substitute for qualified US counsel.** Items marked ⚠️HUMAN require a US securities/derivatives lawyer before Gate B (beta).
- **Method**: web research, OPC source hierarchy (Tier 1 regulator → Tier 2 platform → Tier 3 law firm → Tier 4 community). Citation format: `[Tier — Source — Date — Conf — Interpretation]`. **Landscape is fast-moving: re-verify at Gate B/C (Legal memory → RE-REVIEW REQUIRED).**
- **Gate verdicts (OPC hard model)**: C1 = PASS (conditional) · C2 = FLAG · C3 = FLAG (BLOCK unless restructured/registered path confirmed).

---

## 1. Jurisdiction snapshot (US)

**Regulators in play**: SEC (securities/advisers), CFTC + NFA (commodities/CTAs/CPOs), FinCEN + state MT/DFS (money transmission), FTC (marketing), states (IA/MT licensing, UDAP).

**Crypto stance 2025→2026 — enforcement-first era over, framework era beginning:**
- SEC Crypto Task Force created Jan 2025; SEC dismissed/abated major crypto cases (Coinbase, Binance, Consensys, Uniswap, OpenSea, etc.) — Coinbase dismissed 2025-02-27 with no penalty. `[T1 SEC, Peirce statement, 2025-02-27, US, High, SEC retreats from "regulation by enforcement"; no finding that secondary-market crypto trades are securities]`
- Corp Fin staff statement: meme coins generally not securities. `[T1 SEC staff, 2025-02, US, High, functional application of Howey to meme coins]`
- **BTC & ETH = commodities** (not securities) — settled since McDonnell (2018); ETH treated as commodity by CFTC. `[T1 CFTC PR 7820-18, 2018-03-06, US, High, CFTC fraud jurisdiction over spot virtual currency; virtual currency = commodity]`
- **2026: inter-agency framework era.** SEC–CFTC joint digital-asset classification release + coordination MOU (2026-03); SEC interpretive guidance on crypto-asset classification (2026-04) clarifying application of securities laws; SEC proposed **"Regulation Crypto Assets"** (2026-08) — first standalone crypto-securities rulebook (proposal, **not final**). `[T3 Willkie/Orrick/NRF/S&C, 2026-03→08, US, Medium, formal classification framework emerging; reduces but does not eliminate token-by-token uncertainty — specific-token status still fact-based]`
- **GENIUS Act** (payment-stablecoin framework) signed 2025-07-18; phased effective dates (2026–2027). `[T3/legislation, 2025-07, US, High, stablecoin-specific; not directly applicable to OPC products]`
- **CLARITY Act / Digital Asset Market Clarity Act of 2025** (H.R. 3633): passed House, **stalled in Senate** as of research date. `[T1 congress.gov 119/hr3633 RS, 2026, US, Medium, would codify SEC/CFTC split (decentralized = CFTC/commodity); not law yet — monitor]`
- **CFTC**: Chair Quintenz (2025– ); CFTC moved in 2025 toward allowing spot digital-asset trading on regulated DCMs; has stated it will issue crypto rules if CLARITY stalls. `[T4 crypto.news + T3 American Banker, 2025–2026, US, Medium, direction of travel only]`

**Key settled-law anchors used below**:
- *Lowe v. SEC*, 472 U.S. 181 (1985) — "publisher's exclusion": bona fide publications of general & regular circulation are not investment advisers. `[T1 SCOTUS, 1985, US, High, impersonal mass-distributed editorial content ≠ advice; fails if personalized or holding out as adviser]`
- Advisers Act §202(a)(11)(D); CEA §1a(12) CTA definition (+ §4m(1) registration) with de minimis exemption (CFTC Reg 4.14(a)(4): **<15 clients in 12 months AND not holding out as CTA**). `[T1 NFA "CTA registration"/"CTA exemptions", current, US, High]`
- SEC 2017 robo-adviser guidance: software/algorithms that provide or generate investment advice ARE investment advisers when advice is provided to clients. `[T1 SEC PR 2017-52, 2017-02-23, US, High, a bot that "advises" can be an adviser; tool-without-advice is not]`
- FinCEN CVC guidance (FIN-2019-G001): money transmitter = accepts & transmits CVC; **no custody/control of customer funds → not a money transmitter**. `[T1 FinCEN + T3 Debevoise, 2019-05, US, High, trading-only API keys without withdrawal/transfer authority do not trigger MSB status]`
- FTC Rule on fake/misleading reviews & undisclosed endorsements effective 2024-10-21; FTC Act §5 bans deceptive claims incl. earnings/performance claims without substantiation. `[T1 FTC + T3 GT alert, 2024-10, US, High]`
- SEC Marketing Rule 206(4)-1 (effective 2022; staff guidance 2024–2025 eases performance ads) — applies **only to registered RIAs**. `[T3 Seward&Kissel/AltsWire, 2022/2025, US, High]`
- NFA Compliance Rule 2-29: promotional material standards for CTAs/CPOs (performance claims, testimonials, risk disclosures). `[T1 NFA Rules §9, current, US, High, applies only if registered/exempt CTA]`

---

## 2. Per-candidate verdicts

### C1 — Trend-Pyramid Indicator (TradingView Pine, tool/education)
**Verdict: LOW risk → OPC gate PASS (conditional on marketing controls).**
A published, non-interactive indicator is a tool/educational artifact, not personalized advice; no fiduciary relationship, no execution, no custody. Publisher's exclusion and the general software-tool line support no RIA/CTA/MSB registration. Remaining risk is marketing, not product structure.
- Touchpoints: publisher's exclusion / tool doctrine `[T1 Lowe 1985; T1 SEC 2017-52 High]`; FTC §5 + fake-reviews rule (no win-rate-only, no "guaranteed", disclose backtest limits) `[T1 FTC 2024 High]`; TradingView vendor terms `[T2 TradingView Vendor Requirements, current, High, vendors must comply with law; marketplace is the sanctioned sale channel]`.
- ⚠️HUMAN: none mandatory; recommend one marketing-claims review (Gate 10).

### C2 — Signal/Alert subscription (BUY/WAIT/REJECT + stop/target; Telegram/webhook; customer self-executes)
**Verdict: MEDIUM risk → OPC gate FLAG (human US counsel required before US launch).**
This is squarely the publisher's-exclusion grey zone. One-to-many, non-interactive, general-circulation signals **arguably** qualify for the exclusion (Lowe); but (a) the CFTC has treated crypto signal sellers as **CTAs** when they charge fees, hold out, and advise as a business (`CFTC v. McDonnell`, E.D.N.Y. 2018) `[T1 CFTC PR 7774-18/7820-18, 2018, US, High]`; (b) stop/target levels + conditional REJECT logic + portfolio framing read as "advice as to advisability of trading in commodity interests" under CEA §1a(12) — closer to advice than a raw indicator `[T3 Kelman Law 2025, US, Medium, crypto KOLs/signal providers at CTA risk]`; (c) any per-customer tailoring or individual Q&A → personalized advice → RIA/state-IA exposure `[T1 Lowe; T1 SEC 2017-52 High]`. No custody → MSB/MT out of scope (settled). FTC marketing rules fully apply.
- Touchpoints: CEA §1a(12)/§4m(1) + NFA de minimis 4.14(a)(4) (<15 clients, no holding out) `[T1 NFA High]`; McDonnell `[T1 High]`; Lowe/§202(a)(11)(D) `[T1 High]`; state IA statutes (state-by-state, e.g., TX/NY/CA) `[T3 terms.law IA guide, Medium]`; FTC §5 `[T1 High]`.
- ⚠️HUMAN: yes — determine CTA registration vs publisher-exclusion position; state-IA sweep; subscription-T&C review.

### C3 — Automated Trading Bot (customer API keys, no withdrawal, auto-executes, deterministic risk + kill switch)
**Verdict: HIGH risk → OPC gate FLAG (becomes BLOCK if launched in the US without registration/structure resolution).**
Highest exposure on every axis:
1. **CTA (primary)**: if OPC's strategy decides trades and the bot executes them, OPC "advises as to the advisability of trading" and the system looks **discretionary** → CTA registration + NFA membership required unless de minimis (≤15 clients/12 mo, no holding out) — de minimis is a ramp, not a business model. Grey line: "customer configures parameters / OPC provides tool" (non-discretionary, like Cryptohopper/3Commas) vs "our system trades for you" (discretionary). `[T1 NFA High; T1 McDonnell High; T4 3Commas/Cryptohopper market practice, Low-Med, unregistered software exists but is not legal precedent]`
2. **RIA (secondary)**: if any portfolio token is a security (token-by-token; SEC 2026-04 interpretive guidance + 2026-03 joint release narrow but don't eliminate uncertainty) and the bot provides/generates advice → SEC/state IA registration (robo-adviser analogy). `[T1 SEC 2017-52 High; T3 Orrick/Willkie 2026 Medium]`
3. **MSB/MT: OUT (settled)** — no withdrawal/transfer permission, no custody, no control over funds → not FinCEN money transmitter per FIN-2019-G001; same logic for state MT/BitLicense (NY). **Constitution #7 architecture is the compliance keystone — never relax it.** `[T1 FinCEN 2019 High]`
4. **CPO: OUT** — no pooling of customer funds (each customer trades own account). `[T1 settled, High]`
5. **Consumer protection/liability**: bot outages, exchange API failures, slippage, breach of stored API keys (2022 3Commas breach precedent) → T&C disclaimers, kill switch (Constitution #10), fail-closed (Constitution #11), data security (Reg S-P-ish hygiene; CCPA if CA customers). `[T4 3Commas 2022, Low-Med; T1 FTC §5 High]`
6. **Marketing**: any advertised historical performance → NFA 2-29 (if CTA) or SEC 206(4)-1 (if RIA) constraints + FTC substantiation; no win-rate-only (Constitution #8). `[T1 NFA 2-29; T1 FTC High]`
- ⚠️HUMAN: **mandatory** — CTA registration analysis (discretionary vs tool), token-securities sweep for the symbol list, state-IA sweep, T&C + disclosure drafting, Binance.US state-availability check per customer.

---

## 3. Red lines / hard blockers (US)

1. **Any withdrawal/transfer/asset-movement permission on customer accounts** → destroys the no-MSB/MT position AND violates Constitution #7 → **BLOCK**. (Trading-only, IP-whitelisted, per-customer keys only.)
2. **Discretionary automated execution marketed as "we trade for you" without CTA registration** (or within de minimis only as a limited beta) → CFTC/NFA exposure → **BLOCK** until registration/exemption confirmed.
3. **Personalized investment advice** (per-customer recommendations, individual Q&A, "what should I do" handling) without RIA registration → **BLOCK**.
4. **Profit guarantees / win-rate-only marketing / fabricated or cherry-picked backtests / fake testimonials** → FTC §5 + Rule (2024) + CFTC anti-fraud §6(c)(1); Constitution #3/#8 → **BLOCK** (marketing claims are a hard gate at OPC too).
5. **Pooling customer funds** (even de facto, e.g., shared wallets, PnL-sharing pools) → CPO registration territory → **BLOCK**.
6. **Trading tokens the SEC classifies as securities** via the bot without IA registration analysis → SEC/state exposure → **BLOCK** pending counsel.
7. **LLMs seeing API keys / customer credentials** → Constitution #7; also breach/liability exposure → **BLOCK**.

---

## 4. Recommended mitigations

**Product structure (all candidates):**
- C1/C2: pure one-to-many, non-interactive, no per-customer customization; no individual responses (all Q&A → canned educational FAQ, never personalized). Keep "publication of general and regular circulation" posture (Lowe factors) if C2 runs unregistered in the US.
- C2: hard cap ≤15 US clients/12 months while relying on de minimis (NFA 4.14(a)(4)) — **or** geofence the US (offer C2 to non-US customers; hold US launch until counsel opines). Note: holding out as a "signal service" publicly may itself undercut the de minimis "not holding out" prong — counsel input needed.
- C3: maximize the **non-discretionary tool** framing: customer selects symbols/parameters, bot executes their choices; OPC provides engine + risk guardrails (kill switch, fail-closed per Constitution #10/#11); no performance fees; no pooled anything. Treat de minimis as beta-only ramp; plan CTA registration before scale.
- Symbol universe: prefer BTC/ETH/major commodity-classified assets; run a token-securities sweep per the 2026-03 joint classification release + 2026-04 SEC guidance before adding anything else.

**Marketing (Gate 10 review by Legal):** standard disclaimers ("educational/tool only, not investment advice, no guarantee of profit, past performance ≠ future results, backtest = simulated, fee/slippage assumptions disclosed"); no win-rate-only headlines; disclose max DD & methodology per product-page transparency rules; testimonials must be truthful + disclosed (FTC Rule); if/when registered, comply with NFA 2-29 / SEC 206(4)-1.

**Platforms:** distribute C1 via TradingView marketplace per Vendor Requirements `[T2, High]`; C2/C3 via Telegram/webhook only as distribution — Telegram ToS contains no financial-advice carve-out, but anti-scam/impersonation rules apply `[T2/T4, Low-Med]`; Binance.US is operational with fiat restored (2025) but availability is state-dependent — per-customer eligibility check `[T2 Binance.US support + T3 The Block 2025-2026, Medium]`.

**T&C / legal docs:** arbitration + choice of law; no-fiduciary acknowledgment; risk warnings; disclosure OPC is **not** registered as IA/CTA (or state registration if applicable); API-key handling & security obligations; kill-switch user instruction; limitation of liability for exchange/API failures.

**Privacy/security:** data minimization; encrypted key storage (never exposed to LLMs — Constitution #7); CCPA handling if CA customers; incident-response plan (key breach playbook).

**⚠️HUMAN (needs a qualified US securities/derivatives lawyer):** (1) C2 CTA-vs-publisher-exclusion opinion; (2) C3 discretionary-vs-tool + CTA/RIA registration roadmap; (3) state-IA/MT sweep for target states; (4) token-securities classification per current SEC guidance; (5) T&C + marketing-copy sign-off.

---

## 5. Confidence & open items

| Candidate | Verdict | Confidence | Open items (re-verify at Gate B/C) |
|---|---|---|---|
| **C1** | LOW / PASS | **High** (no registration; marketing is the control point) | TradingView marketplace policy updates; FTC rule enforcement practice. |
| **C2** | MEDIUM / FLAG | **Medium** — grey area by nature (publisher exclusion vs CTA) | Whether CFTC/NFA treats a Telegram/webhook feed as "general & regular circulation"; state IA statutes; de minimis holding-out prong. |
| **C3** | HIGH / FLAG→BLOCK w/o counsel | **High** that it is the highest-risk candidate; **Medium** on the exact registration trigger (discretionary vs tool) | CTA registration necessity by final structure; RIA exposure per symbol list; state MT nuances; Binance.US per-state availability; FinCEN 2023 NPRM status (Low confidence, unverified); CLARITY Act & "Regulation Crypto Assets" final status (Medium, pending). |

**Settled vs grey (summary):** *Settled* — BTC/ETH = commodities; publisher's exclusion doctrine (Lowe); robo-adviser = adviser when it advises; no custody → no MSB/MT; de minimis CTA exemption; FTC marketing baseline; no-fund-pooling → no CPO. *Grey* — signal-feed/bot characterization under CEA §1a(12) (CTA) and Advisers Act (RIA); token-by-token securities status; state-level IA/MT licensing; 2026-04 SEC guidance & 2026-03 SEC–CFTC joint release application to OPC's specific product framing.

**Bottom line for Founder:** C1 is safe to build/sell in the US with marketing controls. C2 can ship to non-US customers now and enter the US only after a US counsel opinion (FLAG). C3 must not launch in the US without a registration/structuring decision by counsel (FLAG; BLOCK if structured as discretionary managed execution or if the architecture ever gains withdrawal permission). Gate B (beta) for C2/C3 in the US is **not approvable** on this triage alone.

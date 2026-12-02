# Larklink Product Record

Larklink is the product and service brand of One Person Company. It helps clients integrate, validate, and use Chainlink data as an independent service provider. The tagline is **Independent Chainlink Integration & Support**.

## Services

DF is the first offer once the Founder opens orders. VAL is a proposed add-on. RES and CRE are in rehearsal.

| Service | Initial scope |
| --- | --- |
| Data Feed acceptance | Run four scenarios with the client's engineer in one staging flow using an Ethereum feed. Deliver a policy endpoint, observed behavior, evidence, and follow-up. |
| Valuation report | Use a fresh ETH/USD price to value a client-supplied balance. |
| RWA reserve feed monitoring | Read an existing PoR feed on demand and report update time and threshold result. |
| CRE workflow simulation | Prepare inputs and scenarios, have the engineer run the CLI, and attach results to the delivery record. |

## Prototype and source

- The [private Larklink Site](https://opc-reserve-studio.oaknutmeg8.chatgpt.site) demonstrates the catalog, CRE intake, and on-demand workflow. Demo history is browser-local.
- **Larklink - Local.zip** is the historical Windows Node package delivered in chat. It was verified reading ETH/USD and WBTC PoR on Ethereum. The earlier private Site check returned an RPC error.
- The coffee reserve demo uses sample data to show how to record discrepancies and missing evidence.
- The [Windows baseline source](baseline/larklink-local.mjs) is a byte-for-byte copy from the delivered ZIP. Source SHA-256 is `b75269ed03154fed229fbd83203b63bc0b33aa26a8012664f9cfeae76dc0550d`. ZIP SHA-256 is `85014eecde57125cd3675415d550b23c7d17ac2444abc31a53d7dd6c380c5370`. Run `Get-FileHash .\baseline\larklink-local.mjs -Algorithm SHA256` from this folder. It reads `latest` and stores browser-local demo history.
- The proposed DF release source is this Larklink repository. The Site checkout is for demonstration. Deployment step 1 assigns the Founder source approval and the engineer commit, package hash, runtime, and environment recording. The demo lacks replay evidence for a client order. [Artifact lineage](../../governance/ARTIFACT_LINEAGE.md)

## Implementation references

- [CORE-01, CORE-02, and DF-01](../../Functions/Larklink%20Feed%20Policy%20Check/CORE-01_CORE-02_DF-01_SPEC.md) defines intake, lifecycle, and ETH/USD acceptance criteria.
- [Functional decomposition](../../Functions/Larklink%20Feed%20Policy%20Check/FUNCTIONAL_DECOMPOSITION.md) defines work, outputs, and open decisions.
- [Feed Policy Check build plan](../../Functions/Larklink%20Feed%20Policy%20Check/BUILD_PLAN_FEED_POLICY_CHECK.md) covers effort, scope, and criteria under QĐ-11.
- [INT-01, PLT-04, and PLT-02](../../Functions/Larklink%20Feed%20Policy%20Check/INT-01_PLT-04_SPEC.md) records the specification submitted before M0.
- [Pilot kickoff](../../Functions/Larklink%20Feed%20Policy%20Check/PILOT_KICKOFF.md) covers analysis preparation.
- [Deployment and budget](../DEPLOYMENT_PLAN.md) defines sequencing. [Growth direction](../GROWTH_DIRECTION.md) covers revenue and the commercial roadmap.
- [Security boundary](../../governance/SECURITY_BOUNDARY.md) and [artifact lineage](../../governance/ARTIFACT_LINEAGE.md) apply to client data.

# Larklink Integrations

| Integration | Pilot scope | Dependencies |
| --- | --- | --- |
| Client system | INT-01 staging requests use request and policy IDs and return a structured result and run ID. Repeated requests do not create another charge. | Client API key, approved policy, and [security boundary](../governance/SECURITY_BOUNDARY.md) |
| Payment system | INT-03 manual fee reconciliation from request through receipt. Collect VND bank transfers pending Finance review. | QĐ-06, QĐ-08, R-02, and R-09 |
| Chainlink Data Feeds | Read Ethereum feeds on demand for acceptance and valuation. | Chain, feed address, unit, freshness policy, and verified RPC environment |
| Chainlink SmartData | Read an existing reserve feed for RWA reporting. | Reserve coverage, unit, update time, and agreed threshold |
| Chainlink CRE | Prepare and run CLI simulation for one workflow. | Authorized API, sample data, trigger, and expected output |

[Data Feeds on EVM](https://docs.chain.link/data-feeds/using-data-feeds) · [SmartData](https://docs.chain.link/data-feeds/smartdata) · [CRE simulation](https://docs.chain.link/cre/getting-started/part-1-project-setup) · [CRE deploy access](https://docs.chain.link/cre/guides/operations/deploy-access)

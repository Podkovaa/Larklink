# S02_FUNDING_ARB_IMPLEMENTATION_SPEC.md

## Spot–Perpetual Funding Arbitrage
### OPC Systematic Investment Management System

**Version:** 1.0  
**Status:** IMPLEMENTATION SPEC  
**Strategy ID:** `S02`  
**Market:** Binance Spot + Binance USDⓈ-M Perpetual Futures  
**Primary Pair:** `BTCUSDT`  
**Secondary Research Universe:** BTCUSDT, ETHUSDT, SOLUSDT, BNBUSDT and other sufficiently liquid symbols  
**Execution Mode:** Paper → Small Capital → Production  
**Leverage Policy:** No leverage optimization; conservative collateralization  
**Martingale:** OFF  
**Strategy averaging:** OFF

---

# 1. Purpose

Implement a delta-neutral funding-arbitrage strategy that attempts to capture positive perpetual-futures funding while minimizing directional exposure to the underlying asset.

Canonical position:

```text
LONG Spot
+
SHORT Perpetual
```

Example:

```text
LONG  $40,000 BTC spot
SHORT $40,000 BTCUSDT perpetual
```

Target:

```text
Net BTC Delta ≈ 0
```

Return source:

```text
Funding received
-
Trading costs
-
Slippage
-
Hedge error
-
Operational costs
```

The strategy must NOT be treated as risk-free arbitrage.

The system must explicitly model:

```text
Funding risk
Basis risk
Execution risk
Liquidity risk
Margin risk
Exchange risk
Operational risk
Stablecoin risk
```

---

# 2. Non-Goals

This implementation does NOT include:

```text
- Cross-exchange arbitrage
- Fixed-futures basis arbitrage
- Statistical arbitrage
- Directional BTC speculation
- Leveraged yield maximization
- Martingale
- Grid trading
- Averaging down
- Automatic capital borrowing
```

Those belong to other OPC strategies.

---

# 3. Core Strategy Definition

## 3.1 Position

For symbol `S`:

```text
Spot Position:
    +Q units

Perpetual Position:
    -Q units
```

Ideal hedge:

```text
spot_notional ≈ perp_notional
```

More precisely:

```text
spot_delta + perp_delta ≈ 0
```

---

# 4. Return Model

## 4.1 Gross P&L

For holding period `t0 → t1`:

```text
SpotPnL =
Qspot × (SpotPrice_t1 - SpotPrice_t0)
```

For the short perpetual:

```text
PerpPnL =
Qperp × (PerpEntryPrice - PerpExitPrice)
```

Funding:

```text
FundingPnL =
Σ FundingPayment_i
```

Gross strategy P&L:

```text
GrossPnL =
SpotPnL
+
PerpPnL
+
FundingPnL
```

---

# 5. Net P&L

The authoritative P&L formula is:

```text
NetPnL =
SpotPnL
+
PerpPnL
+
FundingPnL
-
SpotFees
-
PerpFees
-
SpotSlippage
-
PerpSlippage
-
ExecutionCost
-
OtherCosts
```

Where:

```text
OtherCosts =
transfer_cost
+
rebalance_cost
+
financing_cost
+
operational_cost
```

For the initial Binance-only implementation:

```text
transfer_cost = 0
```

unless the backtest explicitly models deposits/withdrawals.

---

# 6. Expected Carry

Before entering a trade:

```text
ExpectedFunding =
Σ expected_future_funding_payments
```

Then:

```text
ExpectedNetCarry =
ExpectedFunding
-
EstimatedEntryCost
-
EstimatedExitCost
-
ExpectedSlippage
-
ExpectedHedgeCost
-
SafetyBuffer
```

Entry is allowed only when:

```text
ExpectedNetCarry > MinimumExpectedNetCarry
```

Initial research parameter:

```yaml
minimum_expected_net_carry_7d: 0.001
```

Meaning:

```text
≥ 0.10% expected net carry over 7 days
```

This is a research threshold.

It must be tested across:

```text
0.05%
0.10%
0.20%
0.30%
0.50%
```

and must NOT be optimized using the OOS dataset.

---

# 7. Funding Model

## 7.1 Funding payment

For a short perpetual:

```text
FundingPnL =
PositionNotional
×
FundingRate
```

Sign handling:

```text
funding_rate > 0
→ longs pay shorts
→ SHORT receives funding

funding_rate < 0
→ shorts pay longs
→ SHORT pays funding
```

Therefore:

```text
ShortPerpFundingPnL =
-PositionNotional × FundingRate
```

Using Binance's sign convention.

---

# 8. Dynamic Funding Interval

DO NOT assume:

```text
funding = every 8 hours
```

The implementation must store the actual funding interval applicable to the symbol and period.

The expected funding engine must therefore operate on individual funding events:

```text
FundingEvent:
    timestamp
    symbol
    funding_rate
    interval
```

Expected funding:

```text
Σ (
    perp_notional
    ×
    expected_funding_rate
)
```

Do not annualize funding by blindly multiplying the current rate by a fixed constant.

---

# 9. Hedge Ratio

Initial target:

```yaml
target_hedge_ratio: 1.0
```

Definition:

```text
hedge_ratio =
perp_delta / spot_delta
```

Target:

```text
spot_delta + perp_delta = 0
```

Example:

```text
BTC price = $100,000

Spot:
0.40 BTC
Notional = $40,000

Perp:
-0.40 BTC
Notional = -$40,000
```

Residual:

```text
Delta = 0 BTC
```

---

# 10. Hedge Tolerance

Do not continuously rebalance.

Use a deadband.

Initial:

```yaml
hedge:
  target_ratio: 1.0
  soft_tolerance: 0.25%
  hard_tolerance: 0.50%
  emergency_tolerance: 1.00%
```

Interpretation:

```text
error < 0.25%
    → no action

0.25%–0.50%
    → monitor / rebalance depending on cost

> 0.50%
    → hedge required

> 1.00%
    → emergency hedge
```

The thresholds must be measured against:

```text
NAV
```

and also:

```text
gross matched notional
```

---

# 11. Capital Model

Assume:

```text
NAV = C
Reserve = R
DeployableCapital = C × (1 - R)
```

Initial:

```yaml
capital:
  reserve_ratio: 0.20
```

For conservative 1x matched position:

```text
SpotCapital ≈ N

FuturesCollateral ≈ N

TotalCapital ≈ 2N
```

Therefore:

```text
N <= DeployableCapital / 2
```

Example:

```text
NAV = $100,000

Reserve = $20,000

Deployable = $80,000

Maximum matched notional ≈ $40,000
```

This is intentionally conservative.

---

# 12. Capital Allocation Constraint

Initial:

```yaml
strategy:
  max_nav_allocation: 0.20
```

Meaning:

```text
S02 maximum capital allocation = 20% NAV
```

Separate:

```text
capital allocation
```

from:

```text
gross notional
```

because they are not the same thing.

---

# 13. Futures Margin Policy

Initial production policy:

```yaml
futures:
  margin_mode: ISOLATED
  leverage: 1
  auto_add_margin: false
```

Important:

The implementation must query actual Binance account configuration and symbol configuration instead of assuming these values are active.

Binance exposes current symbol configuration including margin type, leverage and maximum notional, and exposes leverage brackets containing initial leverage, notional floors/caps and maintenance-margin ratios.

---

# 14. Minimum Collateral Buffer

Define:

```text
RequiredMargin
```

and:

```text
FreeCollateral
```

Constraint:

```yaml
risk:
  min_free_collateral_ratio: 0.50
```

Meaning:

```text
FreeCollateral
----------------
RequiredMargin

>= 50%
```

If:

```text
FreeCollateral / RequiredMargin < 50%
```

then:

```text
NEW ENTRY = BLOCKED
```

---

# 15. Account Safety

The strategy must monitor:

```text
totalWalletBalance
totalInitialMargin
totalMaintMargin
totalUnrealizedProfit
availableBalance
```

Binance's current futures account API exposes these account/margin fields.

Hard safety condition:

```text
if available_balance < minimum_required_balance:
    block_new_entries
```

---

# 16. Entry Signal

Entry requires ALL conditions:

```text
1. Symbol eligible
2. Spot liquidity sufficient
3. Perp liquidity sufficient
4. Funding positive
5. Expected funding positive
6. Expected net carry above threshold
7. Hedge ratio executable
8. Capital available
9. Futures collateral sufficient
10. Risk engine approves
11. Venue health = HEALTHY
12. No kill-switch
```

---

# 17. Symbol Eligibility

Each symbol must satisfy:

```yaml
symbol_filters:
  min_spot_volume_usdt_24h: configurable
  min_perp_volume_usdt_24h: configurable
  max_spread_bps: configurable
  min_orderbook_depth_usdt: configurable
  max_expected_slippage_bps: configurable
```

Do not hard-code a single liquidity threshold globally.

The universe should be configurable.

---

# 18. Entry Score

Create:

```text
FundingOpportunityScore
```

Suggested inputs:

```text
current_funding
rolling_funding_mean
rolling_funding_std
funding_persistence
predicted_funding
spread
depth
slippage
volatility
open_interest
```

Initial implementation does NOT require ML.

Use deterministic scoring.

Example:

```text
score =
    funding_component
  + persistence_component
  - slippage_component
  - liquidity_penalty
  - volatility_penalty
```

---

# 19. Funding Persistence

A single funding observation is insufficient.

Calculate:

```text
funding_mean_24h
funding_mean_3d
funding_mean_7d
funding_mean_30d
```

And:

```text
positive_funding_ratio_7d
```

Example:

```text
positive_funding_ratio_7d =

number of positive funding events
----------------------------------
total funding events
```

Initial filter:

```yaml
entry:
  min_positive_funding_ratio_7d: 0.60
```

This is a research parameter.

---

# 20. Funding Forecast

Initial version:

```text
ForecastFunding =
weighted_average(
    recent_funding,
    24h_mean,
    3d_mean,
    7d_mean
)
```

Suggested initial weights:

```text
recent: 40%
24h:    30%
3d:     20%
7d:     10%
```

Agent must make weights configurable.

Do NOT use ML in V1.

---

# 21. Funding Reversal Protection

Expected funding must be discounted.

Define:

```text
FundingConfidence
```

Initial:

```text
confidence =
f(
    persistence,
    volatility,
    historical_stability,
    recent_change
)
```

Then:

```text
AdjustedExpectedFunding =
RawExpectedFunding × FundingConfidence
```

Example:

```text
Raw expected = 0.20%

Confidence = 0.70

Adjusted expected = 0.14%
```

---

# 22. Entry Cost Model

Expected entry cost:

```text
EntryCost =
SpotFee
+
PerpFee
+
SpotSlippage
+
PerpSlippage
```

For two-sided exit:

```text
RoundTripCost =
EntryCost + ExpectedExitCost
```

Minimum entry requirement:

```text
AdjustedExpectedFunding
>
RoundTripCost
+
SafetyBuffer
```

---

# 23. Fee Model

Fee rates must be configuration/data, not hard-coded.

Use Binance account-specific commission where available.

Binance's current API exposes maker and taker commission rates through `/fapi/v1/commissionRate`.

Data model:

```text
FeeSchedule:
    exchange
    market
    symbol
    maker_rate
    taker_rate
    effective_from
    effective_to
```

---

# 24. Slippage Model

V1 must support two models.

## Model A — Spread Model

```text
buy_price = ask
sell_price = bid
```

## Model B — Orderbook Impact

Given:

```text
target_notional
```

walk order book levels until filled.

Calculate:

```text
VWAP
```

Then:

```text
slippage_bps =
abs(VWAP - mid) / mid × 10,000
```

Production backtest should use Model B.

---

# 25. Execution State Machine

Pair execution is NOT atomic.

State:

```text
INIT
  ↓
PRECHECK
  ↓
SUBMIT_SPOT
  ↓
SPOT_PARTIAL / SPOT_FILLED
  ↓
SUBMIT_PERP
  ↓
PERP_PARTIAL / PERP_FILLED
  ↓
HEDGED
```

Failure branches:

```text
SPOT_FILLED + PERP_FAILED
```

or:

```text
PERP_FILLED + SPOT_FAILED
```

must trigger emergency hedge handling.

---

# 26. Leg Failure Policy

If spot fills but perp fails:

```text
Immediately submit short perp
```

If perp fills but spot fails:

```text
Immediately buy spot
```

If emergency hedge fails:

```text
Strategy status = DEGRADED
New entries = OFF
Retry policy = deterministic
Escalate = Risk Engine
```

Do NOT wait for the next funding event.

---

# 27. Maximum Hedge Delay

Initial:

```yaml
execution:
  max_hedge_delay_ms: 3000
```

Research must test:

```text
100ms
250ms
500ms
1s
3s
5s
10s
```

Measure:

```text
hedge_delay_loss
```

This becomes part of strategy economics.

---

# 28. Partial Fill Policy

Example:

```text
Target = $40,000
Spot filled = $30,000
```

Then target perp hedge:

```text
Perp = -$30,000
```

not:

```text
Perp = -$40,000
```

until spot fill increases.

Therefore:

```text
TargetPerpNotional =
CurrentSpotFilledNotional × HedgeRatio
```

---

# 29. Position Reconciliation

After each execution event:

```text
1. Read local order state
2. Read exchange order state
3. Read actual position
4. Compare
5. Reconcile
```

Exchange state is authoritative.

Local database is a ledger, not the ultimate source of truth.

---

# 30. Position State

```python
@dataclass
class FundingArbPosition:
    strategy_id: str
    symbol: str

    spot_qty: Decimal
    spot_avg_price: Decimal

    perp_qty: Decimal
    perp_avg_price: Decimal

    target_hedge_ratio: Decimal
    current_hedge_ratio: Decimal
    hedge_error: Decimal

    spot_notional: Decimal
    perp_notional: Decimal

    funding_received: Decimal
    fees_paid: Decimal
    slippage_paid: Decimal

    realized_pnl: Decimal
    unrealized_pnl: Decimal

    opened_at: datetime
    updated_at: datetime
```

---

# 31. Market Data Model

```python
@dataclass
class MarketQuote:
    timestamp: datetime
    exchange: str
    symbol: str

    bid: Decimal
    ask: Decimal
    mid: Decimal

    last_price: Decimal
    mark_price: Optional[Decimal]
    index_price: Optional[Decimal]

    bid_qty: Decimal
    ask_qty: Decimal
```

---

# 32. Funding Event Model

```python
@dataclass
class FundingEvent:
    timestamp: datetime
    exchange: str
    symbol: str

    funding_rate: Decimal
    funding_interval_hours: Decimal

    mark_price: Decimal
    position_notional: Decimal

    funding_pnl: Optional[Decimal]
```

---

# 33. Opportunity Model

```python
@dataclass
class FundingOpportunity:
    symbol: str

    timestamp: datetime

    current_funding: Decimal
    forecast_funding: Decimal
    adjusted_funding: Decimal

    expected_holding_hours: int

    expected_gross_carry: Decimal
    expected_entry_cost: Decimal
    expected_exit_cost: Decimal
    expected_slippage: Decimal

    expected_net_carry: Decimal

    funding_confidence: Decimal

    spot_liquidity_score: Decimal
    perp_liquidity_score: Decimal

    hedge_ratio: Decimal

    max_notional: Decimal

    score: Decimal
```

---

# 34. Strategy Decision

```python
@dataclass
class StrategyDecision:
    strategy_id: str
    symbol: str

    action: Literal[
        "ENTER",
        "HOLD",
        "EXIT",
        "REBALANCE",
        "BLOCK"
    ]

    reason_code: str

    target_spot_notional: Decimal
    target_perp_notional: Decimal

    hedge_ratio: Decimal

    expected_net_carry: Decimal
    max_loss: Decimal

    confidence: Decimal

    timestamp: datetime
```

---

# 35. Python Interfaces

## MarketDataProvider

```python
class MarketDataProvider(Protocol):

    async def get_quote(
        self,
        symbol: str
    ) -> MarketQuote:
        ...

    async def get_orderbook(
        self,
        symbol: str,
        market: str
    ) -> OrderBook:
        ...

    async def get_funding_history(
        self,
        symbol: str,
        start: datetime,
        end: datetime
    ) -> list[FundingEvent]:
        ...
```

---

# 36. FundingModel

```python
class FundingModel(Protocol):

    def forecast(
        self,
        history: list[FundingEvent]
    ) -> FundingForecast:
        ...

    def expected_carry(
        self,
        forecast: FundingForecast,
        notional: Decimal,
        horizon_hours: int
    ) -> Decimal:
        ...
```

---

# 37. CostModel

```python
class ExecutionCostModel(Protocol):

    def estimate_entry_cost(
        self,
        symbol: str,
        spot_notional: Decimal,
        perp_notional: Decimal
    ) -> CostEstimate:
        ...

    def estimate_exit_cost(
        self,
        position: FundingArbPosition
    ) -> CostEstimate:
        ...
```

---

# 38. HedgeEngine

```python
class HedgeEngine(Protocol):

    def target_hedge(
        self,
        spot_position: Decimal,
        hedge_ratio: Decimal
    ) -> Decimal:
        ...

    def hedge_error(
        self,
        spot_delta: Decimal,
        perp_delta: Decimal
    ) -> Decimal:
        ...

    def should_rebalance(
        self,
        hedge_error: Decimal
    ) -> bool:
        ...
```

---

# 39. RiskEngine

```python
class RiskEngine(Protocol):

    def pre_trade_check(
        self,
        decision: StrategyDecision,
        portfolio: PortfolioState
    ) -> RiskDecision:
        ...

    def check_position(
        self,
        position: FundingArbPosition
    ) -> RiskDecision:
        ...

    def check_margin(
        self,
        account: AccountState
    ) -> RiskDecision:
        ...
```

---

# 40. ExecutionEngine

```python
class ExecutionEngine(Protocol):

    async def execute_pair(
        self,
        request: PairOrderRequest
    ) -> PairExecutionResult:
        ...

    async def hedge(
        self,
        request: HedgeRequest
    ) -> HedgeExecutionResult:
        ...

    async def close_pair(
        self,
        position: FundingArbPosition
    ) -> PairExecutionResult:
        ...
```

---

# 41. Binance Adapter

```python
class BinanceSpotAdapter:
    ...

class BinanceFuturesAdapter:
    ...
```

Both implement a common:

```python
ExchangeAdapter
```

interface.

The strategy must never directly call Binance REST endpoints.

Architecture:

```text
S02 Strategy
    ↓
ExecutionEngine
    ↓
ExchangeAdapter
    ↓
Binance
```

---

# 42. Binance Data Requirements

## Spot

Required:

```text
exchangeInfo
klines
depth
bookTicker
trades
account
commission
```

## Futures

Required:

```text
exchangeInfo
klines
depth
bookTicker
mark price
index price
funding history
funding info
open interest
account
balance
position
symbol config
leverage bracket
commission
```

Binance currently exposes futures account information, balance, symbol configuration, leverage brackets and user commission rates through its USDⓈ-M API.

---

# 43. Real-Time Data

Required streams:

```text
Spot:
<symbol>@bookTicker
<symbol>@depth
<symbol>@kline_<interval>

Futures:
<symbol>@bookTicker
<symbol>@depth
<symbol>@markPrice
<symbol>@kline_<interval>
```

Execution/account state:

```text
Futures User Data Stream
```

The current Binance WebSocket API supports authenticated user-data streams with start/ping/stop lifecycle; keepalive must be implemented.

---

# 44. Data Collection Architecture

```text
                 Binance REST
                     │
          ┌──────────┴──────────┐
          ▼                     ▼
      Historical              Snapshot
        Loader                  API
          │                     │
          └──────────┬──────────┘
                     ▼
              Normalizer
                     │
                     ▼
               Time-Series DB
                     │
        ┌────────────┼────────────┐
        ▼            ▼            ▼
      Spot         Perp        Funding
                     │
                     ▼
              Research Dataset
```

---

# 45. Historical Dataset

Canonical dataset:

```text
s02_market_data.parquet
```

Columns:

```text
timestamp
symbol

spot_bid
spot_ask
spot_mid
spot_bid_qty
spot_ask_qty

perp_bid
perp_ask
perp_mid
perp_bid_qty
perp_ask_qty

mark_price
index_price

funding_rate
funding_interval

spot_volume
perp_volume

open_interest
```

---

# 46. Data Quality Rules

Every row must satisfy:

```text
timestamp != null
symbol != null
spot_mid > 0
perp_mid > 0
bid <= ask
funding_rate is valid
```

Detect:

```text
duplicate timestamps
missing intervals
negative prices
crossed books
stale quotes
abnormal jumps
```

---

# 47. Timestamp Normalization

All timestamps:

```text
UTC
milliseconds
```

Canonical:

```python
datetime64[ns, UTC]
```

No local timezone in the research dataset.

---

# 48. Funding Event Alignment

Do not forward-fill funding rate indefinitely.

At each funding event:

```text
funding_rate becomes effective
```

Backtest must apply the correct rate to the correct funding timestamp.

No future funding rate may be visible before its historical availability time.

---

# 49. Backtest Engine

Interface:

```python
class FundingArbBacktester:

    def run(
        self,
        dataset: FundingArbDataset,
        config: FundingArbConfig
    ) -> BacktestResult:
        ...
```

---

# 50. Backtest Timeline

For each timestamp:

```text
1. Load market state
2. Update funding history
3. Update forecast
4. Update open position
5. Calculate current hedge
6. Calculate expected carry
7. Check entry
8. Check exit
9. Execute simulated orders
10. Apply funding events
11. Apply fees
12. Apply slippage
13. Update margin
14. Update P&L
15. Update risk
16. Record state
```

---

# 51. Backtest Pseudocode

```python
for timestamp in timeline:

    market = dataset.market_at(timestamp)

    funding_model.update(
        dataset.funding_until(timestamp)
    )

    position = portfolio.position(symbol)

    if position:
        update_mark_to_market(
            position,
            market
        )

        apply_funding_if_due(
            position,
            timestamp
        )

        hedge_error = hedge_engine.hedge_error(
            spot_delta=position.spot_delta(),
            perp_delta=position.perp_delta()
        )

        if risk_engine.requires_emergency_hedge(
            hedge_error
        ):
            simulate_hedge(position, market)

        if exit_engine.should_exit(
            position,
            market,
            funding_model
        ):
            simulate_pair_close(
                position,
                market
            )

    opportunity = opportunity_engine.evaluate(
        market=market,
        funding_model=funding_model,
        capital=portfolio.available_capital()
    )

    if opportunity.is_valid():

        decision = strategy.decide(
            opportunity,
            portfolio
        )

        risk = risk_engine.pre_trade_check(
            decision,
            portfolio
        )

        if risk.approved:

            simulate_pair_entry(
                decision,
                market
            )

    portfolio.mark_to_market(market)

    recorder.record(
        timestamp,
        portfolio,
        risk,
        market
    )
```

---

# 52. Entry Simulation

Entry consists of two legs.

Example:

```text
Target = $40,000

Spot:
BUY $40,000

Perp:
SELL $40,000
```

Simulation must calculate:

```text
spot_fill_price
perp_fill_price
spot_fee
perp_fee
spot_slippage
perp_slippage
hedge_error
```

---

# 53. Conservative Fill Assumption

For market order simulation:

```text
BUY → ask-side execution

SELL → bid-side execution
```

For larger orders:

```text
walk orderbook
```

Never use:

```text
mid price
```

as a default market-order fill.

---

# 54. Funding Application

At each funding event:

```python
funding_pnl = (
    -position.perp_notional
    * funding_event.funding_rate
)
```

For:

```text
short perp
```

positive funding produces:

```text
positive P&L
```

The implementation must have unit tests validating sign convention.

---

# 55. Mark-to-Market

Spot:

```text
spot_unrealized =
spot_qty × (mark - avg_entry)
```

Perp:

```text
perp_unrealized =
perp_qty × (mark - avg_entry)
```

where signed quantity is used.

Total:

```text
unrealized =
spot_unrealized
+
perp_unrealized
```

---

# 56. Realized P&L

At close:

```text
realized_pnl =
spot_realized
+
perp_realized
+
funding_pnl
-
fees
-
slippage
```

---

# 57. Holding Period

Each position records:

```text
opened_at
closed_at
holding_hours
funding_events_received
funding_events_paid
```

Metrics:

```text
average_holding_hours
median_holding_hours
p95_holding_hours
```

---

# 58. Exit Rules

Primary exit:

```text
ExpectedNetCarry < ExitThreshold
```

Initial:

```yaml
exit:
  minimum_remaining_net_carry: 0.00025
```

Additional exit:

```text
hedge failure
margin deterioration
liquidity deterioration
venue health failure
risk limit breach
```

---

# 59. Maximum Holding Period

Initial:

```yaml
max_holding_days: 14
```

This is NOT because 14 days is theoretically optimal.

It exists to prevent capital being trapped indefinitely.

Backtest:

```text
7
14
30
60
```

and compare:

```text
capital turnover
return
Sharpe
capacity
```

---

# 60. Funding Decay Exit

If:

```text
current expected funding
```

falls below:

```text
exit threshold
```

then:

```text
EXIT
```

even if:

```text
historical average funding
```

remains high.

Current expected economics always dominate historical averages.

---

# 61. Emergency Exit

Emergency exit when:

```text
abs(hedge_error) > 1%
```

OR:

```text
maintenance_margin_ratio > configured threshold
```

OR:

```text
venue_health != HEALTHY
```

OR:

```text
data_integrity != HEALTHY
```

OR:

```text
kill_switch = ON
```

---

# 62. Risk Model

S02 must calculate:

```text
gross_exposure
net_exposure
spot_exposure
perp_exposure
delta
hedge_error
margin_usage
liquidity_usage
funding_exposure
basis_exposure
venue_exposure
```

---

# 63. Strategy Risk Limits

Initial:

```yaml
risk:
  max_strategy_nav: 0.20
  max_single_symbol_nav: 0.10

  max_residual_delta_nav: 0.005

  soft_drawdown: 0.02
  hard_drawdown: 0.03

  max_hedge_error_nav: 0.005

  min_free_collateral_ratio: 0.50

  max_expected_slippage_bps: 10
```

These are research defaults.

---

# 64. Drawdown Handling

If:

```text
strategy DD >= 2%
```

then:

```text
RESTRICTED
```

Actions:

```text
new position size × 0.50
```

If:

```text
strategy DD >= 3%
```

then:

```text
PAUSED
```

No new entries.

Existing positions remain governed by exit/risk logic.

---

# 65. Funding Shock Stress Test

Historical funding must be shocked.

Test:

```text
funding × 0
funding × -1
funding = -0.01%
funding = -0.05%
funding = -0.10%
```

For each scenario calculate:

```text
P&L
DD
capital trapped
margin usage
```

---

# 66. Price Shock Stress

Because the position is theoretically delta-neutral, price shocks should have limited impact.

Test:

```text
BTC +5%
BTC -5%

BTC +10%
BTC -10%

BTC +20%
BTC -20%

BTC +30%
BTC -30%
```

Measure:

```text
residual price P&L
```

If a nominally delta-neutral position loses heavily:

```text
hedge implementation is wrong
```

or:

```text
basis/hedge mismatch is material
```

---

# 67. Basis Shock

Test:

```text
perp - spot =

0%
0.5%
1%
2%
5%
```

in both directions.

The strategy must survive temporary basis expansion without forced liquidation.

---

# 68. Liquidity Stress

Apply:

```text
orderbook depth × 0.50
```

and:

```text
orderbook depth × 0.25
```

Then:

```text
slippage × 2
slippage × 5
```

Measure:

```text
entry cost
exit cost
net carry
max loss
```

---

# 69. One-Leg Failure Test

Scenario A:

```text
Spot BUY succeeds
Perp SHORT fails
```

Scenario B:

```text
Perp SHORT succeeds
Spot BUY fails
```

Scenario C:

```text
Both submitted
One partially fills
```

Scenario D:

```text
Exchange API unavailable
```

Acceptance:

```text
No uncontrolled naked position
```

---

# 70. Database Schema

Use PostgreSQL for production metadata/state.

Use Parquet for historical research datasets.

---

## 70.1 `s02_opportunities`

```sql
CREATE TABLE s02_opportunities (
    id BIGSERIAL PRIMARY KEY,

    timestamp TIMESTAMPTZ NOT NULL,
    symbol TEXT NOT NULL,

    current_funding NUMERIC NOT NULL,
    forecast_funding NUMERIC NOT NULL,
    adjusted_funding NUMERIC NOT NULL,

    expected_gross_carry NUMERIC NOT NULL,
    expected_entry_cost NUMERIC NOT NULL,
    expected_exit_cost NUMERIC NOT NULL,
    expected_slippage NUMERIC NOT NULL,
    expected_net_carry NUMERIC NOT NULL,

    funding_confidence NUMERIC NOT NULL,

    hedge_ratio NUMERIC NOT NULL,

    max_notional NUMERIC NOT NULL,

    score NUMERIC NOT NULL
);
```

---

# 71. `s02_positions`

```sql
CREATE TABLE s02_positions (
    id BIGSERIAL PRIMARY KEY,

    strategy_id TEXT NOT NULL,
    symbol TEXT NOT NULL,

    status TEXT NOT NULL,

    spot_qty NUMERIC NOT NULL,
    spot_avg_price NUMERIC NOT NULL,

    perp_qty NUMERIC NOT NULL,
    perp_avg_price NUMERIC NOT NULL,

    target_hedge_ratio NUMERIC NOT NULL,
    current_hedge_ratio NUMERIC NOT NULL,
    hedge_error NUMERIC NOT NULL,

    spot_notional NUMERIC NOT NULL,
    perp_notional NUMERIC NOT NULL,

    funding_pnl NUMERIC NOT NULL DEFAULT 0,
    fees NUMERIC NOT NULL DEFAULT 0,
    slippage NUMERIC NOT NULL DEFAULT 0,

    realized_pnl NUMERIC NOT NULL DEFAULT 0,
    unrealized_pnl NUMERIC NOT NULL DEFAULT 0,

    opened_at TIMESTAMPTZ NOT NULL,
    closed_at TIMESTAMPTZ,

    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

---

# 72. `s02_funding_events`

```sql
CREATE TABLE s02_funding_events (
    id BIGSERIAL PRIMARY KEY,

    exchange TEXT NOT NULL,
    symbol TEXT NOT NULL,

    funding_time TIMESTAMPTZ NOT NULL,

    funding_rate NUMERIC NOT NULL,

    funding_interval_hours NUMERIC NOT NULL,

    mark_price NUMERIC NOT NULL,

    source TEXT NOT NULL,

    UNIQUE(exchange, symbol, funding_time)
);
```

---

# 73. `s02_hedge_events`

```sql
CREATE TABLE s02_hedge_events (
    id BIGSERIAL PRIMARY KEY,

    position_id BIGINT NOT NULL,

    timestamp TIMESTAMPTZ NOT NULL,

    target_delta NUMERIC NOT NULL,
    current_delta NUMERIC NOT NULL,

    hedge_error NUMERIC NOT NULL,

    target_perp_notional NUMERIC NOT NULL,
    actual_perp_notional NUMERIC NOT NULL,

    action TEXT NOT NULL,

    execution_latency_ms INTEGER,

    hedge_pnl NUMERIC DEFAULT 0
);
```

---

# 74. `s02_trade_legs`

```sql
CREATE TABLE s02_trade_legs (
    id BIGSERIAL PRIMARY KEY,

    position_id BIGINT NOT NULL,

    leg_id TEXT NOT NULL,

    market TEXT NOT NULL,

    symbol TEXT NOT NULL,

    side TEXT NOT NULL,

    order_type TEXT NOT NULL,

    target_qty NUMERIC NOT NULL,
    filled_qty NUMERIC NOT NULL,

    avg_fill_price NUMERIC,

    fee NUMERIC DEFAULT 0,
    slippage NUMERIC DEFAULT 0,

    order_status TEXT NOT NULL,

    submitted_at TIMESTAMPTZ,
    filled_at TIMESTAMPTZ
);
```

---

# 75. Backtest Result Schema

```python
@dataclass
class BacktestResult:

    strategy_id: str

    start_date: datetime
    end_date: datetime

    initial_capital: Decimal
    ending_capital: Decimal

    total_return: Decimal
    annualized_return: Decimal

    annualized_volatility: Decimal

    sharpe: Decimal
    sortino: Decimal

    max_drawdown: Decimal
    calmar: Decimal

    profit_factor: Decimal
    expectancy: Decimal

    total_trades: int

    avg_holding_hours: Decimal

    total_funding_pnl: Decimal
    total_fee: Decimal
    total_slippage: Decimal

    gross_pnl: Decimal
    net_pnl: Decimal

    avg_hedge_error: Decimal
    max_hedge_error: Decimal

    stress_results: dict
```

---

# 76. Required Reports

Every backtest run must produce:

```text
reports/
└── S02/
    └── <run_id>/
        ├── config.yaml
        ├── summary.json
        ├── trades.parquet
        ├── equity.parquet
        ├── funding.parquet
        ├── hedge_events.parquet
        ├── stress_results.json
        ├── metrics.json
        └── report.md
```

---

# 77. Backtest Configuration

Example:

```yaml
strategy_id: S02

symbols:
  - BTCUSDT
  - ETHUSDT
  - SOLUSDT

capital:
  initial_nav: 100000
  reserve_ratio: 0.20

strategy:
  max_nav_allocation: 0.20

entry:
  minimum_expected_net_carry_7d: 0.001
  min_positive_funding_ratio_7d: 0.60

hedge:
  target_ratio: 1.0
  soft_tolerance: 0.0025
  hard_tolerance: 0.005
  emergency_tolerance: 0.01

risk:
  soft_drawdown: 0.02
  hard_drawdown: 0.03
  max_residual_delta_nav: 0.005
  min_free_collateral_ratio: 0.50

execution:
  max_hedge_delay_ms: 3000
  slippage_model: orderbook

exit:
  minimum_remaining_net_carry: 0.00025
  max_holding_days: 14
```

---

# 78. Parameter Sweep

The agent MUST run sensitivity tests.

Minimum grid:

```text
Expected Carry Threshold:
0.05%
0.10%
0.20%
0.30%
0.50%

Positive Funding Ratio:
50%
60%
70%
80%

Hedge Tolerance:
0.10%
0.25%
0.50%
1.00%

Max Holding:
7d
14d
30d
```

Output:

```text
parameter_stability_matrix.csv
```

---

# 79. Parameter Stability Rule

A strategy must NOT PASS only because one parameter combination performs exceptionally well.

Example FAIL:

```text
threshold = 0.23%
PF = 2.10

threshold = 0.20%
PF = 1.02

threshold = 0.25%
PF = 0.98
```

This indicates parameter overfitting.

Prefer:

```text
broad plateau
```

rather than:

```text
single peak
```

---

# 80. Walk-Forward

Minimum:

```text
Fold 1:
Train 2022–2023
Validation 2024
OOS 2025

Fold 2:
Train 2023–2024
Validation 2025
OOS 2026
```

If sufficient data exists, use rolling 3-fold.

All forecasting parameters must be estimated using training data only.

---

# 81. No Look-Ahead Rule

Forbidden:

```python
funding_mean = df["funding"].mean()
```

if calculating a historical trade.

Correct:

```python
funding_mean = (
    df.loc[:timestamp]
      .tail(window)
      ["funding"]
      .mean()
)
```

Similarly:

```text
fees
liquidity
volatility
spread
funding forecast
```

must use only information available at timestamp `t`.

---

# 82. Survivorship Rule

Historical symbol universe must be reconstructed.

Do not use:

```text
today's top 20 symbols
```

for historical backtest.

Otherwise:

```text
survivorship bias
```

will inflate results.

---

# 83. Capacity Model

For each symbol:

```text
capacity =
minimum(
    spot_liquidity_capacity,
    perp_liquidity_capacity,
    max_slippage_capacity
)
```

Initial rule:

```text
max_order_notional <= 5% of available visible orderbook depth
```

Research sensitivity:

```text
1%
2%
5%
10%
```

---

# 84. Portfolio Allocation

S02 should not automatically consume all available capacity.

Portfolio engine provides:

```python
CapitalAllocation(
    strategy_id="S02",
    symbol="BTCUSDT",
    max_notional=...,
    risk_budget=...,
)
```

Strategy decides:

```text
"How attractive is this trade?"
```

Portfolio engine decides:

```text
"How much capital may S02 use?"
```

Risk engine decides:

```text
"Is this trade allowed?"
```

Execution engine decides:

```text
"How do we execute it?"
```

---

# 85. Responsibility Boundary

## Strategy

Responsible for:

```text
signal
forecast
expected return
target hedge
entry/exit
```

## Portfolio Engine

Responsible for:

```text
capital allocation
strategy allocation
cross-strategy exposure
```

## Risk Engine

Responsible for:

```text
limits
margin
drawdown
kill switch
```

## Execution Engine

Responsible for:

```text
orders
fills
partial fills
retry
reconciliation
```

## Exchange Adapter

Responsible for:

```text
Binance API
authentication
REST
WebSocket
rate limits
serialization
```

No component may bypass this hierarchy.

---

# 86. Test Suite

The implementation is not complete until all tests pass.

---

## TEST-001 — Hedge Ratio

Input:

```text
Spot = +$40,000
Perp = -$40,000
```

Expected:

```text
hedge_ratio = 1.0
hedge_error = 0
```

---

## TEST-002 — Price Neutrality

Input:

```text
Spot +10%
Perp +10%
```

Expected:

```text
combined price P&L ≈ 0
```

excluding:

```text
fees
funding
basis
```

---

## TEST-003 — Funding Positive

Input:

```text
Notional = $40,000
Funding = +0.01%
```

Expected:

```text
Funding P&L = +$4
```

for the short perpetual.

---

## TEST-004 — Funding Negative

Input:

```text
Notional = $40,000
Funding = -0.01%
```

Expected:

```text
Funding P&L = -$4
```

---

## TEST-005 — Fee Calculation

Input:

```text
notional = $40,000
fee = 0.04%
```

Expected:

```text
fee = $16
```

---

## TEST-006 — Slippage

Given:

```text
best ask = 100,000
next ask = 100,010
```

and sufficient order size requiring both levels.

Expected:

```text
VWAP > 100,000
```

---

## TEST-007 — Partial Spot Fill

Input:

```text
target spot = $40,000
filled spot = $20,000
```

Expected:

```text
target perp = -$20,000
```

---

## TEST-008 — Spot Fill / Perp Failure

Expected:

```text
emergency hedge triggered
new entries blocked
```

---

## TEST-009 — Perp Fill / Spot Failure

Expected:

```text
spot BUY emergency hedge triggered
```

---

## TEST-010 — Hedge Error

Input:

```text
target ratio = 1.0
actual ratio = 0.98
```

Expected:

```text
hedge_error = 2%
```

and:

```text
emergency action
```

if configured threshold is 1%.

---

## TEST-011 — Margin Buffer

Input:

```text
required margin = $20,000
free collateral = $8,000
```

Ratio:

```text
40%
```

Expected:

```text
new entry BLOCKED
```

---

## TEST-012 — Funding Threshold

Input:

```text
expected funding = 0.08%
entry threshold = 0.10%
```

Expected:

```text
NO ENTRY
```

---

## TEST-013 — Cost Adjustment

Input:

```text
expected funding = 0.20%
entry cost = 0.08%
exit cost = 0.08%
buffer = 0.05%
```

Net:

```text
-0.01%
```

Expected:

```text
NO ENTRY
```

---

## TEST-014 — Max Strategy Allocation

Input:

```text
NAV = $100,000
max allocation = 20%
```

Expected:

```text
maximum strategy capital = $20,000
```

---

## TEST-015 — Reserve

Input:

```text
NAV = $100,000
reserve = 20%
```

Expected:

```text
deployable = $80,000
```

---

## TEST-016 — Drawdown Soft Limit

Input:

```text
DD = 2.1%
```

Expected:

```text
status = RESTRICTED
```

---

## TEST-017 — Drawdown Hard Limit

Input:

```text
DD = 3.1%
```

Expected:

```text
status = PAUSED
```

---

## TEST-018 — Data Gap

Input:

```text
funding event missing
```

Expected:

```text
strategy cannot enter
```

No forward-filled funding assumption.

---

## TEST-019 — Stale Order Book

Input:

```text
quote_age > max_quote_age
```

Expected:

```text
ENTRY BLOCKED
```

---

## TEST-020 — Exchange Disconnect

Expected:

```text
new entries OFF
position monitoring degraded
risk alert generated
```

---

# 87. Integration Tests

The following must be tested end-to-end:

```text
Opportunity
→ Risk
→ Capital Allocation
→ Pair Order
→ Partial Fill
→ Hedge
→ Funding
→ Exit
→ Reconciliation
→ P&L
```

At least one deterministic fixture must reproduce the complete lifecycle.

---

# 88. Backtest Acceptance Criteria

S02 is a successful implementation only if:

```text
[ ] Historical dataset loads correctly
[ ] Funding events align correctly
[ ] Spot/perp prices align
[ ] Fees are applied correctly
[ ] Slippage is applied correctly
[ ] Funding P&L sign is correct
[ ] Hedge ratio is correct
[ ] Partial fills work
[ ] One-leg failure works
[ ] Margin is modeled
[ ] Drawdown works
[ ] Kill switch works
[ ] No look-ahead exists
[ ] Walk-forward works
[ ] Stress tests work
```

---

# 89. Strategy Research PASS Criteria

Initial research gate:

```text
Net annualized return > 3%
Sharpe > 1.0
Max DD < 3%
Positive OOS expectancy
Positive after fees
Positive after realistic slippage
```

Additional:

```text
No catastrophic one-leg failure
No unacceptable margin stress
No dependence on one symbol
No dependence on one short period
```

---

# 90. Strong PASS

```text
Net annualized return > 5%
Sharpe > 1.5
Max DD < 2%
Positive OOS across ≥ 2 folds
Positive in multiple funding regimes
Stable parameter plateau
Low correlation with S01
```

---

# 91. Automatic FAIL

Strategy is FAIL if any:

```text
OOS expectancy <= 0

OR

PF < 1.0 after realistic costs

OR

positive gross carry but negative net carry

OR

edge disappears under 2× slippage

OR

edge disappears when maker assumptions are removed

OR

one-leg failure creates unacceptable NAV loss

OR

strategy requires unrealistic liquidity

OR

strategy relies on future funding information

OR

parameter sensitivity indicates severe overfit
```

---

# 92. Paper Trading Acceptance

Before real capital:

```text
Minimum paper duration = 30 days
```

Track:

```text
expected funding
actual funding
expected slippage
actual slippage
expected hedge ratio
actual hedge ratio
expected P&L
actual P&L
```

Required:

```text
realized execution error < 20% of modeled execution cost
```

and:

```text
hedge error within configured limits
```

---

# 93. Small Capital Gate

Initial capital:

```text
≤ 5% of total OPC NAV
```

Run until:

```text
minimum 30 days
```

or:

```text
minimum 50 completed funding-arbitrage trades
```

whichever takes longer.

Must confirm:

```text
execution
funding
margin
reconciliation
monitoring
```

---

# 94. Production Promotion

S02 may become:

```text
PRODUCTION
```

only after:

```text
Backtest PASS
OOS PASS
Stress PASS
Paper PASS
Small Capital PASS
Operational PASS
```

---

# 95. Monitoring Metrics

Live dashboard:

```text
S02 Status

Capital Allocated
Gross Notional
Net Delta

Current Funding
Forecast Funding
Expected Net Carry

Funding Received
Fees
Slippage

Hedge Ratio
Hedge Error

Margin Used
Free Collateral

Unrealized P&L
Realized P&L
Today P&L

Strategy DD

Venue Health
Data Health
Execution Health
```

---

# 96. Alert Conditions

Alert:

```text
Funding reversal
Hedge error > threshold
Margin buffer low
Unexpected slippage
Leg execution failure
API disconnect
Data stale
P&L anomaly
Funding mismatch
Position mismatch
```

Severity:

```text
INFO
WARNING
CRITICAL
EMERGENCY
```

---

# 97. Audit Trail

Every strategy decision must be reproducible.

Record:

```text
timestamp
market snapshot
funding history
forecast
expected carry
cost estimate
decision
risk decision
capital decision
orders
fills
hedges
exit reason
final P&L
```

A future audit must be able to answer:

> Why did OPC enter this funding-arbitrage position at this exact timestamp?

---

# 98. Decision Reason Example

```json
{
  "strategy_id": "S02",
  "symbol": "BTCUSDT",
  "decision": "ENTER",

  "current_funding": 0.00018,
  "forecast_funding": 0.00015,
  "funding_confidence": 0.82,

  "expected_gross_carry": 0.00126,

  "entry_cost": 0.00016,
  "exit_cost": 0.00016,
  "slippage": 0.00008,
  "risk_buffer": 0.00010,

  "expected_net_carry": 0.00076,

  "hedge_ratio": 1.0,

  "max_notional": 20000,

  "risk_status": "APPROVED"
}
```

This decision object must be persisted.

---

# 99. Observability

Metrics:

```text
s02.opportunities.detected
s02.opportunities.accepted
s02.opportunities.rejected

s02.positions.open
s02.positions.closed

s02.funding.received
s02.funding.expected

s02.execution.slippage
s02.execution.hedge_delay

s02.hedge.error

s02.margin.utilization

s02.pnl.gross
s02.pnl.net

s02.risk.drawdown
```

---

# 100. Logging

Structured JSON logs.

Example:

```json
{
  "timestamp": "2026-09-07T12:00:00Z",
  "service": "opc-s02",
  "event": "ENTRY_REJECTED",
  "symbol": "BTCUSDT",
  "reason": "NET_CARRY_BELOW_THRESHOLD",
  "expected_net_carry": 0.00071,
  "threshold": 0.00100
}
```

---

# 101. Error Codes

Use deterministic codes:

```text
S02-E001 DATA_STALE
S02-E002 FUNDING_UNAVAILABLE
S02-E003 LIQUIDITY_LOW
S02-E004 SLIPPAGE_TOO_HIGH
S02-E005 CAPITAL_LIMIT
S02-E006 MARGIN_LIMIT
S02-E007 HEDGE_ERROR
S02-E008 LEG_FAILURE
S02-E009 EXCHANGE_UNAVAILABLE
S02-E010 POSITION_MISMATCH
S02-E011 RISK_LIMIT
S02-E012 KILL_SWITCH
```

---

# 102. Implementation Phases

## Phase 1 — Data

Implement:

```text
Spot historical loader
Perp historical loader
Funding loader
Orderbook loader
Fee loader
```

Output:

```text
validated S02 dataset
```

---

## Phase 2 — Pure P&L

Implement:

```text
spot P&L
perp P&L
funding P&L
fee
slippage
```

No signal.

Goal:

```text
prove accounting correctness
```

---

## Phase 3 — Opportunity Engine

Implement:

```text
funding statistics
forecast
expected carry
cost model
```

---

## Phase 4 — Backtester

Implement:

```text
entry
exit
hedge
funding
margin
risk
```

---

## Phase 5 — Stress

Implement:

```text
funding shock
price shock
basis shock
liquidity shock
execution failure
venue outage
```

---

## Phase 6 — Walk-Forward

Implement:

```text
train
validation
OOS
rolling folds
```

---

## Phase 7 — Paper

Implement:

```text
live market data
paper execution
real funding tracking
```

---

## Phase 8 — Binance Execution

Only after previous gates pass:

```text
real spot order
real futures order
real reconciliation
```

---

# 103. Recommended Package Structure

```text
opc/
└── strategies/
    └── s02_funding_arb/
        ├── __init__.py
        │
        ├── config.py
        ├── models.py
        ├── enums.py
        │
        ├── strategy.py
        ├── opportunity.py
        ├── funding_model.py
        ├── hedge_engine.py
        ├── cost_model.py
        ├── exit_engine.py
        │
        ├── backtest/
        │   ├── engine.py
        │   ├── simulator.py
        │   ├── fills.py
        │   ├── funding.py
        │   └── metrics.py
        │
        ├── execution/
        │   ├── pair_executor.py
        │   ├── hedge_executor.py
        │   └── reconciler.py
        │
        ├── adapters/
        │   ├── binance_spot.py
        │   └── binance_futures.py
        │
        ├── data/
        │   ├── collector.py
        │   ├── normalizer.py
        │   └── validator.py
        │
        ├── risk/
        │   └── rules.py
        │
        ├── tests/
        │   ├── test_funding.py
        │   ├── test_hedge.py
        │   ├── test_cost.py
        │   ├── test_execution.py
        │   ├── test_margin.py
        │   └── test_backtest.py
        │
        └── reports/
```

---

# 104. Definition of Done

The coding task is COMPLETE only when:

```text
[ ] S02 package exists
[ ] Configuration exists
[ ] Models exist
[ ] Binance adapter exists
[ ] Historical data loader exists
[ ] Data validation exists
[ ] Funding forecast exists
[ ] Cost model exists
[ ] Hedge engine exists
[ ] Backtester exists
[ ] Execution simulator exists
[ ] Margin model exists
[ ] Risk engine integration exists
[ ] Unit tests pass
[ ] Integration tests pass
[ ] Walk-forward runner works
[ ] Stress runner works
[ ] Reports generated
[ ] No-lookahead audit passes
[ ] Reproducibility test passes
```

---

# 105. Required Agent Output

At the end of implementation the agent MUST produce:

```text
docs/
└── S02_FUNDING_ARB_IMPLEMENTATION_REPORT.md

research/
└── S02/
    ├── backtest_results.json
    ├── stress_results.json
    ├── walkforward_results.json
    ├── parameter_sensitivity.json
    └── capacity_results.json
```

And report:

```text
1. What was implemented
2. Dataset period
3. Symbols
4. Number of funding events
5. Number of trades
6. Gross P&L
7. Funding P&L
8. Fee
9. Slippage
10. Net P&L
11. CAGR / annualized return
12. Sharpe
13. Sortino
14. Max DD
15. Profit Factor
16. Expectancy
17. Average hedge error
18. Maximum hedge error
19. Stress loss
20. OOS performance
21. Parameter stability
22. Capacity
23. PASS / FAIL
24. Known limitations
```

---

# 106. Final Agent Instruction

The implementing agent MUST follow these rules:

```text
RULE-001
Do not change strategy economics without documenting the change.

RULE-002
Do not introduce leverage optimization.

RULE-003
Do not assume 8-hour funding universally.

RULE-004
Do not use future funding information.

RULE-005
Do not use today's symbol universe for historical periods.

RULE-006
Do not assume execution at close price.

RULE-007
Do not assume pair execution is atomic.

RULE-008
Do not ignore partial fills.

RULE-009
Do not ignore fees.

RULE-010
Do not ignore slippage.

RULE-011
Do not bypass Risk Engine.

RULE-012
Do not bypass Portfolio Engine.

RULE-013
Do not hard-code Binance credentials.

RULE-014
Do not send live orders during backtest.

RULE-015
Paper trading must be the first live-data mode.

RULE-016
Every strategy decision must be auditable.

RULE-017
Any deviation from this specification must be recorded in the implementation report.
```

---

# 107. Final Architecture Contract

```text
                 MARKET DATA
                      │
          ┌───────────┴───────────┐
          ▼                       ▼
       SPOT DATA              PERP DATA
          │                       │
          └───────────┬───────────┘
                      ▼
                FUNDING MODEL
                      │
                      ▼
             OPPORTUNITY ENGINE
                      │
                      ▼
               S02 STRATEGY
                      │
             ┌────────┴────────┐
             ▼                 ▼
       CAPITAL CHECK        HEDGE ENGINE
             │                 │
             └────────┬────────┘
                      ▼
                  RISK ENGINE
                      │
             ┌────────┴────────┐
             │                 │
          REJECT             APPROVE
                               │
                               ▼
                       EXECUTION ENGINE
                               │
                    ┌──────────┴──────────┐
                    ▼                     ▼
                SPOT LEG              PERP LEG
                    │                     │
                    └──────────┬──────────┘
                               ▼
                         RECONCILIATION
                               │
                               ▼
                         P&L / JOURNAL
                               │
                               ▼
                       MONITORING / ALERT
```

---

# 108. Strategic Principle

S02 is not being built to answer:

> "Can Binance funding make money?"

It is being built to answer the much more important OPC question:

> **Can OPC systematically transform temporary funding inefficiency into repeatable, low-beta, risk-controlled return after execution, collateral, liquidity and operational costs?**

If the answer is YES, S02 becomes a **Carry Engine** inside OPC.

The architecture should then allow:

```text
S01 = Alpha Engine
S02 = Carry Engine
S03 = Basis Engine
S04 = Relative Value Engine
S05 = Cross-Venue Engine
```

with:

```text
Portfolio Engine
+
Risk Engine
+
Hedge Engine
+
Execution Engine
```

shared across all strategies.

That is the architecture that moves OPC from a collection of trading bots toward a systematic investment-management platform.
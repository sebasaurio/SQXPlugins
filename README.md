# StrategyQuant X ResultsPlugins

A collection of **ResultsPlugins** for [StrategyQuant X](https://strategyquant.com) (SQX 144+). These are single-file HTML apps loaded inside the SQX **Results** tab that analyze the strategy currently selected in the strategy tree.

Each plugin communicates with SQX exclusively through the **PostMessage API** (`STRATEGY_DATA`, `GET_STATS`, `GET_ORDERS`, `GET_SOURCE_CODE`, etc.). No server, no CDN — everything runs offline in an iframe.

## Installation

1. Copy the plugin folder(s) into `user/extend/ResultsPlugins/` inside your SQX installation.
2. Restart SQX, or use the **reload icon** in the Results tab to pick up changes without a full restart.
3. Each subfolder containing an `index.html` is registered automatically as a new Results tab.

> **Note:** The number of custom plugins allowed depends on your license tier (Starter: 0, Pro: 3, Ultimate: unlimited).

## Plugins

| Plugin | Description |
|--------|-------------|
| [**2026 Performance Detail**](./2026%20Performance%20Detail/) | Deep per-year performance breakdown with a **year selector** (pick any year, everything recomputes) and a **direction filter**. Hero metrics, monthly P&L, day-of-week / direction / symbol analysis, close-reason and duration distributions, R-multiple classification, trade calendar, pivot tables, top winners/losers with Pareto concentration, and a T-test. Three tabs: Decision, Detail, and **Compare** (side-by-side of 2+ years with Net Profit bars, verdict cards, best/worst-year highlighting and trend arrows). |
| [**Cost Reality Check**](./Cost%20Reality%20Check/) | Estimates how much of the backtest edge survives real-world execution costs: configurable spread/slippage/swap scenarios (global or per symbol), break-even cost per trade in pips, adjusted PF/equity, live-cost verdict (SURVIVES/THIN/KILLED), overnight & gap exposure. Direction filter. |
| [**CustomPlugin**](./CustomPlugin/) | Template + live demo of the full PostMessage API. Embedded documentation and a working example of every message type — the recommended starting point for building new plugins. |
| [**Drawdown Anatomy**](./Drawdown%20Anatomy/) | Dissects every drawdown episode of a strategy: profile classification, timeline visualization, full episode catalog (peak/valley/recovery dates, depth, duration, trade count), structural cause per episode (streak, gradual, big loss), configurable episode threshold, direction filter and a Long vs Short drawdown comparison. |
| [**EGT — Edge Genuineness Tester**](./EGT/) | Runs a statistical permutation test to determine whether a strategy's edge beats pure chance. Uses order-dependent metrics (max win/loss streak, Max Drawdown, Equity Sharpe) that actually change under permutation, with p-values, percentiles, direction filter and configurable verdicts. |
| [**Edge Decay & Max Loss Analyzer**](./Edge%20Decay%20%26%20Max%20Loss%20Analyzer/) | Measures edge quality and how much it degrades from In-Sample to Out-of-Sample, with a 0–100 score, A–F grade, configurable pillar weights/presets, streak analysis IS/OOS and a direction filter that recomputes everything. |
| [**Edge Decay Analyzer v2**](./Edge%20Decay%20Analyzer%20v2/) | Coexists with the original. Monitors the temporal evolution of edge using rolling windows, Mann-Kendall trend tests, linear projections and responsive charts. IS vs OOS is computed from per-trade SampleType; direction filter + configurable window/overlap. |
| [**Expectancy Mapper**](./Expectancy%20Mapper/) | Maps expectancy across time dimensions (day of week, hour, month all on one view) and auto-generates SQX filters to exclude value-destroying cells. Direction filter, Min-N control, destructor tables and generated filter code. |
| [**IndicatorCalibrator**](./IndicatorCalibrator/) | Generates search-space ranges for the SQX Genetic Builder, calibrated to the active strategy's symbol and timeframe, drawing from a curated knowledge base (Wilder, Bollinger, Appel, etc.). Supports 11 indicators and 12 languages. |
| [**OOSDegradationScorecard**](./OOSDegradationScorecard/) | Compares In-Sample vs Out-of-Sample performance to detect overfit and quantify survival on unseen data. Emits an A–F letter grade with a breakdown of findings and sample-adequacy labeling. |
| [**Prop analytics**](./Prop%20analytics/) | Advanced statistical analysis of the metrics proprietary trading firms (FTMO, TopStep, etc.) evaluate: daily drawdown, consistency rule compliance, margin & leverage risk, and prop-firm constraint compliance. |
| [**Prop Monte Carlo**](./Prop%20Monte%20Carlo/) | Monte Carlo simulator that estimates the probability of passing a prop-firm challenge from manual parameters (win rate, risk per trade, R:R, profit target, max drawdown). |
| [**Risk of Ruin & Capital Planner**](./Risk%20of%20Ruin%20%26%20Capital%20Planner/) | Bootstrap confidence intervals (P50/P95/P99) on the real trade distribution, simulated probability of ruin for risk sizes 0.25–5%, Kelly, minimum capital (2× P99 max DD), mean account path per risk level and drawdown recovery matrix. Direction filter. |
| [**Session Decomposer**](./Session%20Decomposer/) | Decomposes strategy performance by market session (Asia, London, Overlap, NY, Off-hours), with alerts and a time-filter simulator. |
| [**Streak Lab**](./Streak%20Lab/) | Analyzes winning/losing streaks, compares them against a pure-chance distribution (Monte Carlo), a psychological stop simulator, length distributions, a colored trade timeline, plus Long vs Short streak comparison and top-streaks tables. Direction filter. |
| [**Trade Quality Classifier**](./Trade%20Quality%20Classifier/) | Classifies each trade individually by quality and detects whether profitability depends on a few exceptional trades. Outlier impact simulator, quality over time, worst-losers table, direction filter and Long vs Short comparison. |
| [**Trade Timing MAE-MFE**](./Trade%20Timing%20MAE-MFE/) | Measures entry/exit timing quality using MAE (Maximum Adverse Excursion) and MFE (Maximum Favorable Excursion). Responsive scatter plot, efficiency distributions, Money/Pips toggle, timing-over-time chart, win rate by MAE quartile, and an entry+exit improvement simulator. Direction filter. |
| [**Walk-Forward Survival Matrix**](./Walk-Forward%20Survival%20Matrix/) | Sequential multi-fold walk-forward anti-overfit test: each time segment tested out-of-sample against everything before it. % of profitable folds, avg OOS PF, sign stability, A–F verdict, per-fold table, survival heatmap, OOS net bars, equity curve with fold boundaries and real IS/OOS comparison when present. Direction filter. |

## Tech Stack

- **Vanilla JS** or **Vue 3** (local `vue.global.prod.js`, no CDN, no npm, no bundler).
- Single-file `index.html` per plugin.
- CSS custom properties for light/dark theming (`data-theme`).
- HTML5 `<canvas>` for custom charts.
- i18n via `locales/*.json` for many plugins (en, es, de, fr, it, pl, pt, ru, cz, id, zh-CN, zh-TW).

## How to Build Your Own

See the [CLAUDE.md](./CLAUDE.md) in this repository, which documents the full architecture: the PostMessage API, stats/order field references, theming patterns, canvas chart patterns, tooltips, and the mandatory disclaimer convention.

You can also use **CustomPlugin** as a live working reference.

## License

Provided for informational and educational purposes. Trading involves substantial risk; historical and hypothetical performance may not reflect future market conditions.

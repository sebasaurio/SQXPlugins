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
| [**2026 Performance Detail**](./2026%20Performance%20Detail/) | Filters trades closed in 2026 and shows a deep performance breakdown: hero metrics, monthly P&L, day-of-week / direction / symbol analysis, close-reason and duration distributions, R-multiple classification, equity curve with drawdown fill, calendar heatmap, pivot tables, top winners/losers with Pareto concentration, drawdown periods, and a T-test for edge significance. Two internal tabs (Detail & Decision). |
| [**CustomPlugin**](./CustomPlugin/) | Template + live demo of the full PostMessage API. Embedded documentation and a working example of every message type — the recommended starting point for building new plugins. |
| [**Drawdown Anatomy**](./Drawdown%20Anatomy/) | Dissects every drawdown episode of a strategy: profile classification, timeline visualization, full episode catalog (peak/valley/recovery dates, depth, duration, trade count) and structural cause per episode (streak, gradual, regime). |
| [**EGT — Edge Genuineness Tester**](./EGT/) | Runs a statistical permutation test to determine whether a strategy's edge beats pure chance. Compares Net Profit, Profit Factor, Sharpe and Max Drawdown against N random permutations (default 5,000) with p-values, percentiles and configurable verdicts. |
| [**Edge Decay & Max Loss Analyzer**](./Edge%20Decay%20%26%20Max%20Loss%20Analyzer/) | Measures edge quality and how much it degrades from In-Sample to Out-of-Sample, with a 0–100 quality score and A–F grade. |
| [**Edge Decay Analyzer v2**](./Edge%20Decay%20Analyzer%20v2/) | Coexists with the original. Monitors the temporal evolution of edge using rolling windows, Mann-Kendall trend tests and linear projections. |
| [**Expectancy Mapper**](./Expectancy%20Mapper/) | Maps expectancy across time dimensions and auto-generates SQX filters to exclude value-destroying cells. |
| [**IndicatorCalibrator**](./IndicatorCalibrator/) | Generates search-space ranges for the SQX Genetic Builder, calibrated to the active strategy's symbol and timeframe, drawing from a curated knowledge base (Wilder, Bollinger, Appel, etc.). Supports 11 indicators and 12 languages. |
| [**OOSDegradationScorecard**](./OOSDegradationScorecard/) | Compares In-Sample vs Out-of-Sample performance to detect overfit and quantify survival on unseen data. Emits an A–F letter grade with a breakdown of findings and sample-adequacy labeling. |
| [**Prop analytics**](./Prop%20analytics/) | Advanced statistical analysis of the metrics proprietary trading firms (FTMO, TopStep, etc.) evaluate: daily drawdown, consistency rule compliance, margin & leverage risk, and prop-firm constraint compliance. |
| [**Prop Monte Carlo**](./Prop%20Monte%20Carlo/) | Monte Carlo simulator that estimates the probability of passing a prop-firm challenge from manual parameters (win rate, risk per trade, R:R, profit target, max drawdown). |
| [**Session Decomposer**](./Session%20Decomposer/) | Decomposes strategy performance by market session (Asia, London, Overlap, NY, Off-hours), with alerts and a time-filter simulator. |
| [**Streak Lab**](./Streak%20Lab/) | Analyzes winning/losing streaks, compares them against a pure-chance distribution (Monte Carlo), a psychological stop simulator, length distributions and a colored trade timeline. |
| [**Trade Quality Classifier**](./Trade%20Quality%20Classifier/) | Classifies each trade individually by quality and detects whether profitability depends on a few exceptional trades. |
| [**Trade Timing MAE-MFE**](./Trade%20Timing%20MAE-MFE/) | Measures entry/exit timing quality using MAE (Maximum Adverse Excursion) and MFE (Maximum Favorable Excursion). |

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

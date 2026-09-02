# 2026 Performance Detail — AI Context

## Purpose
Shows a detailed year-by-year breakdown of a strategy's trade history: hero metrics, monthly P&L, day-of-week analysis, direction breakdown, symbol breakdown, close-reason distribution, bar-duration distribution, P&L distribution, and a full collapsible trade list. The report is no longer hardcoded to 2026: all valid trade orders are kept and filtered by a **selected year** via the `◀ [year] ▶` control in the header (defaults to the most recent year), and every computed output (hero, grade, V2 decision, tables, heatmap, FullCalendar) recomputes per year. A persistent **direction filter (All / Long / Short)** is applied to the whole report.

The plugin has **three tabs** (single SQX plugin, one Results tab):

- **V1 · Detail** (`activeTab === 'detail'`) — the original report: hero, grade, R-multiple, risk, calendar, charts, tables, full trade list.
- **V2 · Decision** (`activeTab === 'decision'`, **default**) — decision-oriented summary: verdict, period coverage, observed result, evidence quality, alerts & risks, concentration, symbol/direction dependence, stability, sensitivity scenarios and a recommended next step.
- **📊 Compare** (`activeTab === 'compare'`) — compares 2+ years side by side via year chips in the header (default: the two most recent years). Contents: Net Profit bar chart per year; "Compare Verdict" cards (best/worst year by Net Profit, best PF, lowest Max DD, most consistent year, Net Profit trend improving/deteriorating/stable); detailed table with 14 metrics (including Recovery Factor, Profitable months %, Avg Bars) with per-row BEST/WORST year highlighting (green/red bold, direction-aware) and ▲▼ trend arrows. Localized en/es.

## Key Files
- `index.html` — Vue 3 SFC, single-file app
- `vue.global.prod.js` — Vue 3 IIFE (local, no CDN)
- `fullcalendar.min.js` / `fc-es.min.js` — FullCalendar (local)
- `locales/en.json` — English translations
- `locales/es.json` — Spanish translations

## Data Flow

1. `DOMContentLoaded` → set theme from `prefers-color-scheme`
2. `STRATEGY_DATA` received → validate with `isValidStrategy()`, store in `strategyInfo` ref
3. Send `GET_ORDERS` + `GET_STATS` to SQX (with the selected `direction` filter)
4. `ORDERS_RESPONSE` → keep orders where `TRADE_TYPES` contains `Type` (all valid trades, not year-filtered yet) **and** the ProfitLoss matches the active direction. Non-trade records (Deposit/Withdrawal/Balance, types 9/10/11) are excluded and counted in `dataDiag.excluded`; orders with null/`-99999999` ProfitLoss are kept but counted in `dataDiag.missing`.
5. The **selected year** (`selectedYear` ref, default = most recent year present) filters the kept orders; all computed properties (`s`, `monthlyData`, `symbolData`, etc. and the V2 set below) derive from the year-filtered + direction-filtered orders. Date parsing handles ISO strings, SQX dotted dates (`YYYY.MM.DD HH:MM:SS`) and numeric timestamps.
6. `STATS_RESPONSE` is received but not used (all analysis comes from orders)

### Tab switching rules
- `activeTab` is a `ref` defaulting to `'decision'`; switching does **not** re-request data.
- Charts redraw and FullCalendar is (re)initialized when returning to the `detail` tab (`watch(activeTab)`).
- FullCalendar initialization is **deferred** while the detail tab is hidden (`calDeferred`) because the container has zero size; it initializes on first switch to Detail.
- Chart ResizeObservers are attached lazily via `ensureChartObservers()` (canvases only exist after data loads).
- Changing the year selector or the direction filter recomputes all derived data (no extra round-trip to SQX beyond the initial `GET_ORDERS`/`GET_STATS`).

## Important Constants
- `nd = -99999999` — SQX's `NOT_DEFINED` sentinel. Use `pl(v)` helper to coerce to 0.
- `TRADE_TYPES = Set([1,2,3,4,5,6,7,8,100,101,102,103])` — only these orders are analyzed.
- `fmt(v)` — formats numbers with sign, handles null/nd → `—`
- `fd(ts)` — formats timestamp to `YY-MM-DD`

## Order Type Labels
`otLabel(t.Type)` — maps numeric type codes to human-readable names (Buy/Sell/BuyLimit/etc.)

## Close Reason Labels
`ctLabel(t.CloseType)` — maps numeric close codes to names (SL/PT/EndOfDay/etc.)

## Computed `s` (summary stats)
Derives: trades, wins, losses, winRate, netProfit, grossProfit, grossLoss, profitFactor, avgTrade, avgWin, avgLoss, payoffRatio, expectancy, maxConsecWins, maxConsecLosses, sharpe, sqn, bestDay, worstDay, maxDD, maxDDPct, avgBars, avgBarsWin, avgBarsLoss

## V2 Computed Properties
| Computed | Purpose |
|----------|---------|
| `periodInfo` | First/last trade, active months, active days, partial-year flag |
| `bestWorstMonth` | Best/worst month from `monthlyData` |
| `evidence` | 5 evidence bars (sample, months, symbols, directions, top-3 concentration) → score + level (high/medium/low) |
| `concentration` | Top1/3/5 share of gross profit, net P&L without top trades, verdict label |
| `symbolDeps` | P&L by symbol, top-symbol dependence %, scenario without it |
| `dirDeps` | Long vs Short P&L/count/win-rate, dominant-side dependence |
| `stability` | Quarterly P&L, H1 vs H2, profitable months, trend (stable/improving/deteriorating) |
| `sensitivity` | Scenario rows (base, without top1/3/5, without top symbol/direction, H2 only) |
| `decisionAlerts` | Generated alerts with level `risk` / `warn` / `info` |
| `verdict` / `verdictChip` / `confColor` | State (positive/limited/concentrated/neg), title, summary, confidence |
| `trendLabel` | Localized stability trend label |

Helpers: `stateColor(st)` returns CSS var for good/ok/risk.

## Compare Tab
- `compareYears` — year chips selected for comparison (default: two most recent years).
- `compareCols` — per selected year, a column `{ year, s }` where `s` is the result of `summarizeYear()` (a standalone per-year summarizer: trades, net profit, PF, win rate, avg trade, recovery factor, profitable months %, avg bars, max DD, sharpe, streaks, best/worst day).
- `compareVerdict` — best/worst year by Net Profit, best PF, lowest Max DD, most consistent year, and Net Profit trend (improving/deteriorating/stable).
- `compareRows` — the 14-metric table rows with per-row best/worst highlight (`cellRank`) and ▲▼ trend arrows (`cmpTrend`), direction-aware.
- `cmpBarH` — height helper for the Net Profit per-year bar chart.

## i18n
- `t(key)` — locale lookup with fallback to `en` then raw key
- `tHtml(key)` — same but intended for `v-html` content (disclaimer)
- Language switching via `SET_LANGUAGE` message
- All V2 strings live in locales under keys prefixed `v2`, `ev`, `con`, `al`, `ver`, `conf`, `chip`, `period`, `stab`, `sen`, `th`, `st`, `dep`, `lvl`, `assessmentNote`, `tabDecision`, `tabDetail`. Compare-tab strings use the `cmp` prefix; year-selector strings use `year`.

## Debug System
- Debug scaffolding has been removed: no always-visible vanilla log panel, no debug toggle/button/panel, and no `console.log` noise in production paths.

## CSS Conventions
- CSS custom properties for theming (`--bg-body`, `--bg-surface`, `--text-main`, etc.)
- `[data-theme="dark"]` overrides
- Sections use `.section` cards with `.section-title` + `.table-scroll` + `table`
- Tooltips via `.metric` class + `data-tip` attribute
- V2 uses `.tabbar`/`.tab`, `.v2-intro`, `.v2-verdict-chip`, `.v2-alert`/`.alert-{risk,warn,info}`, `.ev-row`/`.ev-track`, `.state-{good,ok,risk}`, `.v2-grid-2`
- Compare tab uses `.cmp-*` styles (year chips, verdict cards, best/worst row highlighting)
- Disclaimer at bottom with `.disclaimer` class

## UI Structure
```
#app (flex column, full height)
  header (h1 + .sub + year selector ◀ [year] ▶ + direction filter + .tabbar)
  main (scrollable, flex column, gap 24px)
    [empty/loading states]
    V2 panel (v-show activeTab==='decision')
      verdict → period → observed result → evidence → alerts → concentration
      → symbol/direction deps → stability → sensitivity → conclusion
    Compare panel (v-show activeTab==='compare')
      year chips → Net Profit bar chart → Compare Verdict cards → 14-metric table
    V1 panel (v-show activeTab==='detail')
      .hero grid (10 metric cards) + assessment + R-multiple + risk
      + top winners/losers + heatmap + calendar + charts + tables + full trade list
  .disclaimer
```

## Gotchas
- `reactive` must be destructured from Vue: `const { createApp, ref, reactive, computed, onMounted, nextTick } = Vue;`
- `strategyInfo` ref stores the raw STRATEGY_DATA object; `strategyName` is a computed that formats it
- Tab panels use `v-if="hasYearData"` + `v-show="activeTab === ..."` so the DOM stays alive (needed for FullCalendar and ResizeObservers).
- FullCalendar inside a hidden tab measures 0 height → init is deferred until the Detail tab is shown.
- Charts must be redrawn when returning to Detail (`watch(activeTab)` → `redrawCharts()`).
- Changing the year or direction recomputes everything; the V1 hero/grade and V2 verdict stay consistent because they derive from the same filtered order list.
- All section cards direct children of `main` — gap comes from flex container
- Tables use `border-collapse: separate` (not `collapse`) for consistent padding
- `.table-scroll` has `padding: 4px 0` for inner breathing room
# 2026 Performance Detail — AI Context

## Purpose
Filters all trades closed in year **2026** from a strategy's order history and shows a detailed breakdown: hero metrics, monthly P&L, day-of-week analysis, direction breakdown, symbol breakdown, close-reason distribution, bar-duration distribution, P&L distribution, and a full collapsible trade list.

The plugin has **two internal tabs** (single SQX plugin, one Results tab):

- **V1 · Detail** (`activeTab === 'detail'`) — the original report: hero, grade, R-multiple, risk, calendar, charts, tables, full trade list.
- **V2 · Decision** (`activeTab === 'decision'`, **default**) — decision-oriented summary: verdict, period coverage, observed result, evidence quality, alerts & risks, concentration, symbol/direction dependence, stability, sensitivity scenarios and a recommended next step.

## Key Files
- `index.html` — Vue 3 SFC, single-file app
- `vue.global.prod.js` — Vue 3 IIFE (local, no CDN)
- `locales/en.json` — English translations
- `locales/es.json` — Spanish translations

## Data Flow

1. `DOMContentLoaded` → set theme from `prefers-color-scheme`
2. `STRATEGY_DATA` received → validate with `isValidStrategy()`, store in `strategyInfo` ref
3. Send `GET_ORDERS` + `GET_STATS` to SQX
4. `ORDERS_RESPONSE` → keep orders where `new Date(CloseTime).getFullYear() === 2026` **and** `TRADE_TYPES` contains `Type`. Non-trade records (Deposit/Withdrawal/Balance, types 9/10/11) are excluded and counted in `dataDiag.excluded`; orders with null/`-99999999` ProfitLoss are kept but counted in `dataDiag.missing`.
5. All computed properties (`s`, `monthlyData`, `symbolData`, etc. and the V2 set below) derive from `orders`
6. `STATS_RESPONSE` is received but not used (all analysis comes from orders)

### Tab switching rules
- `activeTab` is a `ref` defaulting to `'decision'`; switching does **not** re-request data.
- Charts redraw and FullCalendar is (re)initialized when returning to the `detail` tab (`watch(activeTab)`).
- FullCalendar initialization is **deferred** while the detail tab is hidden (`calDeferred`) because the container has zero size; it initializes on first switch to Detail.
- Chart ResizeObservers are attached lazily via `ensureChartObservers()` (canvases only exist after data loads).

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

## i18n
- `t(key)` — locale lookup with fallback to `en` then raw key
- `tHtml(key)` — same but intended for `v-html` content (disclaimer)
- Language switching via `SET_LANGUAGE` message
- All V2 strings live in locales under keys prefixed `v2`, `ev`, `con`, `al`, `ver`, `conf`, `chip`, `period`, `stab`, `sen`, `th`, `st`, `dep`, `lvl`, `assessmentNote`, `tabDecision`, `tabDetail`.

## Debug System
- Vanilla fallback log (`#vlog` div) — captures errors even if Vue fails
- Vue debug panel — toggled by ⚙ button in header, shows `debugLog` entries
- `logMsg(cls, text)` — push to `debugLog`, auto-truncate at 60 entries
- `window.__vlog` — vanilla log function called from Vue handler for critical events

## CSS Conventions
- CSS custom properties for theming (`--bg-body`, `--bg-surface`, `--text-main`, etc.)
- `[data-theme="dark"]` overrides
- Sections use `.section` cards with `.section-title` + `.table-scroll` + `table`
- Tooltips via `.metric` class + `data-tip` attribute
- V2 uses `.tabbar`/`.tab`, `.v2-intro`, `.v2-verdict-chip`, `.v2-alert`/`.alert-{risk,warn,info}`, `.ev-row`/`.ev-track`, `.state-{good,ok,risk}`, `.v2-grid-2`
- Disclaimer at bottom with `.disclaimer` class

## UI Structure
```
#app (flex column, full height)
  header (h1 + .sub + .tabbar)
  main (scrollable, flex column, gap 24px)
    [empty/loading states]
    V2 panel (v-show activeTab==='decision')
      verdict → period → observed result → evidence → alerts → concentration
      → symbol/direction deps → stability → sensitivity → conclusion
    V1 panel (v-show activeTab==='detail')
      .hero grid (10 metric cards) + assessment + R-multiple + risk
      + top winners/losers + heatmap + calendar + charts + tables + full trade list
  .disclaimer
```

## Gotchas
- `reactive` must be destructured from Vue: `const { createApp, ref, reactive, computed, onMounted, nextTick } = Vue;`
- `strategyInfo` ref stores the raw STRATEGY_DATA object; `strategyName` is a computed that formats it
- Both tab panels use `v-if="hasData2026"` + `v-show="activeTab === ..."` so the DOM stays alive (needed for FullCalendar and ResizeObservers).
- FullCalendar inside a hidden tab measures 0 height → init is deferred until the Detail tab is shown.
- Charts must be redrawn when returning to Detail (`watch(activeTab)` → `redrawCharts()`).
- All section cards direct children of `main` — gap comes from flex container
- Tables use `border-collapse: separate` (not `collapse`) for consistent padding
- `.table-scroll` has `padding: 4px 0` for inner breathing room


# StrategyQuantX ResultsPlugins — AI Context Guide

This file gives AI assistants full context for building ResultsPlugins for StrategyQuantX (SQX).

---

## Architecture

- ResultsPlugins are **single-file HTML apps** (`index.html`) loaded in an `<iframe>` inside the SQX Results tab.
- Communication with SQX is exclusively via the **PostMessage API** (`window.parent.postMessage` / `window.addEventListener('message', ...)`).
- SQX automatically scans `user/extend/ResultsPlugins/` and registers each subfolder with an `index.html` as a new Results tab.
- After changing plugins, **restart SQX** or use the **reload icon** in the Results UI to pick up changes without a full restart.

### Plugin limits by license tier

| License | Custom plugins allowed |
|---------|----------------------|
| **Starter** | 0 (not available) |
| **Pro** | 3 |
| **Ultimate** | Unlimited |

If the limit is exceeded, the plugin list is truncated and any additional plugins are ignored and won’t be registered or shown in the UI.

---

## Folder Structure

```
user/extend/ResultsPlugins/
  └── MyPluginName/
      ├── index.html          ← Required entry point
      ├── vue.global.prod.js  ← Optional: copy from an existing plugin if using Vue 3
      └── locales/            ← Optional: i18n JSON files
          ├── en.json
          └── de.json
```

---

## Tech Stack

- **Vanilla JS** or **Vue 3** (`vue.global.prod.js` included locally — no CDN, no npm, no bundler).
- Everything in one `index.html` file unless you add local assets.
- CSS custom properties for theming. No Bootstrap, no Tailwind (unless you inline it).
- Canvas (`<canvas>`) for custom charts; no chart library is pre-bundled.

---

## Lifecycle / Initialization Pattern

```javascript
// On DOMContentLoaded (vanilla) or onMounted (Vue)
document.addEventListener('DOMContentLoaded', () => {
  // 1. Apply default theme from system preference
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  document.documentElement.setAttribute('data-theme', prefersDark ? 'dark' : 'light');

  // 2. Register the PostMessage listener
  window.addEventListener('message', handleMessage);

  // 3. Optional: ResizeObserver for canvas-based charts
  // const ro = new ResizeObserver(() => drawChart());
  // ro.observe(document.getElementById('myCanvas'));
});
```

---

## PostMessage API

### Incoming messages (SQX → plugin)

#### `STRATEGY_DATA`
Fired when a strategy is selected or the tab becomes active.

```javascript
// event.data.data structure:
{
  projectName: string,
  databankName: string,
  strategyName: string,
  resultKey: string,          // Usually 'Portfolio'
  isAlgoWizard: boolean,
  isAlgoWizardCloud: boolean,
  backtestID: string,         // AlgoWizard only
  nodeID: string              // AlgoWizardCloud only
}
```

**Always validate before making requests:**
```javascript
function isValidStrategy(d) {
  return d?.projectName?.trim() && d?.databankName?.trim() && d?.strategyName?.trim();
}
```

---

#### `SET_THEME`
Fired on plugin load and when the user changes the skin.

```javascript
// event.data.theme === 'dark' | 'light'
document.documentElement.setAttribute('data-theme', event.data.theme);
// For canvas charts: redraw after theme change
```

---

#### `SET_LANGUAGE`
Fired when the user changes the application language.

```javascript
// event.data.language or event.data.data
// value is a string locale code e.g. 'en', 'de', 'cz', 'es', 'ru', 'pl', 'pt', 'fr', 'it', 'id', 'zh-CN', 'zh-TW'
// It can also arrive as an object: {language:'es'}, {flag:'es'}, or {data:'es'}
```

**Robust handling (learned in the field):** never use the raw code directly. Normalize it, and seed from `navigator.language` on mount in case `SET_LANGUAGE` is missed or arrives before the listener registers:

```javascript
function normalizeLocale(l) {
  const raw = (typeof l === 'string' ? l : (l?.language || l?.data || l?.flag || '')).trim();
  if (!raw) return 'en';
  return String(raw).toLowerCase().split(/[-_]/)[0] || 'en'; // 'es-ES' → 'es'
}
```

**Locales should be embedded inline** (`const INLINE_LOCALES = {en:{…}, es:{…}}`) rather than loaded via runtime `fetch('./locales/xx.json')` — SQX iframes can block relative fetches, which silently leaves the plugin on raw keys / English. This exact bug hit `OOSDegradationScorecard`; `Expectancy Mapper` and `2026 Performance Detail` embed inline and never fetch. When embedding from a script, read the JSON as **UTF-8** (PowerShell `Get-Content` decodes UTF-8 as ANSI → mojibake like `DegradaciÃ³n`).

---

#### `STATS_RESPONSE`
Response to `GET_STATS`.

```javascript
// event.data.data.stats — object with the fields listed in the Stats Fields section below
const stats = event.data.data.stats;
```

---

#### `ORDERS_RESPONSE`
Response to `GET_ORDERS`.

```javascript
// event.data.data.orders — array of order objects (see Order Fields section below)
const orders = event.data.data.orders;
```

---

#### `LAST_SETTINGS_XML_RESPONSE`
Response to `GET_LAST_SETTINGS_XML`.

```javascript
// event.data.data.lastSettingsXml — XML string with backtest configuration
// Sections: Data (symbol, timeframe, date range), Money Management, Trading Options, etc.
const xml = event.data.data.lastSettingsXml;
const doc = new DOMParser().parseFromString(xml, 'text/xml');
```

---

#### `SOURCE_CODE_RESPONSE`
Response to `GET_SOURCE_CODE`.

```javascript
const d = event.data.data;
// d.success === 'ok' on success
// d.code       — generated source code string
// d.warning    — optional warning message
// d.learnMoreURL — optional documentation URL
```

---

#### `SYMBOL_INFO_RESPONSE`
Response to `GET_SYMBOL_INFO`.

```javascript
const symbolObj = event.data.data;  // symbol object or null
```

---

### Outgoing messages (plugin → SQX)

> **Note:** `projectName`, `databankName`, and `strategyName` are **automatically merged** by SQX from the current strategy context. You do not need to include them in params.

#### `GET_STATS`

```javascript
window.parent.postMessage({
  type: 'GET_STATS',
  params: {
    resultKey: 'Portfolio',
    direction: '0',      // '0'=Both, '1'=Long, '-1'=Short
    sampleType: '127',   // '127'=Full, '10'=In-Sample, '20'=Out-of-Sample
    plType: '10'         // '10'=Money, '20'=Percent, '30'=Pips
  }
}, '*');
```

#### `GET_ORDERS`

```javascript
window.parent.postMessage({
  type: 'GET_ORDERS',
  params: {
    resultKey: 'Portfolio',
    direction: '0',
    sampleType: '127'
  }
}, '*');
```

#### `GET_LAST_SETTINGS_XML`

```javascript
window.parent.postMessage({ type: 'GET_LAST_SETTINGS_XML', params: {} }, '*');
```

#### `GET_SOURCE_CODE`

```javascript
// By format shorthand:
window.parent.postMessage({
  type: 'GET_SOURCE_CODE',
  params: { format: 'xml' }  // 'xml' | 'pseudo' | 'mq4' | 'mq5' | 'el' | 'pla' | 'java'
}, '*');

// Or by full type name:
window.parent.postMessage({
  type: 'GET_SOURCE_CODE',
  params: { type: 'MetaTrader 4 (*.mq4)' }
}, '*');
```

#### `GET_SYMBOL_INFO`

```javascript
window.parent.postMessage({
  type: 'GET_SYMBOL_INFO',
  symbol: 'EURUSD_M1_dukas'
}, '*');
```

---

## CSS Theming Pattern

```css
:root {
  --bg-body: #ffffff;
  --bg-surface: #f8f8f8;
  --text-main: #333333;
  --text-muted: #777777;
  --border-color: #dddddd;
  --primary: #337ab7;
  --primary-hover: #286090;
  --success: #5cb85c;
  --danger: #d9534f;
}

[data-theme="dark"] {
  --bg-body: #1e1e1e;
  --bg-surface: #2d2d2d;
  --text-main: #e0e0e0;
  --text-muted: #aaaaaa;
  --border-color: #444444;
  --primary: #337ab7;
  --primary-hover: #4090d0;
  --success: #5cb85c;
  --danger: #d9534f;
}

body {
  background-color: var(--bg-body);
  color: var(--text-main);
  font-family: "Open Sans", Helvetica, Arial, sans-serif;
  font-size: 14px;
  margin: 0;
  padding: 20px;
  height: 100vh;
  overflow: hidden; /* IMPORTANT: fit into iframe, no outer scroll */
}
```

Apply theme:
```javascript
document.documentElement.setAttribute('data-theme', theme); // 'dark' | 'light'
```

---

## Stats Fields (STATS_RESPONSE)

All fields on `event.data.data.stats`:

| Field | Description |
|-------|-------------|
| `NetProfit` | Net profit in currency |
| `NetProfitInPips` | Net profit in pips |
| `NumberOfTrades` | Total trades |
| `NumberOfProfits` | Winning trades |
| `NumberOfLosses` | Losing trades |
| `NumberOfCanceled` | Canceled trades |
| `GrossProfit` | Total gross profit |
| `GrossLoss` | Total gross loss |
| `AvgTrade` | Average profit per trade |
| `AvgAbsTrade` | Average absolute profit per trade |
| `AvgWin` | Average winning trade |
| `AvgLoss` | Average losing trade |
| `MaxProfit` | Best single trade |
| `MaxLoss` | Worst single trade |
| `WinningPct` | Win rate (0–100) |
| `WinLossRatio` | Win/Loss ratio |
| `ProfitFactor` | Gross profit / Gross loss |
| `PayoutRatio` | Payout ratio |
| `Drawdown` | Max drawdown (currency) |
| `PctDrawdown` | Max drawdown (%) |
| `PipsDrawdown` | Max drawdown (pips) |
| `SharpeRatio` | Sharpe ratio |
| `CalmarRatio` | Calmar ratio |
| `SQN` | System Quality Number |
| `SQNScore` | SQN score (0.0–1.0, multiply by 100 for %) |
| `Stability` | Equity curve straightness/steepness |
| `Symmetry` | Long vs Short profit symmetry |
| `ReturnDDRatio` | Return / Drawdown |
| `ReturnOpenDDRatio` | Return / Open Drawdown |
| `AAR_DD_Ratio` | Avg Annual Return / Drawdown |
| `RExpectancy` | Risk-adjusted expectancy |
| `RExpectancyScore` | Risk-adjusted expectancy score |
| `Expectancy` | Expected value per trade |
| `StandardDev` | Standard deviation |
| `AHPR` | Average Holding Period Return |
| `ZScore` | Z-Score |
| `ZProbability` | Z-Score probability |
| `Exposure` | Market exposure % |
| `ExposurePosition` | Position exposure |
| `MaxConsecWins` | Max consecutive wins |
| `MaxConsecLoss` | Max consecutive losses |
| `AvgConsecWin` | Avg consecutive wins |
| `AvgConsecLoss` | Avg consecutive losses |
| `AvgBarsWin` | Avg bars in winning trades |
| `AvgBarsLoss` | Avg bars in losing trades |
| `AvgBarsTrade` | Avg bars per trade |
| `AvgTradesPerDay` | Avg trades/day |
| `AvgTradesPerMonth` | Avg trades/month |
| `AvgTradesPerYear` | Avg trades/year |
| `AvgProfitByDay` | Avg profit/day |
| `AvgProfitByMonth` | Avg profit/month |
| `AvgProfitByYear` | Avg profit/year |
| `AvgPctProfitByYear` | Avg % profit/year |
| `TotalTradingDays` | Total trading days |
| `TotalTradingMonths` | Total trading months |
| `TotalTradingYears` | Total trading years |
| `ProfitableMonths` | Number of profitable months |
| `DegreesOfFreedom` | Degrees of freedom |
| `StagnationPeriod` | Stagnation period (bars) |
| `StagnationPeriodPct` | Stagnation period (%) |
| `StagnationFrom` | Stagnation start (bar index) |
| `StagnationTo` | Stagnation end (bar index) |
| `MaxNewHighDurationPeriod` | Max new-high duration (bars) |
| `MaxNewHighDurationPct` | Max new-high duration (%) |
| `MaxNewHighDurationFrom` | Max new-high start (bar index) |
| `MaxNewHighDurationTo` | Max new-high end (bar index) |
| `Commission` | Total commission |
| `SlippageInMoney` | Total slippage (currency) |
| `CommSwapInMoney` | Total commission + swap (currency) |

---

## Order Fields (ORDERS_RESPONSE)

Each object in `event.data.data.orders`:

| Field | Description |
|-------|-------------|
| `Ticket` | Order ID |
| `Symbol` | Trading symbol |
| `ResultName` | Setup/result name |
| `NumberOfTrade` | Sequence number |
| `OpenTime` | Open timestamp |
| `CloseTime` | Close timestamp |
| `OriginalOpenTime` | Original open time (pending orders) |
| `Type` | Order type (byte — see constants below) |
| `CloseType` | Close reason (byte — see constants below) |
| `SampleType` | 127=Full, 10=In-Sample, 20=Out-of-Sample |
| `OpenPrice` | Entry price |
| `ClosePrice` | Exit price |
| `OriginalOpenPrice` | Original price (pending orders) |
| `SLLevel` | Stop Loss price |
| `PTLevel` | Profit Target price |
| `Size` | Lot size |
| `BarsInTrade` | Bars open |
| `TimeInTrade` | Duration (seconds) |
| `ProfitLoss` | P&L (currency) |
| `ProfitLossPct` | P&L (%) |
| `ProfitLossPips` | P&L (pips) |
| `Drawdown` | Drawdown at close (currency) |
| `PctDrawdown` | Drawdown at close (%) |
| `MAE` | Max Adverse Excursion (currency) |
| `MAEPips` | Max Adverse Excursion (pips) |
| `MFE` | Max Favorable Excursion (currency) |
| `MFEPips` | Max Favorable Excursion (pips) |
| `Balance` | Account balance after close |
| `CommSwap` | Commission + swap |
| `SlippageInMoney` | Slippage (currency) |
| `Comment` | Order comment |

> **Note:** Missing/N/A values are `null` or `-99999999` (constant `NOT_DEFINED`).

### Order Type Constants

```
0=Any  1=Buy  2=Sell  3=BuyLimit  4=SellLimit  5=BuyStop  6=SellStop
7=BuyStopLimit  8=SellStopLimit  9=Deposit  10=Withdrawal  11=Balance
100=BuyToCoverStop  101=BuyToCoverLimit  102=SellToCoverStop  103=SellToCoverLimit
```

### Order CloseType Constants

```
1=Manual  2=SL  3=PT  4=EndTest  5=EndOfDay  6=Expired  7=Reversed
8=Deleted  9=Replaced  11=OCA  12=Commission  13=EndOfDay(Time)
14=EndOfFriday  16=EndOfFriday(Time)  17=EndOfRange  18=ControlOrder
19=ExitAfterXBars  20=MoveSL2BE  21=TrailingStop  22=ExitSignal
55=EndOfDay(NextMarketOpen)  60=Delisted
```

---

## Minimal Working Template (Vanilla JS)

```html
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>My Plugin</title>
<style>
:root { --bg-body:#fff; --text-main:#333; --primary:#337ab7; }
[data-theme="dark"] { --bg-body:#1e1e1e; --text-main:#e0e0e0; }
body { margin:0; padding:20px; background:var(--bg-body); color:var(--text-main);
       font-family:Arial,sans-serif; font-size:14px; height:100vh; overflow:hidden; }
</style>
</head>
<body>
<div id="app">
  <h2 id="title">Select a strategy...</h2>
  <pre id="output"></pre>
</div>
<script>
let strategy = null;

window.addEventListener('message', function(e) {
  const { type, data, theme } = e.data;

  if (type === 'SET_THEME') {
    document.documentElement.setAttribute('data-theme', theme);
  }

  if (type === 'STRATEGY_DATA') {
    strategy = data;
    if (!strategy?.projectName) return;
    document.getElementById('title').textContent = strategy.strategyName;
    // Request stats
    window.parent.postMessage({
      type: 'GET_STATS',
      params: { resultKey: 'Portfolio', direction: '0', sampleType: '127', plType: '10' }
    }, '*');
  }

  if (type === 'STATS_RESPONSE') {
    const s = data.stats;
    document.getElementById('output').textContent =
      `Trades: ${s.NumberOfTrades}\nNet Profit: ${s.NetProfit}\nWin%: ${s.WinningPct}`;
  }
});
</script>
</body>
</html>
```

---

## Minimal Working Template (Vue 3)

```html
<!DOCTYPE html>
<html lang="en" data-theme="light">
<head>
<meta charset="UTF-8">
<title>My Vue Plugin</title>
<script src="vue.global.prod.js"></script>
<style>
:root { --bg-body:#fff; --text-main:#333; --primary:#337ab7; }
[data-theme="dark"] { --bg-body:#1e1e1e; --text-main:#e0e0e0; }
*, *::before, *::after { box-sizing:border-box; }
body { margin:0; padding:20px; background:var(--bg-body); color:var(--text-main);
       font-family:Arial,sans-serif; font-size:14px; height:100vh; overflow:hidden;
       display:flex; flex-direction:column; }
#app { display:flex; flex-direction:column; height:100%; }
</style>
</head>
<body>
<div id="app">
  <h2>{{ strategy?.strategyName || 'Select a strategy...' }}</h2>
  <p v-if="stats">Trades: {{ stats.NumberOfTrades }} | Net Profit: {{ stats.NetProfit }}</p>
</div>
<script>
const { createApp, ref, onMounted } = Vue;

createApp({
  setup() {
    const strategy = ref(null);
    const stats = ref(null);

    function handleMessage(e) {
      const { type, data, theme } = e.data;
      if (type === 'SET_THEME') {
        document.documentElement.setAttribute('data-theme', theme);
      }
      if (type === 'STRATEGY_DATA') {
        strategy.value = data;
        if (!data?.projectName?.trim()) return;
        window.parent.postMessage({
          type: 'GET_STATS',
          params: { resultKey: 'Portfolio', direction: '0', sampleType: '127', plType: '10' }
        }, '*');
      }
      if (type === 'STATS_RESPONSE') {
        stats.value = data.stats;
      }
    }

    onMounted(() => {
      window.addEventListener('message', handleMessage);
    });

    return { strategy, stats };
  }
}).mount('#app');
</script>
</body>
</html>
```

---

## Key Rules & Pitfalls

- **Always validate `STRATEGY_DATA`** before sending requests. The message can arrive with empty/null fields on initial load.
- **`body` must be `overflow:hidden`** — the plugin is in an iframe and should not add outer scrollbars.
- **Use `ResizeObserver`** (not `window.resize`) for canvas charts — the iframe can resize independently. Guard it: `typeof ResizeObserver !== 'undefined'`.
- **Use `nextTick()`** (Vue) before reading canvas/DOM dimensions after a reactive update.
- **Canvas charts need manual redraw** on `SET_THEME` — CSS variables don't affect canvas paint colors.
- **Guard `getContext('2d')`** with `if (!ctx) return;` — defensively, and because jsdom returns `null` (which otherwise hides draw-body errors in headless tests).
- **Helpers used inside draw/watch/MutationObserver callbacks must be setup-scope functions**, not only `return` properties. `return { fmtMoney: (v) => … }` is NOT callable from `drawChart()` — define `const fmtMoney = …` in setup, then return `fmtMoney`. A missing one throws `ReferenceError` and blanks the chart.
- **Destructure every Vue API you use** from `Vue` — a missing one (`reactive`, `watch`, `nextTick`, …) is a `ReferenceError` and a blank page.
- **Embed locales inline** (`INLINE_LOCALES`) instead of `fetch('./locales/xx.json')` — SQX iframes can block relative fetches. Normalize `SET_LANGUAGE` (`es-ES` → `es`, `{language:'es'}` → `es`) and seed from `navigator.language` on mount. Every `t('key')` (including dynamic keys) must exist in every locale, and embedded text must be valid UTF-8 (no mojibake).
- **Don't include jQuery or heavy libraries** — SQX is offline; all assets must be local.
- **`vue.global.prod.js`** is Vue 3 IIFE build. Use `const { createApp, ref, reactive, computed, onMounted, nextTick, watch } = Vue;`.
- **Auto-merged params**: you never need to pass `projectName`/`databankName`/`strategyName` in request params — SQX adds them automatically.
- **Source code formats**: `xml`, `pseudo`, `mq4`, `mq5`, `el`, `pla`, `java`.
- **`plType` affects numeric values** in stats: `'10'`=Money (currency), `'20'`=Percent, `'30'`=Pips.
- **`sampleType`**: `'127'`=Full data, `'10'`=In-Sample, `'20'`=Out-of-Sample. When a backtest has no OOS (`SampleType` never `20`), emulate one from the full orders (see "OOS Emulation Pattern").
- **`direction`**: `'0'`=Both sides, `'1'`=Long only, `'-1'`=Short only.

---

## Performance Score & Letter Grade System

A composite score (0–100) from multiple metrics mapped to letter grades A–F with color-coded display.

### Score normalization pattern

```javascript
function scoreMetric(value, points) {
  // points: [[x, score], ...] e.g. [[1.0,0],[1.3,50],[2.0,100]]
  for (let i = points.length - 1; i >= 0; i--) {
    if (value >= points[i][0]) return points[i][1];
  }
  return 0;
}

const pfScore = scoreMetric(stats.ProfitFactor, [[1.0,0],[1.3,50],[2.0,100]]);
```

### Grade thresholds & CSS

```javascript
function gradeFromScore(score) {
  if (score >= 85) return { grade: 'A', label: 'Excellent' };
  if (score >= 70) return { grade: 'B', label: 'Good' };
  if (score >= 55) return { grade: 'C', label: 'Fair' };
  if (score >= 40) return { grade: 'D', label: 'Weak' };
  return { grade: 'F', label: 'Poor' };
}
```

```css
.grade-A { color: #4caf50; }  .grade-B { color: #8bc34a; }
.grade-C { color: #ffc107; }  .grade-D { color: #ff9800; }
.grade-F { color: #f44336; }
```

### Quality bar with label

```html
<div class="qbar">
  <span class="qbar-label" :data-tip="tip">Profit Factor</span>
  <div class="qbar-track">
    <div class="qbar-fill" :style="{width: pfScore+'%', background: fillColor}"></div>
  </div>
  <span class="qbar-value" :class="'grade-' + grade">{{ pf.toFixed(2) }}</span>
</div>
```

```css
.qbar { display:flex; align-items:center; gap:8px; margin:4px 0; }
.qbar-label { width:110px; font-size:12px; cursor:help; border-bottom:1px dotted var(--text-muted); }
.qbar-track { flex:1; height:8px; background:var(--bg-surface); border-radius:4px; overflow:hidden; }
.qbar-fill { height:100%; border-radius:4px; transition:width .4s; }
.qbar-value { width:55px; text-align:right; font-size:12px; font-weight:600; }
```

---

## R-Multiple Trade Classification

Classify every trade by how many units of risk (R) it earned or lost. Uses the average loss of the strategy as the R-unit proxy.

### Standard R-multiple buckets

| Bucket | R range | Label |
|--------|---------|-------|
| Home Run | >3.0R | Best trades, rare |
| Good Win | 1.0R to 3.0R | Solid winners |
| Small Win | 0R to 1.0R | Marginal winners |
| Small Loss | -1.0R to 0R | Small giveback |
| Bad Loss | -3.0R to -1.0R | Significant damage |
| Disaster | <-3.0R | Worst outliers |

### Implementation

```javascript
const avgLoss = Math.abs(stats.GrossLoss / stats.NumberOfLosses);
const rMultiple = trade.ProfitLoss / avgLoss;

function bucketFromR(r) {
  if (r > 3.0) return { key: 'homeRun', label: 'Home Run', color: '#2e7d32' };
  if (r > 1.0) return { key: 'goodWin', label: 'Good Win', color: '#4caf50' };
  if (r > 0)   return { key: 'smallWin', label: 'Small Win', color: '#a5d6a7' };
  if (r > -1.0) return { key: 'smallLoss', label: 'Small Loss', color: '#ef9a9a' };
  if (r > -3.0) return { key: 'badLoss', label: 'Bad Loss', color: '#f44336' };
  return { key: 'disaster', label: 'Disaster', color: '#b71c1c' };
}
```

### Stacked horizontal bar (pure CSS)

```html
<div class="stacked-bar">
  <div v-for="b in buckets" :key="b.key"
    :style="{width: b.pct+'%', background: b.color, opacity: 0.7}"
    :title="b.label + ': ' + b.count + ' trades'">
  </div>
</div>
```
```css
.stacked-bar { display:flex; height:16px; border-radius:8px; overflow:hidden; }
.stacked-bar > div { transition:width .4s; min-width:2px; }
```

---

## Canvas Chart Patterns

All canvas chart helpers use a `ResizeObserver` for responsiveness and a `draw()` function called on mount, resize, and theme change.

### Standard canvas setup

```javascript
function setupCanvas(canvas) {
  const rect = canvas.parentElement.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  canvas.width = rect.width * dpr;
  canvas.height = rect.height * dpr;
  canvas.style.width = rect.width + 'px';
  canvas.style.height = rect.height + 'px';
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  return { ctx, w: rect.width, h: rect.height };
}

// Usage in Vue:
onMounted(() => {
  drawChart();
  const ro = new ResizeObserver(() => drawChart());
  ro.observe(canvasRef.value);
});
```

### Equity curve with drawdown fill

```javascript
function drawEquityCurve(ctx, w, h, equity, theme) {
  const pad = { top: 10, right: 10, bottom: 20, left: 55 };
  const cw = w - pad.left - pad.right;
  const ch = h - pad.top - pad.bottom;
  const min = Math.min(...equity);
  const max = Math.max(...equity);
  const range = max - min || 1;

  // Grid lines
  ctx.strokeStyle = theme === 'dark' ? '#333' : '#eee';
  ctx.lineWidth = 0.5;
  for (let i = 0; i <= 4; i++) {
    const y = pad.top + (ch / 4) * i;
    ctx.beginPath(); ctx.moveTo(pad.left, y); ctx.lineTo(w - pad.right, y); ctx.stroke();
  }

  // Drawdown fill (area below running peak)
  let peak = equity[0];
  ctx.beginPath();
  ctx.moveTo(pad.left, pad.top + ch);
  equity.forEach((v, i) => {
    const x = pad.left + (i / (equity.length - 1)) * cw;
    const y = pad.top + ch - ((v - min) / range) * ch;
    if (v > peak) peak = v;
    const ddY = pad.top + ch - ((peak - min) / range) * ch;
    ctx.lineTo(x, ddY);
  });
  ctx.lineTo(pad.left + cw, pad.top + ch);
  ctx.closePath();
  ctx.fillStyle = 'rgba(244,67,54,0.12)';
  ctx.fill();

  // Equity line
  ctx.beginPath();
  equity.forEach((v, i) => {
    const x = pad.left + (i / (equity.length - 1)) * cw;
    const y = pad.top + ch - ((v - min) / range) * ch;
    i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  });
  ctx.strokeStyle = '#2196f3';
  ctx.lineWidth = 1.5;
  ctx.stroke();
}
```

### Bar chart with rounded corners (canvas)

```javascript
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x, y + h);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
  ctx.fill();
}

// Usage for monthly bars:
bars.forEach((bar, i) => {
  const x = pad.left + (i / bars.length) * cw + gap / 2;
  const bw = (cw / bars.length) - gap;
  const bh = (bar.value / maxValue) * ch;
  ctx.fillStyle = bar.value >= 0 ? '#4caf50' : '#f44336';
  roundRect(ctx, x, pad.top + ch - bh, bw, bh, 2);
});
```

### Key canvas rules
- Always use `devicePixelRatio` for sharp rendering on HiDPI screens.
- Call `draw()` on `SET_THEME` (CSS variables don't affect canvas paint colors).
- Use `ResizeObserver` not `window.resize` (iframe resizes independently).
- Use `nextTick()` in Vue before reading canvas dimensions after reactive updates.
- Pre-compute data outside `draw()`, pass it in — keep the draw function pure.

---

## Calendar Heatmap (Weekly P&L)

Grid layout: months as rows, weeks 1–5 as columns. Each cell shows the net P&L for trades closed in that (month, week) pair. Color intensity is data-driven using `color-mix()` CSS function.

### Data structure

```javascript
function buildWeeklyPL(orders) {
  const map = {};
  orders.forEach(o => {
    const d = new Date(o.CloseTime);
    const month = d.getMonth(); // 0-11
    // Week-of-month: 0-indexed
    const week = Math.floor((d.getDate() - 1) / 7);
    const key = month + '-' + week;
    map[key] = (map[key] || 0) + o.ProfitLoss;
  });
  return map; // { '0-0': 123.45, '0-1': -67.80, ... }
}
```

### Cell color with normalized opacity

```javascript
const absValues = Object.values(weeklyPL).map(Math.abs);
const maxAbs = Math.max(...absValues) || 1;

function cellStyle(pl) {
  if (!pl) return 'background: var(--bg-surface)';
  const intensity = Math.min(Math.abs(pl) / maxAbs, 1);
  const pct = 10 + Math.round(intensity * 60); // 10%–70% opacity
  const color = pl >= 0 ? `rgba(76,175,80,${pct/100})` : `rgba(244,67,54,${pct/100})`;
  return `background: ${color}`;
}
```

Or with `color-mix()` for fewer paint layers:

```css
.cell-positive { background: color-mix(in srgb, #4caf50 var(--intensity, 10%), transparent); }
.cell-negative { background: color-mix(in srgb, #f44336 var(--intensity, 10%), transparent); }
```

```javascript
// Set CSS variable for intensity:
cell.style.setProperty('--intensity', (10 + pct * 60) + '%');
```

### Compact number formatting

```javascript
function fmtShort(n) {
  const abs = Math.abs(n);
  if (abs >= 1e6) return (n / 1e6).toFixed(1) + 'M';
  if (abs >= 1e3) return (n / 1e3).toFixed(1) + 'K';
  return n.toFixed(0);
}
```

### Color legend

```html
<div class="legend">
  <span>Low</span>
  <span v-for="s in [10,25,40,55,70]" :key="s"
    :style="{background: 'rgba(76,175,80,'+s/100+')', width:'12px', height:'12px', display:'inline-block', borderRadius:'2px'}">
  </span>
  <span>High</span>
</div>
```

---

## Grid Layout & Stacking Context

Use CSS grid for 2×2 chart/table layouts. Collapse to single column on narrow viewports.

### Standard grid pattern

```css
.grid-2x2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  margin: 16px 0;
}

@media (max-width: 800px) {
  .grid-2x2 {
    grid-template-columns: 1fr;
  }
}
```

### Z-index containment for grid items

Grid items create a new stacking context. If an item has `position: relative` with children that need to overlap (e.g., tooltips, table headers), the overlap is clipped to the grid cell. **Never use `position: sticky` inside grid items** — sticky only works within the grid cell, not the full viewport, and creates overlap artifacts.

```css
.section {
  position: relative;
  isolation: isolate; /* Contain z-index within this section */
}

/* Grid cells that contain canvas charts need a defined height */
.grid-2x2 .chart-cell {
  min-height: 160px;
}
```

### Tables inside grid items

```css
.grid-2x2 .table-wrap {
  overflow-y: auto;
  max-height: 300px;
  border: 1px solid var(--border-color);
  border-radius: 6px;
}

.grid-2x2 table {
  width: 100%;
  border-collapse: collapse;
  font-size: 12px;
}

.grid-2x2 th {
  background: var(--bg-surface);
  /* Do NOT use position: sticky in grid — use a simple header instead */
  text-align: left;
  padding: 6px 8px;
  border-bottom: 1px solid var(--border-color);
}

.grid-2x2 td {
  padding: 4px 8px;
  border-bottom: 1px solid var(--border-color);
}
```

---

## Locale Interpolation Pattern

Locale strings support `{var}` placeholders replaced at runtime:

```javascript
function t(key, vars) {
  let str = locale[key] || fallback[key] || key;
  if (vars) {
    Object.keys(vars).forEach(k => {
      str = str.replace(new RegExp('\\{' + k + '\\}', 'g'), vars[k]);
    });
  }
  return str;
}
```

### Locale file usage

```json
{
  "netProfit": "Net Profit: {value}",
  "tradesCount": "{count} trades total",
  "summaryLine": "Strategy earned {profit} over {trades} trades with {winPct}% win rate."
}
```

```javascript
t('summaryLine', { profit: '$1,234', trades: 50, winPct: 62 })
// → "Strategy earned $1,234 over 50 trades with 62% win rate."
```

### Render HTML locale keys

```javascript
function tHtml(key, vars) {
  return t(key, vars); // Render with v-html for bold/br tags
}
```

```html
<div class="disclaimer" v-html="tHtml('disclaimerHtml')"></div>
```

---

## T-Test for Edge Significance

Determine whether a strategy's average trade is statistically different from zero (i.e., has real edge).

```javascript
function tTest(trades) {
  const n = trades.length;
  if (n < 2) return null;
  const mean = trades.reduce((a, b) => a + b, 0) / n;
  const variance = trades.reduce((sum, v) => sum + (v - mean) ** 2, 0) / (n - 1);
  const se = Math.sqrt(variance / n);
  const tStat = mean / se;
  // Approximate p-value from t-statistic (normal approximation for large n)
  const z = Math.abs(tStat);
  const pValue = 2 * (1 - normalCDF(z));
  return { tStat, pValue, significant: pValue < 0.05, mean, se };
}

// Standard normal CDF approximation (Hastings)
function normalCDF(x) {
  const a1 = 0.254829592, a2 = -0.284496736, a3 = 1.421413741;
  const a4 = -1.453152027, a5 = 1.061405429, p = 0.3275911;
  const sign = x < 0 ? -1 : 1;
  x = Math.abs(x) / Math.sqrt(2);
  const t = 1 / (1 + p * x);
  const y = 1 - (((((a5 * t + a4) * t) + a3) * t + a2) * t + a1) * t * Math.exp(-x * x);
  return 0.5 * (1 + sign * y);
}
```

### Display

```javascript
// Result interpretation
if (result.pValue < 0.01) label = 'Highly significant (p<0.01)';
else if (result.pValue < 0.05) label = 'Significant (p<0.05)';
else if (result.pValue < 0.10) label = 'Weak significance (p<0.10)';
else label = 'Not significant (p≥0.10)';
```

---

## Drawdown Period Detection

Walk the equity curve to find every drawdown (peak-to-trough), not just the maximum.

```javascript
function findDrawdowns(equity) {
  const dds = [];
  let peak = equity[0], peakIdx = 0;
  let trough = equity[0], troughIdx = 0;

  for (let i = 1; i < equity.length; i++) {
    if (equity[i] > peak) {
      // Previous drawdown ends here
      if (trough < peak) {
        dds.push({
          startIdx: peakIdx,
          endIdx: troughIdx,
          depth: peak - trough,
          depthPct: (peak - trough) / peak * 100,
          duration: troughIdx - peakIdx
        });
      }
      peak = equity[i];
      peakIdx = i;
      trough = peak;
      troughIdx = i;
    } else if (equity[i] < trough) {
      trough = equity[i];
      troughIdx = i;
    }
  }
  // Close any open drawdown at end
  if (trough < peak) {
    dds.push({
      startIdx: peakIdx,
      endIdx: troughIdx,
      depth: peak - trough,
      depthPct: (peak - trough) / peak * 100,
      duration: troughIdx - peakIdx
    });
  }
  // Sort by depth descending, keep top N
  return dds.sort((a, b) => b.depth - a.depth);
}
```

---

## OOS Emulation Pattern

When a backtest has **no Out-of-Sample period** (every order has `SampleType === 127`), any IS/OOS comparison can be **emulated from the full order history** instead of showing an empty state. Proven in `Session Decomposer` and `OOSDegradationScorecard`.

### Detect real OOS

```javascript
const hasRealOOS = orders.some(o => o.SampleType === 20);
```

### Emulation modes (offer a selector)

1. **Chronological walk-forward** — split the sorted trades into K folds; the last fold is OOS, everything before is IS. Also show a per-fold table (IS/OOS P&L, PF, score, grade) to see decay fold-over-fold.
2. **Random split (Monte Carlo)** — shuffle the order objects, take `isPct%` (50–85) as IS and the rest as OOS, repeat N times (20–500). Report the score distribution (median / best / worst / % A-B splits) and use the split closest to the median in the main display.
3. **Random date ranges** — pick random contiguous blocks of the timeline as OOS (10–50% of trades), same distribution treatment.
4. **Key market periods** — predefined regime windows as OOS, everything else as IS. Windows: COVID crash (2020-02-20 → 2020-04-30), COVID recovery (2020), 2008 crisis, CHF shock 2015, EU debt crisis 2011, 2018 volatility, 2022 inflation, 2023 rate shock. Show a regimes table (OOS trades, P&L, PF, score, grade) and let the user pick which regime to grade.
5. **Key ranges** — split by year or N equal segments; the last segment is OOS.

### Building stats from orders

`computeStatsFromOrders(orders)` rebuilds the SQX stats shape from per-trade data: NumberOfTrades, NetProfit, ProfitFactor, WinningPct, RExpectancy, PctDrawdown (peak-to-trough %), ReturnDDRatio, Sharpe (mean/std·√252), Stability (R² of cumulative equity vs linear fit), SQN (mean/std·√n), AvgProfitByMonth, Symmetry. Use it so the existing scorecard logic works unchanged on emulated splits.

### Always label it as a stress test

- Show a banner: "**Emulated Out-of-Sample** — not a true out-of-sample result."
- Append a disclaimer sentence naming the limitation.
- Keep a **sample-adequacy** warning (strong/sufficient/weak/inadequate by OOS trade count).

---

## Debug System

A simple debug panel that captures logs and can be toggled open. Keeps console output visible in the iframe during development.

```javascript
const debugLogs = ref([]);
const showDebug = ref(false);

function dbg(...args) {
  const msg = args.map(a => typeof a === 'object' ? JSON.stringify(a, null, 1) : String(a)).join(' ');
  debugLogs.value.push({ time: new Date().toISOString().slice(11,19), msg });
  console.log(...args);
}
```

```html
<div v-if="showDebug" class="debug-panel">
  <div v-for="log in debugLogs" :key="log.time" class="debug-line">
    <span class="debug-time">{{ log.time }}</span>
    <span class="debug-msg">{{ log.msg }}</span>
  </div>
</div>
<button @click="showDebug = !showDebug" class="debug-toggle">Debug</button>
```

```css
.debug-panel {
  position: fixed; bottom: 0; right: 0; width: 400px; max-height: 200px;
  background: #1e1e1e; color: #0f0; font-family: monospace; font-size: 11px;
  overflow-y: auto; z-index: 9999; padding: 8px; border-radius: 6px 0 0 0;
}
.debug-line { white-space: pre-wrap; word-break: break-all; }
.debug-time { color: #888; margin-right: 8px; }
.debug-toggle { position: fixed; bottom: 4px; right: 4px; z-index: 9999; }
```

---

## Data Processing Patterns

### Pivot table from orders

Group orders by a key (e.g., symbol, hour, day-of-week) and aggregate P&L, count, win rate:

```javascript
function pivot(orders, keyFn) {
  const map = {};
  orders.forEach(o => {
    const k = keyFn(o);
    if (!map[k]) map[k] = { key: k, count: 0, wins: 0, pl: 0, grossPL: 0 };
    map[k].count++;
    map[k].pl += o.ProfitLoss;
    map[k].grossPL += Math.abs(o.ProfitLoss);
    if (o.ProfitLoss > 0) map[k].wins++;
  });
  return Object.values(map).map(g => ({
    ...g,
    winRate: g.count > 0 ? (g.wins / g.count * 100) : 0,
    avgPL: g.count > 0 ? (g.pl / g.count) : 0
  })).sort((a, b) => b.pl - a.pl);
}

// Examples:
const bySymbol = pivot(orders, o => o.Symbol);
const byHour = pivot(orders, o => new Date(o.CloseTime).getHours());
const byDow = pivot(orders, o => new Date(o.CloseTime).getDay());
```

### Top winners / losers with Pareto concentration

```javascript
function topWinners(orders, n = 3) {
  return orders.filter(o => o.ProfitLoss > 0)
    .sort((a, b) => b.ProfitLoss - a.ProfitLoss)
    .slice(0, n);
}

function topLosers(orders, n = 3) {
  return orders.filter(o => o.ProfitLoss < 0)
    .sort((a, b) => a.ProfitLoss - b.ProfitLoss)
    .slice(0, n);
}

function paretoPct(topOrders, allOrders) {
  const topPL = topOrders.reduce((s, o) => s + o.ProfitLoss, 0);
  const totalPL = allOrders.reduce((s, o) => s + o.ProfitLoss, 0);
  return totalPL > 0 ? (topPL / totalPL * 100) : 0; // % of net profit from top trades
}
```

### Equity curve from orders

```javascript
function buildEquity(orders) {
  const sorted = [...orders].sort((a, b) => a.CloseTime - b.CloseTime);
  let balance = 0;
  return sorted.map(o => {
    balance += o.ProfitLoss;
    return { trade: o.NumberOfTrade, balance, pl: o.ProfitLoss };
  });
}
```

---

## Tooltips & Explaining Metrics to Users

SQX users range from beginners to professional quants. Most stats fields (`SQN`, `RExpectancy`, `Stability`, `ZScore`, `Calmar`, etc.) mean nothing without context. **Every non-obvious metric shown in a plugin should have a tooltip** that answers three questions in one or two short sentences:

1. **What it is** — one-line definition in plain language
2. **How to read it** — what counts as good / ok / bad, with concrete numbers
3. **Why it matters** — what decision it helps the user make

### Implementation pattern (pure CSS, no libraries)

```html
<span class="metric" data-tip="Profit Factor: gross profit ÷ gross loss.
Good: >1.5 · OK: 1.2–1.5 · Weak: <1.2.
Tells you how much you win per $1 lost.">
  Profit Factor: 1.87
</span>
```

```css
.metric { position: relative; cursor: help; border-bottom: 1px dotted var(--text-muted); }
.metric:hover::after {
  content: attr(data-tip);
  position: absolute;
  left: 0; top: 100%;
  margin-top: 6px;
  white-space: pre-line;   /* keep line breaks from the attribute */
  background: var(--bg-surface-2, #2f3033);
  color: var(--text-main);
  border: 1px solid var(--border-color);
  padding: 8px 10px;
  border-radius: 6px;
  font-size: 12px;
  max-width: 280px;
  z-index: 100;
  box-shadow: 0 4px 12px rgba(0,0,0,0.25);
  pointer-events: none;
}
```

**Rules:**
- Use `white-space: pre-line` so `\n` in `data-tip` renders as real line breaks.
- Put tooltips on anything derived (scores, grades, composites) AND on any raw metric a non-trader wouldn't recognize on sight.
- Keep tooltips to ≤3 short lines. If more is needed, the metric is too complex for a tooltip — add a help panel instead.
- Use thresholds consistent with the rest of the plugin. If your Profit Factor "good" starts at 1.3, don't write 1.5 in the tooltip.
- Never quote copyrighted definitions — write your own plain-language version.

### Ready-to-use tooltip copy for common metrics

| Metric | Plain tooltip text |
|---|---|
| `ProfitFactor` | Gross profit ÷ gross loss. Good: >1.5 · OK: 1.2–1.5 · Weak: <1.2. How much you win per $1 lost. |
| `SQN` | System Quality Number (Van Tharp). >2.5 tradeable, >3.5 excellent, >5 exceptional. Rewards high expectancy + many trades. |
| `Stability` | How straight the equity curve is. 1.0 = perfect line, <0.7 = bumpy. Higher means returns are spread evenly, not from a few lucky trades. |
| `RExpectancy` | Average profit per trade measured in units of risk (R). 0.3R is solid, 0.5R+ is great. Tells you what you make per unit risked. |
| `ReturnDDRatio` | Net profit ÷ max drawdown. >3 is healthy, >5 is strong. How much reward you got per unit of pain. |
| `CalmarRatio` | Annual return ÷ max drawdown. >1 decent, >3 excellent. Same idea as Return/DD but annualized. |
| `SharpeRatio` | Risk-adjusted return. >1 acceptable, >2 good, >3 excellent. Penalizes volatility in returns. |
| `MaxDD` / `PctDrawdown` | Worst peak-to-valley loss. The realistic pain you must survive to trade this system live. |
| `Symmetry` | How balanced long and short sides are. 1.0 = perfectly symmetric, 0 = one-sided. One-sided strategies depend on a single market regime. |
| `ZScore` / `ZProbability` | Whether wins and losses cluster (streaky) or alternate randomly. Large |Z| with high probability means non-random streaks — investigate before trusting. |
| `Exposure` | % of time money is in the market. Low exposure + high return is efficient; high exposure means more market risk. |
| `MaxConsecLoss` | Longest losing streak observed. You must be psychologically and financially prepared for at least this many losses in a row. |
| `DegreesOfFreedom` | Roughly: trades minus parameters. Low values mean the strategy has too few trades to justify its complexity — overfitting risk. |

### Practical examples of user-friendly metric displays

**Example 1 — Raw stat with inline tooltip**

```html
<div class="stat">
  <span class="label" data-tip="Profit Factor: gross profit ÷ gross loss.
Good: >1.5 · OK: 1.2–1.5 · Weak: <1.2.
Higher = more won per $1 lost.">Profit Factor</span>
  <span class="value">1.87</span>
</div>
```

**Example 2 — Composite score with breakdown in tooltip**

```javascript
const tip =
  `Robustness: weighted average of 6 pillars.\n` +
  `Profitability ${pScores.profit} · Risk ${pScores.risk} · Consistency ${pScores.consistency}\n` +
  `85+ A · 70+ B · 55+ C · 40+ D`;
```
```html
<div class="big-score" :data-tip="tip">87</div>
```

**Example 3 — Threshold-aware tooltip that reuses your CONFIG**

Instead of hard-coding tooltip thresholds, build them from the same normalization points used for scoring, so the two can never drift apart:

```javascript
function tooltipFor(label, points, desc) {
  // points: [[x,score],...]  e.g. [[1.0,0],[1.3,50],[2.0,100]]
  const weak = points[0][0], ok = points[1][0], good = points[2][0];
  return `${label}\n${desc}\nWeak: <${weak} · OK: ${ok} · Good: ${good}+`;
}

const pfTip = tooltipFor(
  'Profit Factor',
  [[1.0, 0], [1.3, 50], [2.0, 100]],
  'Gross profit ÷ gross loss.'
);
```

**Example 4 — Pillar row with per-input tooltips (for scorecards)**

```html
<div class="pillar">
  <div class="pillar-name" :data-tip="'Profitability\nHow much this system earns per trade and per risk unit.\nInputs: ProfitFactor, RExpectancy.'">
    Profitability
  </div>
  <div class="bar-track"><div class="bar-fill" :style="{width: score+'%'}"></div></div>
  <span class="inp" :data-tip="pfTip">PF {{ pf }}</span>
  <span class="inp" :data-tip="rexpTip">RExp {{ rexp }}</span>
</div>
```

**Example 5 — Help icon pattern for long explanations**

For anything that won't fit in 3 lines, show a small `(?)` circle that opens a help panel instead of cramming the tooltip:

```html
<h3>Robustness Score
  <button class="help-btn" @click="showHelp = !showHelp">?</button>
</h3>
<div v-if="showHelp" class="help-panel">
  <p>This score combines 6 pillars that together describe whether a strategy
     is likely to survive live trading...</p>
</div>
```

### Accessibility & UX notes

- Add a `title` attribute as fallback for touch devices: `title="..." data-tip="..."`.
- Keep tooltip text in a single place (a `TOOLTIPS` object) so you can later translate it via `SET_LANGUAGE` without hunting through markup.
- Don't put tooltips on decorative elements — they become noise.
- Dark mode: make sure `--bg-surface-2` and `--border-color` give the tooltip enough contrast against both themes.

---

## Disclaimer (Required)

Every ResultsPlugin that displays stats, risk metrics, simulations, scores, grades, or any interpretation of trading performance **must include a disclaimer at the bottom** of the UI. This is already the convention across the existing plugins — `Prop analytics` and `Prop Monte Carlo` both render one via a `disclaimerHtml` locale key, and new plugins must match.

### Why
Plugins are read by traders evaluating real strategies, sometimes for live deployment on prop-firm accounts. Statistical scores, Monte Carlo simulations, robustness grades, and any "good/bad" interpretation can be mistaken for financial advice. The disclaimer makes it explicit that the plugin is an analysis tool based on historical data, not a recommendation.

### Standard disclaimer text (English)

Use this wording verbatim as the baseline — it matches what `Prop analytics` and `Prop Monte Carlo` already use, so plugins stay consistent:

> This analysis is provided strictly for informational and educational purposes within StrategyQuant X. It does not constitute financial, investment, or trading advice. All results, including backtests and simulations, are based on historical data and hypothetical performance, which may not reflect future market conditions. Past performance is not indicative of future results. Trading involves substantial risk, and you should conduct your own independent research and consult a licensed financial advisor before making any investment or trading decisions. **This tool utilizes statistical math based on historical sequences; actual market execution may vary significantly.**

If your plugin does something unusual (Monte Carlo, ML, optimization, discretionary suggestions), append one extra sentence naming the specific caveat — don't replace the baseline text.

### Standard CSS (copy as-is)

This is the exact `.disclaimer` style used by the existing plugins. Reuse it so visual consistency across the Results tab is preserved.

```css
.disclaimer {
  margin-top: 20px;
  padding-top: 15px;
  border-top: 1px solid var(--border-color);
  font-size: 11px;
  color: var(--text-muted);
  line-height: 1.5;
  text-align: justify;
  flex-shrink: 0;
}
```

Notes:
- `flex-shrink: 0` keeps the disclaimer visible when the plugin uses a flex column layout (which it should — see the Vue 3 template).
- `border-top` + muted color makes it read as footer content, not body content.
- Do **not** put the disclaimer inside a scrollable region — it must always be visible.

### Placement

The disclaimer must be the **last element inside `#app`**, after all content. In the standard flex-column layout:

```
┌─────────────────────────┐
│ header                  │  flex-shrink: 0
├─────────────────────────┤
│                         │
│ main content (scrolls)  │  flex: 1
│                         │
├─────────────────────────┤
│ disclaimer              │  flex-shrink: 0
└─────────────────────────┘
```

### i18n pattern (match existing plugins)

The existing plugins store the disclaimer in each locale file under the key `disclaimerHtml` and render it with `v-html` so `<strong>` / `<br>` tags work:

```json
// locales/en.json
{
  "disclaimerHtml": "This analysis is provided strictly for informational..."
}
```

```html
<!-- Vue 3 -->
<div class="disclaimer" v-html="tHtml('disclaimerHtml')"></div>
```

For plugins without i18n, inline it directly:

```html
<div class="disclaimer">
  This analysis is provided strictly for informational and educational purposes
  within StrategyQuant X. It does not constitute financial, investment, or trading
  advice. All results are based on historical data and hypothetical performance,
  which may not reflect future market conditions. Past performance is not indicative
  of future results. Trading involves substantial risk, and you should conduct your
  own independent research before making any investment or trading decisions.
  <strong>This tool utilizes statistical math based on historical sequences; actual
  market execution may vary significantly.</strong>
</div>
```

### Checklist when reviewing a plugin
- [ ] `.disclaimer` element exists and is the last child of `#app`
- [ ] Uses the standard CSS block above (border-top, 11px, muted, justified)
- [ ] Visible without scrolling in the default iframe size
- [ ] Text covers: informational/educational purpose, not advice, historical/hypothetical data, past performance caveat, substantial risk, consult advisor
- [ ] If plugin runs simulations or produces scores/grades, adds one extra sentence naming that specific limitation
- [ ] If the plugin is localized, `disclaimerHtml` key exists in every `locales/*.json` file

### Reference plugins
- `Prop analytics/index.html:410` — CSS definition
- `Prop analytics/index.html:909` — markup with `v-html="tHtml('disclaimerHtml')"`
- `Prop analytics/locales/en.json` → `disclaimerHtml` — reference wording
- `Prop Monte Carlo/index.html:392` + `:518` — same pattern

---

## Existing Plugin Examples

| Plugin | Tech | Features |
|--------|------|---------|
| `Prop analytics/` | Vue 3 | Stats dashboard, metric cards, CSS var theming, responsive layout |
| `Prop Monte Carlo/` | Vue 3 + Canvas | Simulation with user params, canvas chart, locale loading, orders processing |
| `CustomPlugin/` | Vanilla JS | Full API reference + live demo of all message types |
| `RobustnessScorecard/` | Vue 3 | Weighted 6-pillar robustness score (0–100) with letter grade, pillar bars, hover tooltips with plain-language metric explanations, multi-direction `GET_STATS` (both/long/short) for symmetry analysis, centralized `TOOLTIPS` object for easy i18n |
| `2026 Performance Detail/` | Vue 3 + Canvas | Composite performance grade A-F, R-multiple trade classification, equity curve with drawdown fill, monthly bar chart, rolling win rate/streak charts, calendar heatmap, 12 pivot tables (day/hour/direction/symbols/close reason/duration/profit distribution), top winners/losers with Pareto concentration, drawdown periods, T-Test, 2x2 grid layout, i18n en+es inline (`INLINE_LOCALES`), debug system, tooltips on every metric |
| `Session Decomposer/` | Vue 3 | Session decomposition (Asia/London/Overlap/NY/Off-hours) by broker TZ, Mann-Whitney pairwise significance, hour×day heatmap, session filter simulator, OOS emulation (chronological walk-forward, random Monte Carlo, random date ranges, key market periods COVID/2008/CHF/2011/2018/2022/2023, period ranges), inline locales en+es, robust `SET_LANGUAGE` normalization + `navigator.language` fallback |
| `OOSDegradationScorecard/` | Vue 3 + Canvas | IS↔OOS degradation grade A-F (10 metrics, weighted retention + sign-flip override), OOS sample adequacy banner, permutation-test significance (IS vs OOS), bootstrap grade confidence (P5/median/P95 + A-F distribution), equity-curve overlay, metric radar, degradation by symbol/direction, annual edge table, 5 OOS emulation modes, inline locales en+es (`INLINE_LOCALES`, no fetch), `getContext` guard + `ResizeObserver` guard |
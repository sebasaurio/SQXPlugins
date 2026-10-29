---
name: sqx-plugin-scaffold
description: Create a new StrategyQuant X ResultsPlugin folder with a vanilla-JS index.html skeleton, theme handling, PostMessage wiring, tooltips, and the mandatory disclaimer. Use when the user asks to scaffold/create/start a new SQX plugin without specifying Vue.
---

# sqx-plugin-scaffold

Create a new SQX ResultsPlugin (vanilla JS) at `user/extend/ResultsPlugins/<PluginName>/index.html`.

## Inputs needed

Ask the user (one round, via AskUserQuestion if missing):
1. **Plugin name** — folder name, PascalCase or with spaces (e.g. `Trade Heatmap`).
2. **Primary purpose** — one line. Used as the `<title>` and the header `<h2>` default text.
3. **Initial data needed** — pick one or more: `STATS`, `ORDERS`, `LAST_SETTINGS_XML`, `SOURCE_CODE`, `SYMBOL_INFO`. Default: `STATS`.

Skip the question if the user already gave the info in their prompt.

## Steps

1. **Verify destination** — confirm `user/extend/ResultsPlugins/` is the cwd (or adjust the path). If a folder with that name already exists, stop and ask whether to overwrite or pick a different name.
2. **Create folder** `<PluginName>/` and `<PluginName>/index.html`.
3. **Write the template below**, substituting:
   - `__TITLE__` → plugin name
   - `__PURPOSE__` → one-line purpose
   - `__REQUESTS__` → only the GET_* request blocks the user selected
   - `__RESPONSE_HANDLERS__` → only the matching response handlers
4. **Print next steps**: restart SQX or click the reload icon in the Results tab; remind the user of the Pro=3 / Ultimate=∞ plugin cap.

## Template (write this verbatim, with substitutions)

```html
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>__TITLE__</title>
<style>
:root {
  --bg-body: #ffffff;
  --bg-surface: #f8f8f8;
  --bg-surface-2: #eeeeee;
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
  --bg-surface-2: #3a3a3a;
  --text-main: #e0e0e0;
  --text-muted: #aaaaaa;
  --border-color: #444444;
  --primary: #337ab7;
  --primary-hover: #4090d0;
  --success: #5cb85c;
  --danger: #d9534f;
}
*, *::before, *::after { box-sizing: border-box; }
body {
  margin: 0;
  padding: 20px;
  background: var(--bg-body);
  color: var(--text-main);
  font-family: "Open Sans", Helvetica, Arial, sans-serif;
  font-size: 14px;
  height: 100vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}
#app { display: flex; flex-direction: column; height: 100%; }
header { flex-shrink: 0; margin-bottom: 16px; }
main { flex: 1; overflow: auto; }
.metric { position: relative; cursor: help; border-bottom: 1px dotted var(--text-muted); }
.metric:hover::after {
  content: attr(data-tip);
  position: absolute; left: 0; top: 100%; margin-top: 6px;
  white-space: pre-line;
  background: var(--bg-surface-2); color: var(--text-main);
  border: 1px solid var(--border-color);
  padding: 8px 10px; border-radius: 6px;
  font-size: 12px; max-width: 280px; z-index: 100;
  box-shadow: 0 4px 12px rgba(0,0,0,0.25);
  pointer-events: none;
}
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
</style>
</head>
<body>
<div id="app">
  <header>
    <h2 id="title">__PURPOSE__ — select a strategy…</h2>
  </header>
  <main id="content"></main>
  <div class="disclaimer">
    This analysis is provided strictly for informational and educational purposes
    within StrategyQuant X. It does not constitute financial, investment, or trading
    advice. All results, including backtests and simulations, are based on historical
    data and hypothetical performance, which may not reflect future market conditions.
    Past performance is not indicative of future results. Trading involves substantial
    risk, and you should conduct your own independent research and consult a licensed
    financial advisor before making any investment or trading decisions.
    <strong>This tool utilizes statistical math based on historical sequences; actual
    market execution may vary significantly.</strong>
  </div>
</div>

<script>
'use strict';

let strategy = null;

function isValidStrategy(d) {
  return d?.projectName?.trim() && d?.databankName?.trim() && d?.strategyName?.trim();
}

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme === 'dark' ? 'dark' : 'light');
  // If you draw on a <canvas>, redraw here — CSS vars don't reach canvas paint.
}

function requestData() {
  if (!isValidStrategy(strategy)) return;
  __REQUESTS__
}

function renderStats(stats) {
  const $c = document.getElementById('content');
  $c.innerHTML = `
    <div>
      <span class="metric" data-tip="Total trades the strategy executed in the selected sample.">Trades</span>:
      <strong>${stats.NumberOfTrades ?? '—'}</strong>
    </div>
    <div>
      <span class="metric" data-tip="Profit Factor: gross profit ÷ gross loss.
Good: >1.5 · OK: 1.2–1.5 · Weak: <1.2.
How much you win per $1 lost.">Profit Factor</span>:
      <strong>${(stats.ProfitFactor ?? 0).toFixed(2)}</strong>
    </div>
    <div>
      <span class="metric" data-tip="Worst peak-to-valley equity loss observed in the backtest.">Max Drawdown</span>:
      <strong>${(stats.Drawdown ?? 0).toFixed(2)}</strong>
    </div>
  `;
}

window.addEventListener('message', (e) => {
  const { type, data, theme } = e.data || {};

  if (type === 'SET_THEME') {
    applyTheme(theme);
    return;
  }

  if (type === 'SET_LANGUAGE') {
    // Optional: react to language change. event.data.language / event.data.data.
    // Normalize the code ('es-ES' → 'es', {language:'es'} → 'es') and seed from
    // navigator.language on load — see /sqx-plugin-i18n. Prefer embedded locales
    // over fetch(); SQX iframes can block relative fetches.
    return;
  }

  if (type === 'STRATEGY_DATA') {
    if (!isValidStrategy(data)) return;
    strategy = data;
    document.getElementById('title').textContent = data.strategyName;
    requestData();
    return;
  }

__RESPONSE_HANDLERS__
});

document.addEventListener('DOMContentLoaded', () => {
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  applyTheme(prefersDark ? 'dark' : 'light');
});
</script>
</body>
</html>
```

## Request / handler snippets (substitute by selection)

For each chosen data type, drop in the matching `__REQUESTS__` block and the matching `__RESPONSE_HANDLERS__` block. Compose them; do not include unused ones.

**STATS**

```javascript
// in requestData():
window.parent.postMessage({
  type: 'GET_STATS',
  params: { resultKey: 'Portfolio', direction: '0', sampleType: '127', plType: '10' }
}, '*');
```
```javascript
// in message handler:
if (type === 'STATS_RESPONSE') {
  renderStats(data.stats);
  return;
}
```

**ORDERS**

```javascript
window.parent.postMessage({
  type: 'GET_ORDERS',
  params: { resultKey: 'Portfolio', direction: '0', sampleType: '127' }
}, '*');
```
```javascript
if (type === 'ORDERS_RESPONSE') {
  const orders = data.orders || [];
  const $c = document.getElementById('content');

  if (orders.length === 0) {
    const empty = document.createElement('div');
    empty.style.marginTop = '20px';
    empty.style.color = 'var(--text-muted)';
    empty.textContent = 'No orders found.';
    $c.appendChild(empty);
    return;
  }

  const limit = Math.min(orders.length, 50);
  const rows = orders.slice(0, limit).map(o => `
    <tr style="border-bottom: 1px solid var(--border-color);">
      <td style="padding: 6px;">${o.Ticket ?? ''}</td>
      <td style="padding: 6px;">${o.OpenTime ? new Date(o.OpenTime).toLocaleString() : ''}</td>
      <td style="padding: 6px;">${o.Size ?? 0}</td>
      <td style="padding: 6px; color: ${(o.ProfitLoss ?? 0) >= 0 ? 'var(--success)' : 'var(--danger)'}">
        ${(o.ProfitLoss ?? 0).toFixed(2)}
      </td>
    </tr>
  `).join('');

  const tableDiv = document.createElement('div');
  tableDiv.style.marginTop = '20px';
  tableDiv.innerHTML = `
    <table style="width: 100%; border-collapse: collapse; text-align: left; font-size: 13px;">
      <thead>
        <tr style="background: var(--bg-surface-2); border-bottom: 2px solid var(--border-color);">
          <th style="padding: 8px;">Ticket</th>
          <th style="padding: 8px;">Open Time</th>
          <th style="padding: 8px;">Size</th>
          <th style="padding: 8px;">P/L</th>
        </tr>
      </thead>
      <tbody>
        ${rows}
      </tbody>
    </table>
    ${orders.length > limit ? `<div style="text-align: center; margin-top: 10px; color: var(--text-muted); font-size: 12px;">Showing first ${limit} of ${orders.length} orders.</div>` : ''}
  `;

  $c.appendChild(tableDiv);
  return;
}
```

**LAST_SETTINGS_XML**

```javascript
window.parent.postMessage({ type: 'GET_LAST_SETTINGS_XML', params: {} }, '*');
```
```javascript
if (type === 'LAST_SETTINGS_XML_RESPONSE') {
  const doc = new DOMParser().parseFromString(data.lastSettingsXml, 'text/xml');
  // TODO: extract symbol / TF / date range
  return;
}
```

**SOURCE_CODE**

```javascript
window.parent.postMessage({ type: 'GET_SOURCE_CODE', params: { format: 'pseudo' } }, '*');
```
```javascript
if (type === 'SOURCE_CODE_RESPONSE') {
  if (data.success === 'ok') { /* use data.code */ }
  return;
}
```

**SYMBOL_INFO**

```javascript
// Need a symbol first — usually parsed from LAST_SETTINGS_XML or chosen by user
window.parent.postMessage({ type: 'GET_SYMBOL_INFO', symbol: 'EURUSD_M1_dukas' }, '*');
```
```javascript
if (type === 'SYMBOL_INFO_RESPONSE') {
  const symbolObj = data; // may be null
  return;
}
```

## Done criteria

- `index.html` created and self-contained (no CDN, no external libs).
- `body { overflow: hidden }`, flex column, disclaimer is the **last child of `#app`**.
- `isValidStrategy` gate before any request.
- `applyTheme` called both on `SET_THEME` and on initial load (system preference).
- All non-obvious metrics shown have a `data-tip` tooltip (≤3 lines each).

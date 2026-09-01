---
name: sqx-plugin-vue
description: Create a new StrategyQuant X ResultsPlugin using Vue 3 (local vue.global.prod.js, no CDN), with reactive state, theme handling, PostMessage wiring, computed-driven UI, tooltips, and the mandatory disclaimer. Use when the user asks to scaffold a Vue plugin, mentions reactivity, or wants a non-trivial UI.
---

# sqx-plugin-vue

Create a new SQX ResultsPlugin using **Vue 3 IIFE build** at `user/extend/ResultsPlugins/<PluginName>/`.

## Why Vue here

Use Vue when the plugin has:
- More than one data type (stats + orders, multiple sample types, both directions, etc.)
- Filters / controls that re-render the UI
- A composite score / scorecard with computed fields
- i18n (locale switching is much cleaner with reactive `t()` / `tHtml()`)

For simple read-only displays, `/sqx-plugin-scaffold` (vanilla JS) is lighter.

## Inputs needed

Ask the user (one round, via AskUserQuestion if missing):
1. **Plugin name** — folder name (e.g. `Trade Heatmap`).
2. **Primary purpose** — one line.
3. **Data sources** — pick from `STATS`, `ORDERS`, `LAST_SETTINGS_XML`, `SOURCE_CODE`, `SYMBOL_INFO`. Default: `STATS`.
4. **i18n?** — yes/no. If yes, also create `locales/en.json` (and optionally `de.json`, `es.json`).

## Steps

1. **Locate `vue.global.prod.js`** — it already exists inside `Prop analytics/` and `Prop Monte Carlo/`. Copy it into the new plugin folder:
   ```bash
   cp "Prop analytics/vue.global.prod.js" "<PluginName>/vue.global.prod.js"
   ```
   Do NOT download from a CDN. The plugin must be fully offline.
2. **Create `<PluginName>/index.html`** with the template below.
3. **If i18n selected**: create `<PluginName>/locales/en.json` with the keys used in the template (`title`, `selectStrategy`, `trades`, `profitFactor`, `maxDrawdown`, `disclaimerHtml`).
4. **Print next steps**: restart SQX or use the reload icon. Confirm the plugin shows up under the Results tab.

## Template — `index.html`

```html
<!DOCTYPE html>
<html lang="en" data-theme="light">
<head>
<meta charset="UTF-8">
<title>__TITLE__</title>
<script src="vue.global.prod.js"></script>
<style>
:root {
  --bg-body: #ffffff;
  --bg-surface: #f8f8f8;
  --bg-surface-2: #eeeeee;
  --text-main: #333333;
  --text-muted: #777777;
  --border-color: #dddddd;
  --primary: #337ab7;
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
  --primary: #4090d0;
}
*, *::before, *::after { box-sizing: border-box; }
body {
  margin: 0; padding: 20px;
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
    <h2>{{ strategy?.strategyName || t('selectStrategy') }}</h2>
  </header>

  <main v-if="stats">
    <div>
      <span class="metric" :data-tip="tips.trades">{{ t('trades') }}</span>:
      <strong>{{ stats.NumberOfTrades }}</strong>
    </div>
    <div>
      <span class="metric" :data-tip="tips.profitFactor">{{ t('profitFactor') }}</span>:
      <strong>{{ (stats.ProfitFactor || 0).toFixed(2) }}</strong>
    </div>
    <div>
      <span class="metric" :data-tip="tips.maxDrawdown">{{ t('maxDrawdown') }}</span>:
      <strong>{{ (stats.Drawdown || 0).toFixed(2) }}</strong>
    </div>
  </main>

  <div class="disclaimer" v-html="tHtml('disclaimerHtml')"></div>
</div>

<script>
'use strict';
const { createApp, ref, reactive, computed, onMounted, nextTick, watch } = Vue;

createApp({
  setup() {
    const strategy = ref(null);
    const stats    = ref(null);
    const locale   = ref('en');
    const messages = reactive({ en: __DEFAULT_EN_MESSAGES__ });

    function t(key) { return messages[locale.value]?.[key] ?? messages.en[key] ?? key; }
    function tHtml(key) { return t(key); }

    const tips = computed(() => ({
      trades:       'Total trades the strategy executed in the selected sample.',
      profitFactor: 'Profit Factor: gross profit ÷ gross loss.\nGood: >1.5 · OK: 1.2–1.5 · Weak: <1.2.\nHow much you win per $1 lost.',
      maxDrawdown:  'Worst peak-to-valley equity loss observed in the backtest.\nThe pain you must survive to trade this live.'
    }));

    function isValidStrategy(d) {
      return d?.projectName?.trim() && d?.databankName?.trim() && d?.strategyName?.trim();
    }

    function applyTheme(theme) {
      document.documentElement.setAttribute('data-theme', theme === 'dark' ? 'dark' : 'light');
      // If you draw on a <canvas>, trigger redraw here (CSS vars don't reach canvas).
    }

    function requestData() {
      if (!isValidStrategy(strategy.value)) return;
      window.parent.postMessage({
        type: 'GET_STATS',
        params: { resultKey: 'Portfolio', direction: '0', sampleType: '127', plType: '10' }
      }, '*');
      // Add more requests here (ORDERS, LAST_SETTINGS_XML, etc.) as needed.
    }

    async function loadLocale(lang) {
      if (messages[lang]) { locale.value = lang; return; }
      try {
        const res = await fetch(`locales/${lang}.json`);
        if (!res.ok) throw new Error(res.statusText);
        messages[lang] = await res.json();
        locale.value = lang;
      } catch {
        locale.value = 'en'; // fallback
      }
    }

    function handleMessage(e) {
      const { type, data, theme, language } = e.data || {};

      if (type === 'SET_THEME') {
        applyTheme(theme);
        return;
      }

      if (type === 'SET_LANGUAGE') {
        const lang = language || data;
        if (typeof lang === 'string') loadLocale(lang);
        return;
      }

      if (type === 'STRATEGY_DATA') {
        if (!isValidStrategy(data)) return;
        strategy.value = data;
        requestData();
        return;
      }

      if (type === 'STATS_RESPONSE') {
        stats.value = data.stats;
        return;
      }
    }

    onMounted(() => {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      applyTheme(prefersDark ? 'dark' : 'light');
      window.addEventListener('message', handleMessage);
    });

    return { strategy, stats, tips, t, tHtml };
  }
}).mount('#app');
</script>
</body>
</html>
```

## `__DEFAULT_EN_MESSAGES__` substitution

If i18n was **declined**, replace with:
```javascript
{
  selectStrategy: 'Select a strategy…',
  trades: 'Trades',
  profitFactor: 'Profit Factor',
  maxDrawdown: 'Max Drawdown',
  disclaimerHtml: 'This analysis is provided strictly for informational and educational purposes within StrategyQuant X. It does not constitute financial, investment, or trading advice. All results, including backtests and simulations, are based on historical data and hypothetical performance, which may not reflect future market conditions. Past performance is not indicative of future results. Trading involves substantial risk, and you should conduct your own independent research and consult a licensed financial advisor before making any investment or trading decisions. <strong>This tool utilizes statistical math based on historical sequences; actual market execution may vary significantly.</strong>'
}
```

If i18n was **accepted**, replace with `{}` (empty) and create `locales/en.json` with the same keys above. The `loadLocale('en')` call should run from `onMounted` before `applyTheme`.

## `locales/en.json` (when i18n enabled)

```json
{
  "selectStrategy": "Select a strategy…",
  "trades": "Trades",
  "profitFactor": "Profit Factor",
  "maxDrawdown": "Max Drawdown",
  "disclaimerHtml": "This analysis is provided strictly for informational and educational purposes within StrategyQuant X. It does not constitute financial, investment, or trading advice. All results, including backtests and simulations, are based on historical data and hypothetical performance, which may not reflect future market conditions. Past performance is not indicative of future results. Trading involves substantial risk, and you should conduct your own independent research and consult a licensed financial advisor before making any investment or trading decisions. <strong>This tool utilizes statistical math based on historical sequences; actual market execution may vary significantly.</strong>"
}
```

## Done criteria

- `vue.global.prod.js` is **physically present** in the plugin folder (copied from an existing plugin). No CDN, no npm.
- `index.html` is self-contained, mounts on `#app`, uses Composition API (`setup()`).
- `body { overflow: hidden }`, flex-column, disclaimer is the **last child of `#app`** and uses `v-html="tHtml('disclaimerHtml')"`.
- `isValidStrategy` gate before any `postMessage`.
- `applyTheme` runs on initial mount (system preference) and on every `SET_THEME`.
- If i18n: `locales/en.json` exists; `SET_LANGUAGE` triggers `loadLocale` which fetches the file lazily; falls back to English on failure.
- Every non-obvious metric in the template has a `:data-tip` binding (centralized in `tips` computed).

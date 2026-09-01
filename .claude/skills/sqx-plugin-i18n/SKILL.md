---
name: sqx-plugin-i18n
description: Add or extend internationalization in an SQX ResultsPlugin. Creates the `locales/` folder, wires `SET_LANGUAGE` handling with lazy fetch + English fallback, and provides `t()` / `tHtml()` helpers that work in both Vue and vanilla plugins. Also covers the mandatory `disclaimerHtml` key in every locale.
---

# sqx-plugin-i18n

Add internationalization to an existing SQX ResultsPlugin, matching the convention used by `Prop analytics/` and `Prop Monte Carlo/`.

## SQX languages

SQX broadcasts one of these locale codes via `SET_LANGUAGE`:

```
en  de  cz  es  ru  pl  pt  fr  it  id  zh-CN  zh-TW
```

Always have at least `en.json`. Add others by user request — partial coverage is fine (missing keys fall back to English).

## Folder layout

```
<PluginName>/
├── index.html
├── vue.global.prod.js     (Vue plugins only)
└── locales/
    ├── en.json            ← required
    ├── de.json            ← optional
    └── es.json            ← optional
```

## Steps

1. **Create `locales/en.json`** with every user-facing string in the plugin. Scan `index.html` for text nodes inside `<h*>`, `<button>`, `<span>`, `<th>`, `<td>` and option labels. Each becomes a key.
2. **Always include `disclaimerHtml`** — the disclaimer is mandatory per CLAUDE.md and must be translatable. Use the standard wording (see template below) as the English baseline.
3. **Add the locale loader** to the plugin (pattern depends on Vue vs vanilla — both shown below).
4. **Wire `SET_LANGUAGE`** in the message handler.
5. **Replace hardcoded text** in the template with `t('key')` / `tHtml('key')` calls.
6. **Translate the disclaimer faithfully** when adding non-English locales — never paraphrase legal-flavored text. Keep `<strong>` tags intact for the math-caveat sentence.

## `locales/en.json` — baseline

```json
{
  "selectStrategy": "Select a strategy…",
  "trades": "Trades",
  "winRate": "Win Rate",
  "profitFactor": "Profit Factor",
  "netProfit": "Net Profit",
  "maxDrawdown": "Max Drawdown",
  "sharpeRatio": "Sharpe Ratio",
  "sqn": "SQN",
  "tooltips": {
    "profitFactor": "Profit Factor: gross profit ÷ gross loss.\nGood: >1.5 · OK: 1.2–1.5 · Weak: <1.2.\nHow much you win per $1 lost.",
    "sqn": "System Quality Number (Van Tharp). >2.5 tradeable, >3.5 excellent.\nRewards high expectancy + many trades."
  },
  "disclaimerHtml": "This analysis is provided strictly for informational and educational purposes within StrategyQuant X. It does not constitute financial, investment, or trading advice. All results, including backtests and simulations, are based on historical data and hypothetical performance, which may not reflect future market conditions. Past performance is not indicative of future results. Trading involves substantial risk, and you should conduct your own independent research and consult a licensed financial advisor before making any investment or trading decisions. <strong>This tool utilizes statistical math based on historical sequences; actual market execution may vary significantly.</strong>"
}
```

## Vue 3 implementation

Inside `setup()`:

```javascript
const locale   = ref('en');
const messages = reactive({});

function t(key) {
  // dot-notation supported: 'tooltips.profitFactor'
  const lookup = (obj, k) => k.split('.').reduce((o, p) => o?.[p], obj);
  return lookup(messages[locale.value], key) ?? lookup(messages.en, key) ?? key;
}
function tHtml(key) { return t(key); } // alias — clarifies intent at call sites that use v-html

async function loadLocale(lang) {
  if (messages[lang]) { locale.value = lang; return; }
  try {
    const res = await fetch(`locales/${lang}.json`);
    if (!res.ok) throw new Error(`Locale ${lang} not found`);
    messages[lang] = await res.json();
    locale.value = lang;
  } catch {
    if (lang !== 'en') await loadLocale('en'); // fallback
  }
}

function handleMessage(e) {
  const { type, data, language } = e.data || {};
  // …
  if (type === 'SET_LANGUAGE') {
    const lang = language || data;
    if (typeof lang === 'string') loadLocale(lang);
    return;
  }
}

onMounted(async () => {
  await loadLocale('en');         // baseline
  window.addEventListener('message', handleMessage);
});

return { t, tHtml /* …everything else… */ };
```

Template:

```html
<h2>{{ strategy?.strategyName || t('selectStrategy') }}</h2>
<span class="metric" :data-tip="t('tooltips.profitFactor')">{{ t('profitFactor') }}</span>:
<strong>{{ stats.ProfitFactor.toFixed(2) }}</strong>

<div class="disclaimer" v-html="tHtml('disclaimerHtml')"></div>
```

## Vanilla JS implementation

```javascript
let locale = 'en';
const messages = {};

function lookup(obj, key) {
  return key.split('.').reduce((o, p) => (o == null ? o : o[p]), obj);
}
function t(key) {
  return lookup(messages[locale], key) ?? lookup(messages.en, key) ?? key;
}

async function loadLocale(lang) {
  if (messages[lang]) { locale = lang; render(); return; }
  try {
    const res = await fetch(`locales/${lang}.json`);
    if (!res.ok) throw 0;
    messages[lang] = await res.json();
    locale = lang;
    render(); // re-render anything text-dependent
  } catch {
    if (lang !== 'en') await loadLocale('en');
  }
}

function render() {
  // Re-render any DOM nodes that depend on translated strings.
  // Tip: tag them with [data-i18n="key"] and walk them here.
  document.querySelectorAll('[data-i18n]').forEach(el => {
    el.textContent = t(el.dataset.i18n);
  });
  document.querySelectorAll('[data-i18n-html]').forEach(el => {
    el.innerHTML = t(el.dataset.i18nHtml);
  });
  document.querySelectorAll('[data-i18n-tip]').forEach(el => {
    el.setAttribute('data-tip', t(el.dataset.i18nTip));
  });
}

window.addEventListener('message', (e) => {
  const { type, data, language } = e.data || {};
  if (type === 'SET_LANGUAGE') {
    const lang = language || data;
    if (typeof lang === 'string') loadLocale(lang);
    return;
  }
  // …
});

document.addEventListener('DOMContentLoaded', () => loadLocale('en'));
```

Markup with `data-i18n*` hooks:

```html
<h2 data-i18n="selectStrategy">Select a strategy…</h2>
<span class="metric" data-i18n="profitFactor" data-i18n-tip="tooltips.profitFactor">Profit Factor</span>
<div class="disclaimer" data-i18n-html="disclaimerHtml"></div>
```

The English text inside the tags is a render fallback before JS runs.

## Disclaimer translations (start here)

Always include `disclaimerHtml` in every locale. Keep `<strong>` tags. Suggested literal translations of the standard text — review with a native speaker before shipping:

- `de.json` → "Diese Analyse dient ausschließlich Informations- und Bildungszwecken innerhalb von StrategyQuant X…" + the strong tag for the math caveat.
- `es.json` → "Este análisis se proporciona estrictamente con fines informativos y educativos dentro de StrategyQuant X…" + `<strong>Esta herramienta utiliza matemáticas estadísticas basadas en secuencias históricas; la ejecución real en el mercado puede variar significativamente.</strong>`.

If unsure about translation quality, leave the disclaimer in English in the new locale rather than ship a bad translation — it's legally safer.

## Done criteria

- `locales/en.json` exists and contains every user-facing string + `disclaimerHtml`.
- All non-English locale files contain the **same set of keys** (missing keys fall back to English silently, which can be confusing — log a warning in DevTools when a key falls back).
- `SET_LANGUAGE` is handled and `loadLocale` runs lazily (one fetch per locale, cached in `messages`).
- The disclaimer uses `v-html="tHtml('disclaimerHtml')"` (Vue) or `data-i18n-html="disclaimerHtml"` (vanilla).
- No hardcoded user-facing strings remain in `index.html`.

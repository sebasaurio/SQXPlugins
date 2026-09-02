---
name: sqx-plugin-i18n
description: Add or extend internationalization in an SQX ResultsPlugin. Creates the locales/ folder, wires SET_LANGUAGE handling, and provides t() / tHtml() helpers that work in both Vue and vanilla plugins. PREFERS embedding locales inline (an INLINE_LOCALES object) over fetch() because SQX iframes can block relative fetches; also covers the mandatory disclaimerHtml key in every locale, locale-code normalization (es-ES to es), and the navigator.language fallback.
---

# sqx-plugin-i18n

Add internationalization to an existing SQX ResultsPlugin.

## SQX languages

SQX broadcasts one of these locale codes via `SET_LANGUAGE`:

```
en  de  cz  es  ru  pl  pt  fr  it  id  zh-CN  zh-TW
```

Always have at least `en.json`. Add others by user request — partial coverage is fine (missing keys fall back to English).

## Locale loading strategy — inline over fetch (important)

**Prefer embedding the locales inline in `index.html`** as a single object:

```javascript
const INLINE_LOCALES = {
  en: { /* …keys… */ },
  es: { /* …keys… */ }
};
```

Then `const messages = reactive(INLINE_LOCALES);` and `t()` reads from it directly.

Why: SQX loads plugins in an iframe whose base URL is not always HTTP. A relative `fetch('./locales/es.json')` can fail silently (file:// or sandbox restrictions), which leaves the plugin showing raw keys or English even though the user chose Spanish. This exact bug hit `OOSDegradationScorecard`. `Expectancy Mapper` and `2026 Performance Detail` embed inline and never fetch — copy that pattern.

Use `fetch()` only as a fallback for large locale sets, and in that case:
- read the file with a correct **UTF-8** decoder when embedding is done from a script (never PowerShell `Get-Content` — it decodes UTF-8 as ANSI and corrupts accents into mojibake like `DegradaciÃ³n`);
- still ship `en` inline as an emergency baseline;
- fall back to `en` on any fetch failure.

### Encoding warning

When a script/tool builds `INLINE_LOCALES` from `locales/*.json`, it must read the JSON as **UTF-8**, never as ANSI/Windows-1252. Verify after embedding that accented text still reads correctly (`está`, `↔`, `÷`) and that the file contains no `Ã`, `Â`, `â€`, or `�` mojibake sequences.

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
3. **Embed the locales inline** as `const INLINE_LOCALES = { en: {…}, es: {…} }` and point `messages` at it (patterns below). If you must fetch, read as UTF-8 and keep `en` embedded as a baseline.
4. **Wire `SET_LANGUAGE`** in the message handler with `normalizeLocale()` and seed the locale from `navigator.language` on mount.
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
// Destructure EVERY Vue API you use (missing one = ReferenceError → blank page).
const { createApp, ref, reactive, computed, watch, nextTick, onMounted } = Vue;

// ---- Locale state (inline — no fetch) ----
const locale   = ref('en');
const localeVersion = ref(0);                       // bump to force t() re-evaluation
const messages = reactive(INLINE_LOCALES);          // embedded object, see above

// Normalize whatever SET_LANGUAGE may carry:
//   'es', 'es-ES', 'es_ES', {language:'es'}, {flag:'es'}, {data:'es'}
function normalizeLocale(l) {
  const raw = (typeof l === 'string' ? l : (l?.language || l?.data || l?.flag || '')).trim();
  if (!raw) return 'en';
  return String(raw).toLowerCase().split(/[-_]/)[0] || 'en';
}

function t(key, vars) {
  localeVersion.value; // reactivity
  let str = messages[locale.value]?.[key] || messages.en?.[key] || key;
  if (vars) for (const k of Object.keys(vars)) str = str.split(`{${k}}`).join(String(vars[k]));
  return str;
}
function tHtml(key, vars) { return t(key, vars); } // alias — clarifies intent at v-html call sites

function handleMessage(e) {
  const { type, data, language } = e.data || {};
  if (type === 'SET_LANGUAGE') {
    const next = normalizeLocale(language || data);
    locale.value = next;
    localeVersion.value++;
    document.documentElement.setAttribute('lang', next);
    return;
  }
  // …other types…
}

onMounted(() => {
  // Seed from the browser as a fallback in case SET_LANGUAGE is missed or arrives early.
  locale.value = normalizeLocale(typeof navigator !== 'undefined' && navigator.language ? navigator.language : 'en');
  localeVersion.value++;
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

If you must use `fetch()` (large locale sets), keep this in `handleMessage`/`onMounted` instead of the inline reads:

```javascript
async function loadLocale(lang) {
  const base = normalizeLocale(lang);
  if (messages[base]) { locale.value = base; localeVersion.value++; return; }
  try {
    const res = await fetch(`./locales/${base}.json`);
    if (!res.ok) throw new Error(`Locale ${base} not found`);
    messages[base] = await res.json();
    locale.value = base; localeVersion.value++;
  } catch {
    if (base !== 'en') await loadLocale('en'); // fallback
  }
}
```

## Vanilla JS implementation

```javascript
let locale = 'en';
const messages = INLINE_LOCALES; // embedded object — no fetch

function normalizeLocale(l) {
  const raw = (typeof l === 'string' ? l : (l?.language || l?.data || l?.flag || '')).trim();
  if (!raw) return 'en';
  return String(raw).toLowerCase().split(/[-_]/)[0] || 'en';
}

function lookup(obj, key) {
  return key.split('.').reduce((o, p) => (o == null ? o : o[p]), obj);
}
function t(key) {
  return lookup(messages[locale], key) ?? lookup(messages.en, key) ?? key;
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
    locale = normalizeLocale(language || data);
    document.documentElement.setAttribute('lang', locale);
    render();
    return;
  }
  // …
});

document.addEventListener('DOMContentLoaded', () => {
  // Seed from the browser as a fallback in case SET_LANGUAGE is missed or arrives early.
  locale = normalizeLocale(typeof navigator !== 'undefined' && navigator.language ? navigator.language : 'en');
  render();
});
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
- All non-English locale files contain the **same set of keys** (missing keys fall back to English silently — log a warning in DevTools when a key falls back).
- **Every `t('key')` used in the template AND in JS (e.g. alert messages) exists in every locale.** Dynamic keys like `t('lvl' + level)` need every possible value (`lvlrisk`, `lvlwarn`, `lvlinfo`) present.
- `SET_LANGUAGE` is handled with `normalizeLocale()` (accepts `es`, `es-ES`, `{language:'es'}`, `{flag:'es'}`, `{data:'es'}`) and the locale is seeded from `navigator.language` on mount as a fallback.
- **Locales are embedded inline (`INLINE_LOCALES`)** — no runtime `fetch`. If `fetch()` is unavoidable, `en` is embedded as a baseline and any fetch failure falls back to English.
- The disclaimer uses `v-html="tHtml('disclaimerHtml')"` (Vue) or `data-i18n-html="disclaimerHtml"` (vanilla).
- No hardcoded user-facing strings remain in `index.html` (except truly technical tags like `GET_STATS (IS + OOS)`).
- The embedded JSON/text is verified to be valid **UTF-8** (no `Ã`/`Â`/`â€`/`�` mojibake).

---
name: sqx-plugin-debug
description: Diagnose common StrategyQuant X ResultsPlugin issues — messages not arriving, theme not flipping, canvas not redrawing, iframe sizing wrong, GET_* with no response, Vue template not rendering. Walks through targeted probes and the most likely root cause for each symptom.
---

# sqx-plugin-debug

Disciplined debug loop for an SQX ResultsPlugin that doesn't behave. Ask the user **what symptom** they see (one of the categories below), then walk the matching probe list. Don't guess — confirm each step.

## Symptom categories (ask user to pick one)

1. **Nothing renders** — plugin loads but UI is blank or stuck on "Select a strategy…".
2. **Theme broken** — colors don't flip when the SQX skin changes, or the plugin starts in the wrong theme.
3. **Stats / orders never arrive** — request goes out but no `*_RESPONSE` comes back, or `event.data.data` is undefined.
4. **Canvas chart is wrong** — blank, stale, wrong colors, wrong size, doesn't resize.
5. **Plugin not in SQX Results tab** — folder exists but SQX doesn't list it.
6. **Vue template not updating** — data arrives but UI doesn't refresh.
7. **`SOURCE_CODE_RESPONSE` returns error / no code** — `success` is not `'ok'`.
8. **Disclaimer cut off / not visible** — appears off-screen or below the fold.
9. **Wrong language / raw keys / mojibake** — plugin shows English in a Spanish UI, or `title`/`loading`/raw key text, or `DegradaciÃ³n`-style mojibake.
10. **Chart is blank only in SQX, but "works" in a headless test** — a helper used inside the draw function throws (typically `ReferenceError: xxx is not defined`), hidden because jsdom's `getContext('2d')` returns null and the draw body never runs.

## Generic first step (always)

Open the plugin's `index.html`. Find the message listener. Add (or confirm present) a single diagnostic line at the very top of the handler:

```javascript
window.addEventListener('message', (e) => {
  console.log('[SQX PLUGIN]', e.data?.type, e.data); // <— add this
  // …rest of handler
});
```

Then in SQX: open DevTools on the Results iframe (right-click → Inspect on the plugin area). Watch the console. Most root causes show up here within seconds.

## Probe lists by symptom

### 1. Nothing renders

- DevTools console — any JS error before the listener registers? Fix that first; one syntax error kills everything.
- Is the script tag inside `<body>` after `#app`, or in `<head>` without `defer`? Vue plugins need the mount target to exist when `createApp(...).mount('#app')` runs.
- For Vue: does `setup()` actually `return` the bindings used in the template? Anything not returned is silently undefined.
- Did `STRATEGY_DATA` arrive at all? If yes but UI still empty: `isValidStrategy` is rejecting it — log `e.data.data` and see which field is empty.
- If `STRATEGY_DATA` never arrives: the user hasn't clicked a strategy yet, or the plugin was opened without an active databank.

### 2. Theme broken

- Is `applyTheme` called both on `SET_THEME` AND on initial load (`DOMContentLoaded` / `onMounted`)? If only on `SET_THEME`, first paint is wrong until the user toggles the skin.
- Does it set `data-theme` on `document.documentElement` (the `<html>` element), NOT on `<body>`? CSS selector is `[data-theme="dark"]` at root.
- For canvas: theme change must trigger a manual redraw — CSS vars don't reach canvas paint. Look for a `drawChart()` call inside the `SET_THEME` branch.
- Are colors hard-coded somewhere instead of `var(--*)`? Hard-coded hex won't flip.
- System-preference fallback: `window.matchMedia('(prefers-color-scheme: dark)').matches` — confirm this branch runs on mount.

### 3. Stats / orders never arrive

- Did the **request** actually post? Add `console.log('OUT', ...)` right before each `window.parent.postMessage(...)`.
- Was `STRATEGY_DATA` received first? Requests sent before a valid strategy is set will be silently ignored — SQX has nothing to bind them to.
- Wrong `type` string — SQX is case-sensitive. `GET_STATS` ✅, `get_stats` ❌.
- Wrong `resultKey` — usually `'Portfolio'`. Other keys exist for multi-symbol portfolios; if you used something exotic, fall back to `'Portfolio'`.
- Wrong constant values — `direction`, `sampleType`, `plType` are **strings** (`'0'`, `'127'`, `'10'`), not numbers. SQX may reject numeric params.
- For `GET_SOURCE_CODE`: use either `format: 'mq5'` OR `type: 'MetaTrader 5 (*.mq5)'` — not both. Mixing them is undefined.
- For `GET_SYMBOL_INFO`: the symbol name must be exact (`'EURUSD_M1_dukas'`, not `'EURUSD'`). Get it from `LAST_SETTINGS_XML` first.

### 4. Canvas chart is wrong

- **Blank canvas** — was `ctx` obtained AFTER the canvas element was in the DOM? In Vue, wrap in `nextTick()`.
- **Wrong size** — canvas `width`/`height` attributes (not CSS) drive the pixel buffer. Set them to the container's `clientWidth`/`clientHeight` before drawing; multiply by `devicePixelRatio` for crisp lines.
- **Doesn't resize** — use `ResizeObserver` on the canvas's parent container, NOT `window.resize`. The iframe can change shape without the window resizing.
- **Stale on theme change** — see symptom #2; redraw inside the `SET_THEME` handler.
- **Wrong colors after theme** — read `getComputedStyle(document.documentElement).getPropertyValue('--text-main')` at draw time; don't cache color strings.
- **Crisp on retina, blurry elsewhere** (or vice versa) — `canvas.width = container.clientWidth * dpr; canvas.style.width = container.clientWidth + 'px'; ctx.scale(dpr, dpr);`.

### 5. Plugin not in SQX Results tab

- Folder is under `user/extend/ResultsPlugins/<Name>/` and contains `index.html`? (Confirm the path; `Results` not `results`, `Plugins` not `Plugin`.)
- File is literally named `index.html`, not `Index.html` or `index.htm`.
- License tier — Starter has **0 plugins**, Pro has **3**, Ultimate is unlimited. Count the plugin folders; if Pro and there are already 3 others, this one is silently dropped.
- Did SQX get restarted (or the reload icon clicked in the Results UI) after the folder was created? SQX scans on startup / on reload.
- Is the folder hidden / starts with `.`? SQX ignores those.

### 6. Vue template not updating

- Is the data stored in a `ref(...)` or `reactive(...)`? Plain objects are not reactive — `let stats = null; stats = data.stats;` won't trigger a re-render.
- Are you mutating a `ref` correctly? `stats.value = data.stats` ✅, `stats = data.stats` ❌.
- For nested arrays, `reactive([])` + `push()` works; `ref([])` + reassigning `.value` works; but mutating `ref.value[i]` may not trigger updates unless deep tracking is on.
- Is the template using the same name that `setup()` returned? Typos here fail silently — Vue renders `undefined` as empty string.
- Computed depending on stale closure — confirm the `computed(...)` reads `ref.value`, not a snapshot taken at setup time.

### 7. `SOURCE_CODE_RESPONSE` returns error

- Check `data.success` — must be `'ok'`. If not, `data.warning` and `data.learnMoreURL` usually explain why.
- Some formats require a specific build mode or strategy type. AlgoWizard strategies may not export to all formats.
- `format` shorthand: `xml`, `pseudo`, `mq4`, `mq5`, `el`, `pla`, `java`. Anything else is rejected.
- For AlgoWizardCloud: `nodeID` is in `STRATEGY_DATA`. For local AlgoWizard: `backtestID`. SQX uses these; you don't pass them.

### 8. Disclaimer cut off / not visible

- `.disclaimer` must be inside `#app`, after the main content. If it's outside `#app` it's outside the flex column.
- Missing `flex-shrink: 0` on `.disclaimer` — gets collapsed by flex layout under tight heights. **FAIL** per the review checklist.
- `body { overflow: hidden }` is required, BUT the scrollable region (your `<main>`) must have `overflow: auto` and `flex: 1` — otherwise content pushes the disclaimer below the iframe edge.
- Disclaimer inside a `v-if` that's false? It must always render.

### 9. Wrong language / raw keys / mojibake

- **Raw keys everywhere** (`title`, `loading`, `colMetric`…) = `t()` returns the key because the locale object is empty. Check whether the plugin **fetches** `locales/*.json` at runtime: relative `fetch` can fail in the SQX iframe (file:// or sandbox) → locale never loads → raw keys. **Fix: embed the locales inline** (`const INLINE_LOCALES = {en:{…}, es:{…}}`) like `Expectancy Mapper` / `2026 Performance Detail` (see `/sqx-plugin-i18n`).
- **English when the user picked Spanish, no raw keys** = the locale never switched. Check `SET_LANGUAGE` handling:
  - Does it read `event.data.language` AND `event.data.data`? SQX may send the code in either.
  - Is the code normalized? `es-ES` or `{language:'es'}` must map to `es`. A bare `loadLocale(lang)` with `es-ES` fetches `es-ES.json` → 404 → falls back to English. Use `normalizeLocale()` → `String(lang).split(/[-_]/)[0]`.
  - Did `SET_LANGUAGE` arrive before the listener registered? If so the message is lost. Seed the locale from `navigator.language` on mount as a fallback.
- **Mojibake** (`DegradaciÃ³n`, `â†"`, `Ã`) = an embedding/build script read the UTF-8 JSON as ANSI (e.g. PowerShell `Get-Content` without `-Encoding UTF8`). Re-embed the locales reading the files as UTF-8. Also verify the browser served the file with `charset=utf-8`.
- **One key shows raw while others translate** = that key is missing from the active locale. Search the template AND the JS for `t('key')` (dynamic ones like `t('lvl' + level)` need every variant) and compare against every `locales/*.json`.

### 10. Blank chart only in SQX (draw body throws)

- A canvas that "works" in jsdom but is blank in SQX usually means the draw body itself throws, and jsdom hid it: jsdom's `canvas.getContext('2d')` returns `null`, so `if (!ctx) return;` silently skips the whole body.
- **Probe:** add `if (!ctx) return;` guards (defensive anyway), then exercise the draw body in jsdom with a **Proxy-based fake 2D context** that returns no-op functions for every `ctx.*` call. This runs the full body and surfaces non-canvas runtime errors.
- **Most common cause found in the field:** a helper used inside the draw function (or a `watch` callback) is only defined as a **return property** of `setup()`, not as a real setup-scope function — e.g. `fmtMoney: (v) => …` in the return, then `fmtMoney(x)` inside `drawChart()`. That throws `ReferenceError: fmtMoney is not defined`. Fix: `const fmtMoney = (v) => fmt(v, 'money');` in setup, then `return { fmtMoney }`.
- Same trap for anything used in `watch([…], () => draw())` callbacks and `MutationObserver` (theme redraw) callbacks.

## Resolution loop

For each suspect cause from the probe list:

1. **State the hypothesis** in one sentence.
2. **Run one probe** (console log, file read, value inspection).
3. If confirmed: **propose the smallest fix**, apply only after the user confirms.
4. If rejected: cross it off and move to the next.

Stop when the symptom is gone OR when the entire probe list is exhausted (then escalate: ask the user for a screenshot of the DevTools console + the full message trace).

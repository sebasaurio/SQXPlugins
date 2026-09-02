---
name: sqx-plugin-review
description: Review a StrategyQuant X ResultsPlugin against the CLAUDE.md checklist — PostMessage validation, theme handling, canvas redraw, overflow rules, tooltips on metrics, disclaimer presence and placement, no CDNs, no heavy libs. Use before considering a plugin done or shipped.
---

# sqx-plugin-review

Adversarial review of a single SQX ResultsPlugin. Output is a checklist with **PASS / FAIL / WARN** per item plus exact `file:line` references for every FAIL/WARN.

## Inputs

The plugin folder under `user/extend/ResultsPlugins/`. If the user didn't name one, list available plugins (one per subfolder containing `index.html`) and ask.

## Steps

1. Read the plugin's `index.html` end-to-end. If it has `locales/`, read every `*.json` too.
2. Run all checks below in order. Don't skip — even if items look obvious.
3. Print a summary table with three columns: **Item · Status · Evidence**. Use `path:line` for evidence.
4. After the table, list every FAIL/WARN with a **one-line fix suggestion**.
5. End with a verdict: **READY** (zero FAIL, ≤2 WARN) / **NEEDS WORK** (any FAIL, or >2 WARN).

## Checklist

### A. Architecture & loading

1. **Self-contained** — no `<script src="http">`, no `<link href="http">`, no CDN strings. (FAIL if any external URL is loaded.)
2. **Vue local** — if `vue.global.prod.js` is referenced, the file actually exists in the plugin folder. (FAIL if referenced but missing.)
3. **No heavy libs** — no jQuery, no Bootstrap, no Tailwind CDN, no chart library import. (WARN if found; FAIL only for jQuery.)

### B. PostMessage discipline

4. **`STRATEGY_DATA` validated** — there is an `isValidStrategy`-style gate (checks `projectName`, `databankName`, `strategyName` all truthy/trimmed) before any outgoing request. (FAIL if missing — initial messages can be empty.)
5. **Outgoing messages omit auto-merged fields** — `GET_STATS` / `GET_ORDERS` / etc. do NOT manually include `projectName` / `databankName` / `strategyName` in `params`. (WARN — works, but redundant; FAIL only if it overrides the merged context.)
6. **Listener registered once** — exactly one `window.addEventListener('message', ...)` in the plugin. (WARN if multiple — likely a bug.)
7. **Listener handles unknown types** — uses `if (type === ...)` branches and silently ignores unknown types (no `throw`, no global error from an unhandled type). (PASS if defensive; WARN if a `switch` has no `default`.)

### C. Theme handling

8. **Initial theme applied** — on `DOMContentLoaded` / `onMounted`, the plugin sets `data-theme` from system preference (`prefers-color-scheme`). (FAIL if absent — first paint flashes wrong theme.)
9. **`SET_THEME` honored** — message handler updates `document.documentElement[data-theme]`. (FAIL if missing.)
10. **Canvas redraws on theme change** — if a `<canvas>` exists, the `SET_THEME` handler triggers a redraw (CSS vars don't reach canvas pixels). (FAIL if canvas present but no redraw call.)
11. **CSS variables used** — colors come from `var(--*)` declared in `:root` and overridden in `[data-theme="dark"]`. (WARN if hard-coded hex colors leak into rules.)

### D. Layout & sizing

12. **`body { overflow: hidden }`** — plugin doesn't create outer scrollbars inside the iframe. (FAIL if absent.)
13. **`body { height: 100vh }`** plus flex-column on `#app`. (WARN if missing — disclaimer often ends up off-screen.)
14. **`ResizeObserver` for canvas** — if `<canvas>` is used, the plugin watches its container with `ResizeObserver`, not `window.resize`. (FAIL if `window.resize` is the only listener.)
15. **`nextTick()` before canvas reads** — in Vue plugins, the canvas dimensions are read inside `nextTick(...)` after reactive changes. (WARN if read synchronously after a ref update.)

### E. Tooltips on metrics

16. **Tooltips on derived/composite scores** — every `SQN`, `RExpectancy`, `Stability`, `Calmar`, `Sharpe`, `ZScore`, composite/letter grade, or custom score displayed has a `data-tip` (or `:data-tip`) attribute. (FAIL per missing.)
17. **Tooltips on non-obvious raw metrics** — same rule for any metric a non-trader wouldn't recognize on sight (`Exposure`, `Symmetry`, `DegreesOfFreedom`, `Stagnation*`, etc.). (WARN per missing.)
18. **Tooltip CSS supports line breaks** — `.metric:hover::after` uses `white-space: pre-line`. (FAIL if missing while tooltips contain `\n`.)
19. **Tooltip text ≤3 short lines** — anything longer should be a help panel, not a tooltip. (WARN per overlong tooltip.)
20. **Tooltip thresholds match the plugin's own scoring** — if the plugin grades Profit Factor "good" at 1.3, the tooltip cannot say "good >1.5". (FAIL per inconsistency.)

### F. Disclaimer (mandatory)

21. **`.disclaimer` element exists** and is the **last child of `#app`**. (FAIL if missing or misplaced.)
22. **CSS matches the standard** — `margin-top:20px; padding-top:15px; border-top:1px solid var(--border-color); font-size:11px; color:var(--text-muted); line-height:1.5; text-align:justify; flex-shrink:0;`. (WARN per deviation; FAIL if `flex-shrink:0` is missing in a flex layout — disclaimer collapses off-screen.)
23. **Wording covers all required points** — informational/educational, not advice, historical/hypothetical data, past-performance caveat, substantial risk, consult advisor, statistical-math caveat. (FAIL per missing point.)
24. **Plugin-specific caveat appended (when applicable)** — if the plugin runs Monte Carlo, ML, optimization, or produces scores/grades, the disclaimer adds one sentence naming that specific limitation. (WARN if the plugin is interpretive but uses only the baseline text.)
25. **Disclaimer visible without scrolling** in the default iframe height. (WARN — visual check.)
26. **i18n consistency** — if the plugin has `locales/`, the key `disclaimerHtml` exists in **every** locale file. (FAIL per missing locale; PASS if no i18n.)

### G. Constants and field usage

27. **`plType` understood** — if the plugin labels values as "$" or "%", the `plType` in the request matches (`'10'`=Money, `'20'`=Percent, `'30'`=Pips). Mismatch = silent lie to the user. (FAIL per mismatch.)
28. **`sampleType` understood** — `'127'`=Full, `'10'`=IS, `'20'`=OOS. If the UI says "Out-of-Sample" the request must pass `'20'`. (FAIL per mismatch.)
29. **`direction` understood** — `'0'`=Both, `'1'`=Long, `'-1'`=Short. (FAIL per mismatch.)
30. **`NOT_DEFINED` handled** — for order fields that may be `null` or `-99999999`, the rendering treats both as "—" or N/A. (WARN per missing guard.)

### H. i18n & runtime traps (learned in the field)

31. **Locale embedding strategy** — if the plugin has `locales/`, the messages are **embedded inline** (`const INLINE_LOCALES = {en:{…}, es:{…}}`). Runtime `fetch('./locales/xx.json')` can fail in the SQX iframe → plugin shows raw keys / English. (FAIL if fetch is the only mechanism; WARN if `en` is not embedded as a baseline.)
32. **`SET_LANGUAGE` normalization + fallback** — the handler normalizes the code (`es-ES` → `es`, `{language:'es'}` → `es`) and seeds the locale from `navigator.language` on mount. (FAIL if no `SET_LANGUAGE` branch; WARN if it uses the raw code without normalization and no navigator fallback.)
33. **Key completeness** — every `t('key')` in the template **and in JS** exists in every locale file; dynamic keys (`t('lvl' + level)`) have every variant (`lvlrisk`/`lvlwarn`/`lvlinfo`). (FAIL per missing key per locale.)
34. **Setup-scope functions** — any helper called from a draw function, `watch` callback, or `MutationObserver` (theme redraw) callback is defined in `setup()` scope, not only as a return property (`fmtMoney: (v) => …` is a return property — invoking it inside `drawChart()` throws `ReferenceError`). (FAIL per helper invoked from a callback that is only a return binding.)
35. **Canvas `getContext` guard** — every `canvas.getContext('2d')` is followed by `if (!ctx) return;`. (WARN if missing — also hides draw-body errors in headless tests.)
36. **ResizeObserver guard** — canvas resize uses `typeof ResizeObserver !== 'undefined'` before constructing. (WARN if missing.)
37. **UTF-8 integrity** — no mojibake sequences (`Ã`, `Â`, `â€`, `�`) in `index.html` or any `locales/*.json` (caused by reading UTF-8 JSON as ANSI when embedding). (FAIL per occurrence.)

## Output format

```
SQX Plugin Review — <PluginName>

Item                                       Status  Evidence
A1  Self-contained (no CDN)                PASS    index.html
A2  Vue local file present                 PASS    vue.global.prod.js
…
F21 Disclaimer last child of #app          FAIL    index.html:312
F23 Disclaimer wording — missing "consult"  FAIL    index.html:315
…

Fixes:
- F21 → move `.disclaimer` div below `<main>` inside `#app` (currently after `</body>`).
- F23 → add "…and consult a licensed financial advisor before making any investment or trading decisions." to the disclaimer text.

Verdict: NEEDS WORK (2 FAIL, 1 WARN)
```

## Notes

- Don't auto-fix. Report and propose. The user decides what to apply.
- For Vue plugins, also check that `setup()` returns everything used in the template (silent rendering bugs otherwise).
- If the plugin is one of `Prop analytics`, `Prop Monte Carlo`, or `CustomPlugin`, also compare against that plugin's prior conventions for consistency.

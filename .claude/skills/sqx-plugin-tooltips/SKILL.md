---
name: sqx-plugin-tooltips
description: Add or audit tooltips on metrics in an SQX ResultsPlugin. Wraps non-obvious metric labels with the standard `.metric` + `data-tip` pattern, centralizes the tooltip copy in a TOOLTIPS object for future i18n, and uses the reference wording from CLAUDE.md for common metrics (ProfitFactor, SQN, Stability, etc.).
---

# sqx-plugin-tooltips

Make sure every metric a non-trader wouldn't recognize on sight has a 1–3 line plain-language tooltip. Use the centralized object pattern so the copy can later be translated.

## When to use

- A plugin shows raw SQX stats (`SQN`, `RExpectancy`, `Stability`, `ZScore`, `Calmar`, `Symmetry`, `Exposure`, etc.) without explanations.
- A plugin shows composite scores or letter grades without telling the user what they mean.
- `/sqx-plugin-review` flagged tooltip-related FAILs/WARNs.

## Standard CSS (paste once per plugin)

If the plugin doesn't already have this block, add it inside the `<style>` tag:

```css
.metric { position: relative; cursor: help; border-bottom: 1px dotted var(--text-muted); }
.metric:hover::after {
  content: attr(data-tip);
  position: absolute; left: 0; top: 100%; margin-top: 6px;
  white-space: pre-line;          /* keep \n line breaks from the attribute */
  background: var(--bg-surface-2, #2f3033);
  color: var(--text-main);
  border: 1px solid var(--border-color);
  padding: 8px 10px; border-radius: 6px;
  font-size: 12px; max-width: 280px; z-index: 100;
  box-shadow: 0 4px 12px rgba(0,0,0,0.25);
  pointer-events: none;
}
```

Add `--bg-surface-2` to `:root` and `[data-theme="dark"]` if missing.

## Centralized copy (single source of truth)

Put all tooltip text in one object near the top of the script. For Vue, return it from `setup()` (or wrap in `computed` if it depends on the locale). For vanilla, use a plain const and read it in render functions.

```javascript
const TOOLTIPS = {
  profitFactor: 'Profit Factor: gross profit ÷ gross loss.\nGood: >1.5 · OK: 1.2–1.5 · Weak: <1.2.\nHow much you win per $1 lost.',
  sqn:          'System Quality Number (Van Tharp). >2.5 tradeable, >3.5 excellent, >5 exceptional.\nRewards high expectancy + many trades.',
  stability:    'How straight the equity curve is. 1.0 = perfect line, <0.7 = bumpy.\nHigher means returns are spread evenly, not from a few lucky trades.',
  rExpectancy:  'Average profit per trade measured in units of risk (R).\n0.3R is solid, 0.5R+ is great.',
  returnDD:     'Net profit ÷ max drawdown. >3 healthy, >5 strong.\nHow much reward per unit of pain.',
  calmar:       'Annual return ÷ max drawdown. >1 decent, >3 excellent.\nSame idea as Return/DD but annualized.',
  sharpe:       'Risk-adjusted return. >1 acceptable, >2 good, >3 excellent.\nPenalizes volatility in returns.',
  maxDD:        'Worst peak-to-valley loss. The realistic pain you must survive to trade this live.',
  symmetry:     'How balanced long and short sides are. 1.0 = perfectly symmetric, 0 = one-sided.\nOne-sided strategies depend on a single market regime.',
  zScore:       'Whether wins and losses cluster (streaky) or alternate randomly.\nLarge |Z| + high probability = non-random streaks. Investigate.',
  exposure:     '% of time money is in the market.\nLow exposure + high return = efficient. High exposure = more market risk.',
  maxConsecLoss:'Longest losing streak observed.\nYou must be financially and psychologically ready for this many losses in a row.',
  dof:          'Roughly: trades minus parameters.\nLow values mean too few trades to justify complexity — overfitting risk.'
};
```

## Markup pattern

Wrap every metric label, not the number:

```html
<!-- vanilla -->
<span class="metric" data-tip="Profit Factor: gross profit ÷ gross loss.
Good: >1.5 · OK: 1.2–1.5 · Weak: <1.2.
How much you win per $1 lost.">Profit Factor</span>: <strong>1.87</strong>
```

```html
<!-- Vue -->
<span class="metric" :data-tip="TOOLTIPS.profitFactor">Profit Factor</span>:
<strong>{{ stats.ProfitFactor.toFixed(2) }}</strong>
```

For touch-device fallback, add `title` mirroring `data-tip`:

```html
<span class="metric" :title="TOOLTIPS.profitFactor" :data-tip="TOOLTIPS.profitFactor">Profit Factor</span>
```

## Threshold-aware tooltips (preferred for scored plugins)

If the plugin scores a metric, reuse the SAME normalization points in the tooltip — don't hand-write thresholds that drift from the scoring code:

```javascript
function tooltipFor(label, points, desc) {
  // points: [[x, score], …]  e.g. [[1.0, 0], [1.3, 50], [2.0, 100]]
  const weak = points[0][0], ok = points[1][0], good = points[2][0];
  return `${label}\n${desc}\nWeak: <${weak} · OK: ${ok} · Good: ${good}+`;
}

const pfPoints = [[1.0, 0], [1.3, 50], [2.0, 100]];
TOOLTIPS.profitFactor = tooltipFor(
  'Profit Factor',
  pfPoints,
  'Gross profit ÷ gross loss.'
);
```

## Composite scores — explain the breakdown

For a single big number (robustness score, grade, etc.), the tooltip must spell out the inputs:

```javascript
const robustnessTip =
  `Robustness: weighted average of 6 pillars.\n` +
  `Profitability ${pScores.profit} · Risk ${pScores.risk} · Consistency ${pScores.consistency}\n` +
  `85+ A · 70+ B · 55+ C · 40+ D`;
```

## When a tooltip isn't enough

If the explanation needs >3 short lines, switch to a `?` button that opens a help panel — don't cram a paragraph into a tooltip:

```html
<h3>Robustness Score
  <button class="help-btn" @click="showHelp = !showHelp">?</button>
</h3>
<div v-if="showHelp" class="help-panel">
  <p>This score combines 6 pillars that together describe…</p>
</div>
```

## Audit workflow

When asked to "add tooltips to plugin X":

1. Read `index.html`. List every metric label rendered (`SQN`, `Profit Factor`, etc.).
2. For each, check: does the surrounding element already have `class="metric"` + `data-tip`?
3. For metrics missing tooltips, propose the addition using either a TOOLTIPS-object reference (preferred) or inline `data-tip` (acceptable for one-off plugins).
4. If the plugin has scoring logic, build threshold-aware tooltips via `tooltipFor(...)` so they can never disagree with the scores.
5. If the plugin already has `locales/`, do NOT inline tooltip text — instead add a `tooltips.*` key in each locale file and reference it via `t('tooltips.profitFactor')`.

## Rules

- Tooltips on derived/composite values (scores, grades, ratings) — **always**.
- Tooltips on raw SQX metrics a beginner wouldn't know — **always** (use the TOOLTIPS table above).
- Tooltips on obvious labels (`Trades`, `Net Profit`, `Win Rate`) — **only if the audience is true beginners**; otherwise skip to avoid noise.
- Never quote copyrighted definitions — write your own plain-language version.
- Keep each tooltip ≤3 short lines. Pattern: **what · how to read · why it matters**.
- Don't put tooltips on decorative elements (icons, separators).

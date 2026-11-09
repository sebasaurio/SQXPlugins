
## 2026-11-09 - Replaced expensive chained Math.max/min with reduce
**Learning:** Found widespread usage of `Math.max(...arr.map(x => x.val))` and `Math.min(...arr.map(x => x.val))` across multiple plugins. The `...` spread operator applied to large mapped arrays creates new objects, performs two passes over the data (map then max/min), and risks exceeding V8's "Maximum call stack size" if the number of trades/data points is in the tens of thousands (SQX standard).
**Action:** Replaced these specific chained calls with `.reduce((max, item) => Math.max(max, item.val), initialValue)`, which requires no intermediate allocations, runs in a single pass, and sidesteps stack limit issues entirely for SQX plugins.


## 2024-05-14 - O(N*M) Loop Optimizations inside SQX Plugins
**Learning:** O(N) array method chains like `.filter(...).reduce(...)` that are nested inside mapping functions cause significant performance degradation when processing large datasets, especially if they re-execute expensive operations like custom date parsers (`getBrokerHour`) on every iteration.
**Action:** Avoid chained array methods when looping over plugins with large datasets like trades. Accumulate data directly using single-pass loops to prevent unnecessary multiple iterations and repetitive function calls.

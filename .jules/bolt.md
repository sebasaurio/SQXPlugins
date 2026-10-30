## 2024-05-30 - Monte Carlo Simulation Optimization
**Learning:** In Monte Carlo simulations, we only need to keep track of the full equity curve for the paths we are actually going to plot (e.g., the first 200). We can avoid generating and storing arrays for the thousands of other simulations, which significantly improves performance, especially since we do things like garbage collecting those arrays.
**Action:** In `Prop Monte Carlo/index.html`, avoid creating the `curve` array and tracking `status` strings for simulations beyond `maxPlot`.

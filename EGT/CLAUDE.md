# EGT — Edge Genuineness Tester — SQX ResultsPlugin

Plugin de StrategyQuant X (SQX 144+) que aplica un **test de permutación estadística** para determinar si el edge de una estrategia supera el rendimiento esperado por azar puro.

## ¿Qué hace?

Cuando el usuario selecciona una estrategia en SQX, este plugin:

1. **Toma la secuencia de P&L por trade** (filtrada por dirección y limpiada del centinela `-99999999`) y ejecuta N permutaciones aleatorias (default 5.000, configurable).
2. **Corrección estadística**: Net Profit, Profit Factor y Sharpe por trade son **invariantes bajo permutación** (sólo dependen del multiset de P&L, no del orden), por lo que el test antiguo siempre producía std≈0 y filas con p=1.0 sin sentido. El test ahora usa métricas **dependientes del orden**:
   - **Max Win Streak** — racha más larga de ganancias consecutivas.
   - **Max Loss Streak** — racha más larga de pérdidas consecutivas.
   - **Max Drawdown** — peor caída de la equity acumulada.
   - **Equity Sharpe** — Sharpe de los retornos de la equity running (no el Sharpe por trade).
3. Compara las métricas originales contra la distribución de permutaciones:
   - Calcula **p-value** para cada métrica (cuántas permutaciones igualan o superan a la real).
   - Calcula el **percentil** de la estrategia dentro de la distribución.
4. **Color del p-value corregido** — ya no está invertido (antes el mal p-value se coloreaba como bueno y viceversa). La semántica del badge de Max DD ahora es **direction-aware**: en métricas donde "mayor es mejor" (streaks de ganancia, equity Sharpe) el badge indica superioridad, y en las que "menor es mejor" (Max DD, racha de pérdidas) indica inferioridad.
5. **Veredicto configurable**: PASS si la estrategia está en el percentil ≥ 95 (threshold ajustable 80–99%).
6. **4 histogramas en grid 2×2** — win streak, loss streak, Max DD y equity Sharpe, cada uno con la métrica real marcada en rojo sobre la distribución permutada.
7. **Filtro de dirección persistente** (Both / Long / Short) con estado vacío "no trades in this direction"; `runTest` usa la secuencia filtrada y los resultados se reinician al cambiar el filtro.
8. **Comparativa Long vs Short** — tabla de métricas reales por dirección con header siempre visible.
9. **Export CSV corregido** — ya no referencia campos eliminados; se genera desde el array de métricas del resultado.

## Mensajes PostMessage utilizados

- `STRATEGY_DATA` — estrategia seleccionada.
- `GET_ORDERS` — fuente: la secuencia de P&L por trade.
- `GET_STATS` — para mostrar las métricas reales en el comparativo.

## Método estadístico

**Test de permutación (Fisher-Pitman)**: preserva la distribución marginal de P&L (cada trade sigue teniendo el mismo valor) pero aleatoriza el orden. Como las métricas agregadas de nivel (Net Profit, PF, Sharpe por trade) no cambian al permutar, el test se centra en métricas **de secuencia** (rachas, drawdown y Sharpe de la equity running) que sí dependen del orden. Si la estrategia produce rachas/drawdown mejores que cualquier orden aleatorio de los mismos P&L, el patrón temporal (secuencia wins/losses) importa → **edge genuino**. Si las métricas caen dentro de la distribución aleatoria, el orden no importa → **la lógica de entrada no añade valor sobre la media**.

## Tech stack

- Vue 3 (`vue.global.prod.js` local).
- Histogramas SVG inline en grid 2×2.
- Generación de números aleatorios y permutación implementada en JS puro.
- Localización: `en`, `es`.

## Archivos del plugin

```
EGT/
├── index.html
├── vue.global.prod.js
├── locales/
│   ├── en.json
│   └── es.json
└── README.md
```

## Cuándo es útil

- **Detectar overfitting de secuencia**: una estrategia con buen P&L medio pero cuyas rachas/drawdown caen dentro del ruido permutado sólo es buena por su media, no por el patrón → su entrada puede no tener valor real.
- **Confirmar robustez** antes de deploy: p-values significativos en las métricas de secuencia dan confianza de que la estructura temporal de wins/losses no es ruido.
- **Evaluar el riesgo de rachas**: la significancia del Max Loss Streak y del Max Drawdown indica si el peor episodio es peor de lo que cabría esperar por azar.
- **Comparar estrategias candidatas** en términos de significancia estadística, no sólo de métricas brutas.

## Limitaciones

- 10.000 simulaciones × 1.000 trades puede tardar 5–10 segundos. Empezar con 1.000 para vista rápida.
- El test **no evalúa las métricas agregadas** (Net Profit, PF, Sharpe por trade): al ser invariantes bajo permutación, no aportan información al test y no aparecen como filas.
- El test preserva la **distribución marginal** de P&L pero destruye cualquier correlación serial real. Es una prueba conservadora — un PASS es señal fuerte de edge genuino.
- Con secuencias muy cortas (pocos trades) la distribución permutada es poco informativa.
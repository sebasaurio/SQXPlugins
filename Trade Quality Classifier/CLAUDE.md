# Trade Quality Classifier — SQX ResultsPlugin

Plugin de StrategyQuant X (SQX 144+) que **clasifica cada trade individualmente por calidad** y detecta si la rentabilidad de la estrategia depende de pocos trades excepcionales.

## ¿Qué hace?

Cuando el usuario selecciona una estrategia en SQX, este plugin:

1. **4 KPIs** (con tooltips explicativos):
   - Total trades.
   - **Concentración top 5** — % del PnL total aportado por los 5 mejores trades.
   - **# outlier wins** — # de trades en el percentil 95+ de PnL.
   - **Trades/semana** — frecuencia media.
2. **Cabecera compacta** con filtro segmentado de dirección **All/Long/Short** persistente y estado vacío "no trades" cuando la dirección seleccionada no tiene operaciones.
3. **3 alertas automáticas** (textos localizados con placeholders):
   - 🚨 **Alta concentración** — top 5 trades > 50% del PnL (la estrategia depende de unos pocos outliers).
   - ⚠️ **Cluster de outliers** — muchos trades en percentil 95+ (señal de suerte estructural, no edge sistemático).
   - ⚠️ **Distribución no normal** — skewness o kurtosis extremos.
4. **Métricas originales vs sin outliers** — tabla comparativa con el top 10% de winners excluidos. Muestra cuánto PnL se conserva, cuánto se pierde, y cómo cambian PF, Win Rate, AvgWin. **Bug crítico corregido**: la versión "sin outliers" ahora elimina de verdad los trades (antes comparaba copias de objetos con `===` y nunca excluía ninguno); se rastrea por índice original.
5. **Veredicto protegido** — no se divide por cero cuando el Net Profit original ≤ 0.
6. **Análisis estadístico de distribución**:
   - **Skewness** (asimetría).
   - **Kurtosis** (peso de colas, excess kurtosis).
   - **Median vs mean trade**.
   - **Histograma de PnL** con líneas de referencia de cero, media y mediana, etiquetas de bin corregidas y barras a ancho completo. **Filtra el sentinel `-99999999`** (trades cancelados).
7. **Top 15 trades** — tabla con los 15 trades más rentables (los outliers se resaltan visualmente).
8. **Stats por dirección** (Long vs Short): count, PF, NetProfit, avg duration, win rate — con cabecera siempre visible.
9. **Simulador de impacto de outliers** — slider para excluir el top X% de winners y ver cómo cambian Net PnL, PF, Win Rate y % de PnL retenido.
10. **"Quality over time"** — tabla trimestral con trades, Net PnL, win rate y concentración top-5 (con mini barras).
11. **Tabla "Worst losers"** — top 10 pérdidas con fecha, dirección, duración y MAE.
12. **Sección de dimensiones no implementadas** — lista explícita de las dimensiones que **requerirían datos OHLC** (no disponibles vía PostMessage) y por tanto están fuera del alcance: dirección vs tendencia del mercado, calidad de entrada vs MAE, volatilidad del día.

## Mensajes PostMessage utilizados

- `STRATEGY_DATA` — estrategia seleccionada.
- `GET_ORDERS` — fuente: la serie completa de trades con su P&L, dirección, duración, etc.
- `GET_STATS` — para mostrar la comparativa con/sin outliers.

## Tech stack

- Vue 3 (`vue.global.prod.js` local).
- Histograma en SVG.
- Cálculo de momentos estadísticos (skewness, kurtosis) en JS puro.
- Localización: `en`, `es` (alertas y textos con placeholders).

## Archivos del plugin

```
Trade Quality Classifier/
├── index.html
├── vue.global.prod.js
├── locales/
│   ├── en.json
│   └── es.json
└── README.md
```

## Cuándo es útil

- **Detectar estrategias "lottery ticket"** — alta rentabilidad aparente sostenida por 1–2 trades outliers. Si la concentración top-5 > 50%, la probabilidad de repetir esos trades en live es bajísima.
- **Evaluar la "mean" vs "median"** — si median << mean, hay outliers inflando la media; el mean es una métrica poco fiable.
- **Detectar distribuciones patológicas** — kurtosis > 5 indica una distribución extremadamente tail-heavy.
- **Comparar Long vs Short** cuando la estrategia es híbrida.
- **Cuánto dependes de los outliers** — el simulador de impacto te dice cuánto PnL conservas si excluyes el top X% de winners.
- **Decidir si vale la pena desplegar la estrategia** aunque las métricas brutas sean buenas, si la dependencia de outliers es alta.

## Limitaciones

- **Concentración > 80%** = estrategia muy dependiente de pocos trades grandes. Riesgo alto de no repetirse en live.
- **Kurtosis > 5** = la media es muy poco fiable; reportar mediana en su lugar.
- El simulador de impacto excluye winners por % **relativo** del trade count — los resultados dependen del tamaño de la muestra.
- Las dimensiones OHLC (volatilidad, distancia a EMAs) no son accesibles vía PostMessage — listadas como "no implementadas" explícitamente.
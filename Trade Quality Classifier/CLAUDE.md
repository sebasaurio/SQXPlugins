# Trade Quality Classifier — SQX ResultsPlugin

Plugin de StrategyQuant X (SQX 144+) que **clasifica cada trade individualmente por calidad** y detecta si la rentabilidad de la estrategia depende de pocos trades excepcionales.

## ¿Qué hace?

Cuando el usuario selecciona una estrategia en SQX, este plugin:

1. **4 KPIs**:
   - Total trades.
   - **Concentración top 5** — % del PnL total aportado por los 5 mejores trades.
   - **# outlier wins** — # de trades en el percentil 95+ de PnL.
   - **Trades/semana** — frecuencia media.
2. **3 alertas automáticas**:
   - 🚨 **Alta concentración** — top 5 trades > 50% del PnL (la estrategia depende de unos pocos outliers).
   - ⚠️ **Cluster de outliers** — muchos trades en percentil 95+ (señal de suerte estructural, no edge sistemático).
   - ⚠️ **Distribución no normal** — skewness o kurtosis extremos.
3. **Métricas originales vs sin outliers** — tabla comparativa con el top 10% de winners excluidos. Muestra cuánto PnL se conserva, cuánto se pierde, y cómo cambian PF, Win Rate, AvgWin.
4. **Análisis estadístico de distribución**:
   - **Skewness** (asimetría).
   - **Kurtosis** (peso de colas, excess kurtosis).
   - **Median vs mean trade**.
   - **Histograma de PnL** de todos los trades.
5. **Top 15 trades** — tabla con los 15 trades más rentables (los outliers se resaltan visualmente).
6. **Stats por dirección** (Long vs Short): count, PF, NetProfit, avg duration, win rate.
7. **Sección de dimensiones no implementadas** — lista explícita de las dimensiones que **requerirían datos OHLC** (no disponibles vía PostMessage) y por tanto están fuera del alcance: dirección vs tendencia del mercado, calidad de entrada vs MAE, volatilidad del día.

## Mensajes PostMessage utilizados

- `STRATEGY_DATA` — estrategia seleccionada.
- `GET_ORDERS` — fuente: la serie completa de trades con su P&L, dirección, duración, etc.
- `GET_STATS` — para mostrar la comparativa con/sin outliers.

## Tech stack

- Vue 3 (`vue.global.prod.js` local).
- Histograma en SVG.
- Cálculo de momentos estadísticos (skewness, kurtosis) en JS puro.
- Localización: `en`, `es`.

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
- **Decidir si vale la pena desplegar la estrategia** aunque las métricas brutas sean buenas, si la dependencia de outliers es alta.

## Limitaciones

- **Concentración > 80%** = estrategia muy dependiente de pocos trades grandes. Riesgo alto de no repetirse en live.
- **Kurtosis > 5** = la media es muy poco fiable; reportar mediana en su lugar.
- Las dimensiones OHLC (volatilidad, distancia a EMAs) no son accesibles vía PostMessage — listadas como "no implementadas" explícitamente.

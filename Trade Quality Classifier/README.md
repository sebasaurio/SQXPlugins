# Trade Quality Classifier — SQX 144+ Plugin

Plugin para StrategyQuant X 144+ que clasifica cada trade individualmente por calidad y detecta si la rentabilidad de la estrategia depende de pocos trades excepcionales.

## 🎯 Qué hace

Cuando clicas una estrategia en SQX, este plugin muestra:

1. **4 KPIs** (con tooltips):
   - Total trades
   - Concentración top 5 (% del PnL total)
   - # outlier wins (PnL ≥ percentil 95)
   - Trades/semana (frecuencia media)
2. **Filtro segmentado de dirección** (All/Long/Short) persistente, con estado vacío "no trades"
3. **3 alertas automáticas** (textos localizados):
   - 🚨 Alta concentración: top 5 trades > 50% del PnL
   - ⚠️ Cluster de outliers: muchos trades en percentil 95+
   - ⚠️ Distribución no normal: skewness o kurtosis extremos
4. **Métricas originales vs sin outliers** (top 10% winners excluidos) — para ver cuánto PnL se conserva sin las grandes winners. **Bug corregido**: ahora sí elimina los trades (antes no excluía ninguno)
5. **Veredicto protegido** — sin división por cero si el Net Profit ≤ 0
6. **Análisis estadístico de distribución**:
   - Skewness (asimetría)
   - Kurtosis (peso de colas, excess)
   - Median vs mean trade
   - Histograma de PnL con líneas cero/media/mediana y filtro de trades cancelados (`-99999999`)
7. **Tabla Top 15 trades** más rentables (resaltados los outliers)
8. **Stats por dirección** (Long vs Short): count, PF, NetProfit, avg duration, win rate
9. **Simulador de impacto de outliers** — slider para excluir el top X% de winners: Net PnL, PF, Win Rate, % retenido
10. **"Quality over time"** — tabla trimestral con trades, Net PnL, win rate y concentración top-5 (mini barras)
11. **Tabla "Worst losers"** — top 10 pérdidas con fecha, dirección, duración y MAE
12. **Sección de dimensiones no implementadas** (requieren OHLC): dirección vs tendencia, calidad de entrada vs MAE, volatilidad

## 📦 Instalación

```
[Tu instalación SQX]/user/extend/ResultsPlugins/Trade Quality Classifier/
├── index.html
├── vue.global.prod.js
├── locales/{en,es}.json
└── README.md
```

## 🐛 Troubleshooting

- **"Sin outliers" no cambia nada**: corregido — la versión sin outliers ahora rastrea los índices originales y elimina de verdad el top 10% de winners.
- **Concentración > 80%**: estrategia muy dependiente de pocos trades grandes. Riesgo de no repetirse en live.
- **Kurtosis > 5**: distribución extremadamente tail-heavy. La media es una métrica muy poco fiable.
- **Histograma con picos raros**: los trades cancelados (PnL sentinel `-99999999`) ahora se filtran y no distorsionan el histograma.

## 📚 Notas

- Alertas y textos localizados en `en`/`es` con placeholders.
- Filtro de dirección persistente; los simuladores se recalculan según la dirección seleccionada.
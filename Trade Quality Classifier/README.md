# Trade Quality Classifier — SQX 144+ Plugin

Plugin para StrategyQuant X 144+ que clasifica cada trade individualmente por calidad y detecta si la rentabilidad de la estrategia depende de pocos trades excepcionales.

## 🎯 Qué hace

Cuando clicas una estrategia en SQX, este plugin muestra:

1. **4 KPIs**:
   - Total trades
   - Concentración top 5 (% del PnL total)
   - # outlier wins (PnL ≥ percentil 95)
   - Trades/semana (frecuencia media)
2. **3 alertas automáticas**:
   - 🚨 Alta concentración: top 5 trades > 50% del PnL
   - ⚠️ Cluster de outliers: muchos trades en percentil 95+
   - ⚠️ Distribución no normal: skewness o kurtosis extremos
3. **Métricas originales vs sin outliers** (top 10% winners excluidos) — para ver cuánto PnL se conserva sin las grandes winners
4. **Análisis estadístico de distribución**:
   - Skewness (asimetría)
   - Kurtosis (peso de colas, excess)
   - Median vs mean trade
   - Histograma de PnL
5. **Tabla Top 15 trades** más rentables (resaltados los outliers)
6. **Stats por dirección** (Long vs Short): count, PF, NetProfit, avg duration, win rate
7. **Sección de dimensiones no implementadas** (requieren OHLC): dirección vs tendencia, calidad de entrada vs MAE, volatilidad

## 📦 Instalación

```
[Tu instalación SQX]/user/extend/ResultsPlugins/Trade Quality Classifier/
├── index.html
├── vue.global.prod.js
├── locales/{en,es}.json
└── README.md
```

## 🐛 Troubleshooting

- **Concentración > 80%**: estrategia muy dependiente de pocos trades grandes. Riesgo de no repetirse en live.
- **Kurtosis > 5**: distribución extremadamente tail-heavy. La media es una métrica muy poco fiable.
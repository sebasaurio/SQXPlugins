# Edge Decay Analyzer v2 — SQX 144+ Plugin

Plugin para StrategyQuant X 144+ (versión 2) que monitoriza la evolución temporal del edge de una estrategia usando ventanas rolling, Mann-Kendall y proyecciones lineales.

## 🎯 Diferenciación vs `Edge Decay & Max Loss Analyzer` original

Este plugin **NO reemplaza** al original — coexiste con él. El original se enfoca en:
- Score de calidad 0-100 con grado A-F
- 4 pilares ponderados
- Comparativa IS vs OOS agregada
- XS por año

**Este v2 se enfoca en**:
- **Ventanas rolling configurables** (semanal/mensual/trimestral/semestral/anual + overlap)
- **Mann-Kendall test** para tendencia monótona por métrica
- **Proyección lineal** → estimación de cuándo PF alcanzaría 1.0
- **Detección de structural breaks** (cambio permanente en la media)
- Alertas de degradación en tiempo

## 🎯 Qué hace

Cuando clicas una estrategia en SQX, este plugin muestra:

1. **Selector de window size + overlap**
2. **4 KPIs**: # ventanas, tendencia general (STABLE/IMPROVING/DECAYING), # structural breaks, estimación de tiempo a PF=1.0
3. **3 alertas automáticas**:
   - 🚨 Edge decay en ≥2 métricas (Mann-Kendall p<0.05 con τ<0)
   - ⚠️ Structural break detectado
   - ⚠️ Caída de PF >20% entre early y recent windows
4. **Comparativa IS vs OOS** (4 métricas lado a lado con delta)
5. **4 line charts SVG** (uno por métrica: PF, Win Rate, Expectancy, AvgWin/Loss ratio) con:
   - Puntos por ventana
   - Threshold de break-even (línea roja discontinua)
   - Regresión lineal proyectada (línea naranja)
6. **Mann-Kendall por métrica**: τ, p-value, verdict badge (INCREASING/DECREASING/NO TREND)
7. **First half vs second half mean** para detectar shift

## 📦 Instalación

```
[Tu instalación SQX]/user/extend/ResultsPlugins/Edge Decay Analyzer v2/
├── index.html
├── vue.global.prod.js
├── locales/{en,es}.json
└── README.md
```

## 🐛 Troubleshooting

- **"Not enough trades to compute rolling windows"**: necesitas al menos ~20 trades Y que el rango temporal sea ≥ 2× el window size.
- **"NEVER" en PF→1.0**: la tendencia Mann-Kendall no es significativamente negativa, o la pendiente es positiva.

## 📚 Métodos estadísticos

- **Mann-Kendall**: test no paramétrico para tendencia monótona. Calcula S = Σ sign(xj-xi) y compara contra distribución normal. Robusto a outliers.
- **Linear regression**: mínimos cuadrados ordinarios para proyección de tendencia.
- **Structural break**: comparación t-test entre primera mitad y segunda mitad de la serie. Si |t|>2, marca como break.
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

1. **Controles siempre visibles**: filtro de dirección (Both/Long/Short) + window size + overlap; cambiar la dirección re-solicita los datos
2. **4 KPIs**: # ventanas, tendencia general (STABLE/IMPROVING/DECAYING), # structural breaks, estimación de tiempo a PF=1.0
3. **3 alertas automáticas** (localizadas en/es con placeholders):
   - 🚨 Edge decay en ≥2 métricas (Mann-Kendall p<0.05 con τ<0)
   - ⚠️ Structural break detectado
   - ⚠️ Caída de PF >20% entre early y recent windows
4. **Comparativa IS vs OOS** (4 métricas lado a lado con delta) calculada del `SampleType` (10/20) por trade de las órdenes — siempre visible
5. **4 line charts SVG responsivos** (uno por métrica: PF, Win Rate, Expectancy, AvgWin/Loss ratio) con `ResizeObserver`, gridlines y etiquetas de valores/fechas:
   - Puntos por ventana
   - Threshold de break-even (línea roja discontinua)
   - Regresión lineal proyectada (línea naranja)
6. **Mann-Kendall por métrica**: τ, p-value, verdict badge (INCREASING/DECREASING/NO TREND) con estilo `.verdict-badge`
7. **First half vs second half mean** para detectar shift

## 🐛 Fixes incluidos en esta versión

- **Proyección de break-even**: se eliminó el operador bitwise `~0.5` que producía días negativos; ahora usa el paso real de solapamiento.
- **Badges de verdict**: se añadió el CSS `.verdict-badge` que faltaba.
- **Comparativa IS vs OOS**: ahora se calcula del `SampleType` por trade de las órdenes (antes dependía de un campo que `STATS_RESPONSE` no incluye y nunca se mostraba).
- **configError**: si la configuración de ventanas produce muy pocas ventanas, se muestra un mensaje claro.
- Los PnL centinela `-99999999` se filtran.

## 📦 Instalación

```
[Tu instalación SQX]/user/extend/ResultsPlugins/Edge Decay Analyzer v2/
├── index.html
├── vue.global.prod.js
├── locales/{en,es}.json
└── README.md
```

## 🐛 Troubleshooting

- **"Not enough trades to compute rolling windows" / configError**: necesitas al menos ~20 trades Y que el rango temporal sea ≥ 2× el window size. Prueba con una ventana más pequeña o sin overlap.
- **"NEVER" en PF→1.0**: la tendencia Mann-Kendall no es significativamente negativa, o la pendiente es positiva.
- **La comparativa IS vs OOS no sale / salen pocas ventanas**: la estrategia debe tener órdenes etiquetadas con `SampleType` 10 (in-sample) y 20 (out-of-sample).

## 📚 Métodos estadísticos

- **Mann-Kendall**: test no paramétrico para tendencia monótona. Calcula S = Σ sign(xj-xi) y compara contra distribución normal. Robusto a outliers.
- **Linear regression**: mínimos cuadrados ordinarios para proyección de tendencia.
- **Structural break**: comparación t-test entre primera mitad y segunda mitad de la serie. Si |t|>2, marca como break.
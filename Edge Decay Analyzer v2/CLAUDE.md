# Edge Decay Analyzer v2 — SQX ResultsPlugin

Plugin de StrategyQuant X (SQX 144+) que monitoriza la **evolución temporal del edge** de una estrategia usando ventanas rolling, Mann-Kendall y proyecciones lineales. **Coexiste** con `Edge Decay & Max Loss Analyzer`, no lo reemplaza.

## ¿Qué hace?

Cuando el usuario selecciona una estrategia en SQX, este plugin:

1. **Selector de window size + overlap** — el usuario puede elegir ventanas semanales, mensuales, trimestrales, semestrales o anuales, con un % de solapamiento configurable.
2. **4 KPIs** — # ventanas analizadas, tendencia general (STABLE / IMPROVING / DECAYING), # structural breaks detectados, estimación de tiempo hasta que el Profit Factor llegue a 1.0.
3. **3 alertas automáticas**:
   - 🚨 **Edge decay** en ≥2 métricas (Mann-Kendall p<0.05 con τ<0).
   - ⚠️ **Structural break** detectado (cambio permanente en la media de una métrica).
   - ⚠️ **Caída de PF >20%** entre la primera mitad y la segunda mitad de la serie.
4. **Comparativa IS vs OOS** de 4 métricas lado a lado con delta.
5. **4 line charts SVG** (uno por métrica: PF, Win Rate, Expectancy, AvgWin/Loss ratio) con:
   - Un punto por ventana.
   - Threshold de break-even (línea roja discontinua).
   - Regresión lineal proyectada (línea naranja).
6. **Mann-Kendall por métrica** — τ, p-value, verdict badge (INCREASING / DECREASING / NO TREND).
7. **First half vs second half mean** — comparación de medias para detectar shift.

## Mensajes PostMessage utilizados

- `STRATEGY_DATA` — estrategia seleccionada.
- `GET_ORDERS` — fuente principal: calcula todas las métricas por ventana a partir de la serie de trades.
- `GET_STATS` con `sampleType: '10'` / `'20'` — para la comparativa IS vs OOS.

## Métodos estadísticos

- **Mann-Kendall** — test no paramétrico para tendencia monótona. Calcula S = Σ sign(xj − xi) y compara contra la distribución normal. Robusto a outliers.
- **Regresión lineal** — mínimos cuadrados ordinarios para proyectar la tendencia a futuro.
- **Structural break** — t-test entre la primera mitad y la segunda mitad de la serie. Si |t| > 2, marca como break.

## Tech stack

- Vue 3 (`vue.global.prod.js` local).
- Visualizaciones SVG inline (line charts, badges).
- Localización: `en`, `es`.

## Archivos del plugin

```
Edge Decay Analyzer v2/
├── index.html
├── vue.global.prod.js
├── locales/
│   ├── en.json
│   └── es.json
└── README.md
```

## Cuándo es útil

- **Detectar degradación temprana del edge** antes de que se manifieste en el drawdown final.
- **Estimar cuánto tiempo más** la estrategia puede seguir siendo rentable bajo la tendencia observada.
- **Diferenciar** entre una pérdida temporal (regresión a la media) y un cambio permanente del régimen (structural break).
- Comparar **estabilidad de varias estrategias** en el tiempo.

## Diferenciación con `Edge Decay & Max Loss Analyzer`

| Aspecto | Original | v2 |
|---|---|---|
| Granularidad | Score agregado IS vs OOS | Serie temporal con ventanas |
| Test de tendencia | No | Mann-Kendall por métrica |
| Proyección futura | No | Regresión lineal → cuándo PF=1.0 |
| Structural breaks | No | Sí |
| Score compuesto | Sí (0–100) | No (tendencia + alertas) |

## Limitaciones

- Necesita al menos ~20 trades Y que el rango temporal cubra ≥2× el window size elegido.
- Mann-Kendall requiere series relativamente largas; con pocas ventanas el p-value no es informativo.
- El Mann-Kendall **no captura no-monotonicidad**: una V perfecta pasa por 0 y vuelve a subir no se detecta como decay.

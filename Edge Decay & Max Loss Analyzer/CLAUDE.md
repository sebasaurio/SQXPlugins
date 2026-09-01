# Edge Decay & Max Loss Analyzer — SQX ResultsPlugin

Plugin de StrategyQuant X (SQX 144+) que analiza la **calidad del edge** de cada estrategia y mide cuánto degrada del In-Sample (IS) al Out-of-Sample (OOS).

## ¿Qué hace?

Cuando el usuario selecciona una estrategia en SQX, este plugin:

1. **Score 0–100** de calidad del edge con grado A–F.
2. **Desglose en 4 pilares** ponderados:
   - **Rentabilidad** — cuánto gana la estrategia por trade y por unidad de riesgo.
   - **Consistencia** — estabilidad de la equity curve, % de días/meses positivos.
   - **Gestión de Riesgo** — profundidad y duración del drawdown, recovery time.
   - **Calidad de Entrada** — repetibilidad de la señal, distancia a MAE/MFE, R-Expectancy.
3. **Comparativa IS vs OOS** de las métricas clave con decay (% de caída) y veredicto por métrica.
4. **XS (calidad de entradas) año por año** — visualización clara de la evolución temporal.
5. **Análisis de trades concurrentes** — detecta si la estrategia depende de "Allow Duplicate Trades" (señal de riesgo: pocas señales reales producen muchos fills artificiales).

## Mensajes PostMessage utilizados

- `STRATEGY_DATA` — estrategia seleccionada.
- `GET_STATS` con `sampleType: '10'` (IS) y `'20'` (OOS) para comparar ambas muestras.
- `GET_ORDERS` — para análisis de trades concurrentes y series temporales año a año.

## Tech stack

- Vue 3 (`vue.global.prod.js` local).
- Visualizaciones SVG (barras de pilares, líneas temporales).
- Localización: `en`, `es`.

## Archivos del plugin

```
Edge Decay & Max Loss Analyzer/
├── index.html
├── vue.global.prod.js
├── locales/
│   ├── en.json
│   └── es.json
└── README.md
```

## Cuándo es útil

- **Comparar la calidad** de varias estrategias candidatas con un único número agregable (0–100).
- Detectar **sobreoptimización** (overfitting): si la comparativa IS vs OOS muestra caídas grandes, la estrategia probablemente esté curva-fitted.
- Diagnosticar **puntos débiles concretos** (qué pilar falla) en una estrategia que parece buena en agregado.
- Verificar que la estrategia no use **trucos de duplicates** para inflar su equity curve.

## Diferenciación con `Edge Decay Analyzer v2`

Este plugin entrega un **score compuesto** y un análisis agregado IS vs OOS. La versión `v2` entrega un análisis **temporal** con ventanas rolling, Mann-Kendall y proyección de cuándo el edge colapsa. Son complementarios.

## Limitaciones

- Requiere que el backtest tenga **periodo OOS configurado**; sin él, la comparativa no se puede hacer.
- El score es heurístico: los pesos de los 4 pilares están hard-coded y reflejan la práctica común, no una verdad universal.

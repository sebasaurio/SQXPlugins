# OOSDegradationScorecard — SQX ResultsPlugin

Plugin de StrategyQuant X (SQX 144+) que **compara el rendimiento In-Sample (IS) vs Out-of-Sample (OOS)** de una estrategia, detecta overfit y cuantifica cómo sobrevive la estrategia a datos no vistos. Emite una **carta de grado (A–F)** con desglose de hallazgos.

## ¿Qué hace?

Cuando el usuario selecciona una estrategia en SQX, este plugin:

1. **Valida que exista periodo OOS** — si no, muestra un banner explicando que no se puede computar la degradación.
2. **Evalúa la adecuación de la muestra OOS** con un label narrativo:
   - **Strong sample** (suficiente para conclusiones sólidas).
   - **Sufficient sample** (dirección general, tratar números exactos con cuidado).
   - **Weak sample** (estadísticamente débil; el grado es informativo pero no concluyente).
   - **Inadequate sample** (muy pocos trades; el grado es anecdótico).
3. **Calcula un score 0–100 y un grado A–F**:
   - **A** — Fully preserved.
   - **B** — Held up with minor decay.
   - **C** — Mixed — some metrics decayed.
   - **D** — Significant degradation.
   - **F** — Likely overfit.
4. **Tabla de comparación de 10 métricas** lado a lado (IS / OOS / Δ% / Score por métrica): Profit Factor, R-Expectancy, Win Rate, Max DD %, Return/DD, Sharpe Ratio, SQN, Stability, Profit/Month, Long/Short Symmetry, Trade Count.
5. **Hallazgos narrativos** — frases generadas automáticamente que describen qué métricas se mantuvieron, cuáles decayeron, y cuáles colapsaron (con tooltip por métrica).
6. **Tooltips de ayuda** en cada métrica con umbrales Weak/OK/Good y explicación de por qué importa.

## Mensajes PostMessage utilizados

- `STRATEGY_DATA` — estrategia seleccionada.
- `GET_STATS` con `sampleType: '10'` (IS) y `'20'` (OOS) — fuente de todas las métricas comparadas.
- `GET_ORDERS` — para validar el conteo de trades por muestra y otros checks.

## Tech stack

- Vue 3 (`vue.global.prod.js` local).
- Render basado en CSS variables para theming.
- Localización: `en` (sólo inglés en la versión actual).

## Archivos del plugin

```
OOSDegradationScorecard/
├── index.html
├── vue.global.prod.js
└── locales/
    └── en.json
```

## Cuándo es útil

- **Antes de pasar una estrategia a live** — un grado A o B es una buena señal de que el edge no es sólo curve-fitting.
- **Comparar candidatas** rápidamente con una sola letra agregable.
- **Diagnosticar por qué** una estrategia falla OOS (qué métrica específica colapsó).
- **Comunicar** la robustez a terceros (el grado A–F es fácil de entender).

## Hallazgos típicos que detecta

- *"Profit Factor fell below 1.0 — strategy is unprofitable Out-of-Sample."*
- *"Expectancy flipped sign — average trade is now a loss."*
- *"Max drawdown more than doubled (X% → Y%)."*
- *"Sharpe Ratio fell below zero — risk-adjusted return is negative."*
- *"Out-of-Sample period is unprofitable."*

## Limitaciones

- El score y el grado son **heurísticos** basados en umbrales relativos; no reemplazan un walk-forward matrix.
- Sin periodo OOS configurado en el backtest, el plugin no puede computar nada.
- El disclaimer del plugin incluye: *"passing this scorecard does not guarantee live performance"*.

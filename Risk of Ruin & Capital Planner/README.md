# Risk of Ruin & Capital Planner — SQX 144+ Plugin

Plugin para StrategyQuant X 144+ que calcula **intervalos de confianza (bootstrap)** de los resultados reales de una estrategia y simula **la probabilidad de ruina** para distintos tamaños de riesgo, para planificar el capital y el sizing de una cuenta demo/real.

## 🎯 Qué hace

Cuando clicas una estrategia en SQX, este plugin:

1. **KPIs** — win rate, payoff (avg win ÷ avg loss), **Kelly f\*** (y medio-Kelly) y riesgo recomendado.
2. **Bootstrap** (remuestreo del P&L real de los trades) — P50/P95/P99 de Net Profit, Profit Factor, Expectancy y Max Drawdown, más **P(rentable)** = % de historias remuestreadas que terminan en beneficio.
3. **Capital mínimo** — 2× el Max DD P99 del bootstrap (el peor drawdown plausible en divisa del backtest).
4. **Riesgo de ruina por tamaño de riesgo** (0.25 / 0.5 / 1 / 2 / 3 / 5%):
   - Simula M trayectorias de cuenta remuestreando los **R-multiples reales** de la estrategia.
   - Para cada nivel: **P(ruina)** (equity toca el suelo), **P(lograr objetivo)**, equity final mediana y **Max DD P99**.
   - **Recomendado** = mayor riesgo con P(ruina) < 1% — el sizing con el que empezar la demo.
5. **Trayectoria media de la cuenta** por nivel de riesgo (canvas), con líneas de RUIN y TARGET.
6. **Matriz de recuperación** — drawdown 5–50% → ganancia necesaria para recuperar (dd/(1−dd)).
7. Parámetros configurables: capital inicial, objetivo de ganancia %, suelo de ruina % (default 50, estilo prop firm) y nº de simulaciones (200–2.000).
8. **Filtro de dirección persistente** (All/Long/Short) — recalcula todo.

## 📦 Instalación

Copia la carpeta `Risk of Ruin & Capital Planner` a `[Tu instalación SQX]/user/extend/ResultsPlugins/` y reinicia SQX (o reload).

```
Risk of Ruin & Capital Planner/
├── index.html
├── vue.global.prod.js
├── locales/{en,es}.json
└── README.md
```

## 🐛 Troubleshooting

- **"No hay suficientes trades"**: mínimo 5 trades. Con <50 el bootstrap y las curvas de ruina son muy ruidosos.
- **Kelly 0%**: la estrategia no tiene edge en los parámetros win rate/payoff → el plugin lo avisa; no uses sizing agresivo.
- **Simulación lenta**: usa 500 simulaciones para vista rápida, 2.000 para curvas estables.

## 📚 Notas

- El simulador remuestrea los **R-multiples reales** (incluye la distribución empírica de tamaños de win/loss), pero asume trades **i.i.d.** — no captura rachas ni correlación serial. Es una cota optimista.
- La P(ruina) usa un suelo del 50% por defecto (estilo prop firm), configurable.
- Kelly es informativo, no una recomendación: apostar por encima de Kelly completo reduce crecimiento y aumenta ruina.
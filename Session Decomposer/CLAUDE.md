# Session Decomposer — SQX ResultsPlugin

Plugin de StrategyQuant X (SQX 144+) que **descompone el rendimiento de una estrategia por sesión de mercado** (Asia, Londres, Overlap, NY, Off-hours) y genera alertas + simulador de filtro de horario.

## ¿Qué hace?

Cuando el usuario selecciona una estrategia en SQX, este plugin:

1. **4 KPIs** — total trades, mejor sesión, peor sesión, P&L neto.
2. **Tabla de métricas por sesión** — # trades, % del total, P&L, Profit Factor, Win Rate, duración promedio, Max DD %.
3. **Significancia estadística** — Mann-Whitney U pairwise test entre sesiones (badge ⚠ SIG en sesiones significativamente diferentes).
4. **Alertas automáticas**:
   - Sesiones con PF < 1 + suficiente volumen.
   - Concentración excesiva en una sola sesión.
5. **Bar chart** de P&L por sesión.
6. **Heatmap hora × día de la semana** con expectancy por celda (rojo = negativo, verde = positivo).
7. **Simulador de filtro de horario** — modo auto (excluir sesiones con PF<1) o manual; calcula impacto en P&L, PF y Win Rate.

## Mensajes PostMessage utilizados

- `STRATEGY_DATA` — estrategia seleccionada.
- `GET_ORDERS` — fuente: `OpenTime` de cada trade se mapea a la sesión según el timezone del broker.

## Timezone

- Por defecto **Exness UTC+2 / UTC+3**.
- Selector de **-12 a +12** para cualquier broker.
- Si el heatmap aparece vacío, el broker TZ es probablemente incorrecto — empezar probando UTC+0.

## Tech stack

- Vue 3 (`vue.global.prod.js` local).
- Bar charts y heatmaps en SVG/Canvas.
- Mann-Whitney U test implementado en JS puro.
- Localización: `en`, `es`.

## Archivos del plugin

```
Session Decomposer/
├── index.html
├── vue.global.prod.js
├── locales/
│   ├── en.json
│   └── es.json
└── README.md
```

## Cuándo es útil

- **Detectar si tu estrategia depende de una sesión concreta** (ej. sólo Londres) y el riesgo que eso implica.
- **Generar un filtro horario** para SQX que restrinja la estrategia a las sesiones donde es rentable.
- **Comparar显著性** estadística entre sesiones para evitar conclusiones por ruido.
- **Optimizar horarios** de trading personal (si operas manualmente).

## Limitaciones

- Necesita al menos 10 trades con timestamps válidos.
- La clasificación Asia/Londres/NY/Overlap asume las definiciones estándar de forex; para otros mercados (crypto 24/7) puede requerir ajuste manual.
- El simulador de filtro es una aproximación: no recalcula drawdown trade a trade, sólo métricas agregadas.

# Cost Reality Check — SQX 144+ Plugin

Plugin para StrategyQuant X 144+ que estima **cuánto del edge del backtest sobrevive a los costes reales de ejecución** (spread, slippage, swap) y decide si una estrategia es candidata realista para demo/live.

## 🎯 Qué hace

Cuando clicas una estrategia en SQX, este plugin:

1. **Coste base real** — calcula lo que el backtest ya pagó en comisiones + swap y slippage modelado, como % del beneficio bruto.
2. **Escenarios de coste en vivo** — spread y slippage en pips configurables (globales o por símbolo), más swap overnight opcional:
   - Presets rápidos: Conservador / Realista / Pesimista / Extremo.
   - **Pip value por trade** = |P&L| ÷ |ProfitLossPips| — escala el coste al tamaño real de cada trade.
3. **Recálculo completo** — P&L, PF, expectancy y equity curve ajustados restando el coste asumido de cada trade.
4. **Coste break-even** — los pips extra por trade que llevarían el beneficio neto a cero (el margen de edge).
5. **Veredicto** — SURVIVES / THIN / KILLED / NO EDGE según el PF ajustado (1.3 / 1.1 umbrales).
6. **Curva de equity overlay** (canvas) — backtest vs ajustada a costes.
7. **Impacto por símbolo** — tabla con pip value, spread/slippage editables por símbolo, P&L ajustado y veredicto.
8. **Exposición overnight/gap** — % de trades mantenidos >1 día, fin de semana y cerrados por EndOfDay/EndOfWeek.
9. Alertas automáticas: coste consume >50% del beneficio, >40% exposición overnight, falta de datos de pips.
10. **Filtro de dirección persistente** (All/Long/Short) — todo se recalcula localmente.

## 📦 Instalación

Copia la carpeta `Cost Reality Check` (con `index.html` y `vue.global.prod.js`) a `[Tu instalación SQX]/user/extend/ResultsPlugins/` y reinicia SQX (o usa el icono de reload en Results).

```
Cost Reality Check/
├── index.html
├── vue.global.prod.js
├── locales/{en,es}.json
└── README.md
```

## 🐛 Troubleshooting

- **"Faltan datos de pips"**: el databank no exporta `ProfitLossPips` por trade. SQX solo los calcula si están activados en la configuración del backtest. Sin ellos, los costes se estiman con el pip value medio por símbolo.
- **Veredicto KILLED en Preset Realista**: el edge no cubre spread+slippage típicos → no fondear aún.
- **Spread por símbolo**: edita las celdas de la tabla para sobreescribir el valor global (reset con ↺).

## 📚 Notas

- El modelo asume spread de ida y vuelta (entrada+salida) + slippage total por trade, expresado en pips y convertido a dinero con el pip value del trade.
- El swap añadido es una capa de estrés extra (el swap del backtest ya está dentro de CommSwap).
- El disclaimer especifica: la estimación de costes en vivo se basa en supuestos del usuario y la ejecución real puede variar.
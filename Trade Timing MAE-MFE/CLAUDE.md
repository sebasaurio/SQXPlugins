# Trade Timing MAE-MFE — SQX ResultsPlugin

Plugin de StrategyQuant X (SQX 144+) que **mide la calidad del timing de entrada y salida** usando MAE (Maximum Adverse Excursion) y MFE (Maximum Favorable Excursion).

## ¿Qué hace?

Cuando el usuario selecciona una estrategia en SQX, este plugin:

1. **4 KPIs**:
   - **Entry efficiency** = 1 − MAE / (MAE + MFE). Qué tan buena es la entrada (0.5 = aleatoria, 1.0 = perfecta).
   - **Exit efficiency** = PnL / MFE. Qué tanto profit se captura del máximo disponible.
   - **MFE capture %** — % del MFE capturado en trades ganadores (cuánto profit dejas en la mesa).
   - **Avg MAE** — drawdown promedio dentro del trade.
2. **Scatter plot SVG** de MAE × MFE con:
   - Cada trade como un punto (verde ganador, rojo perdedor).
   - Líneas de mediana MAE y MFE.
   - Hover muestra detalles del trade (PnL, dirección, duración, etc.).
3. **Diagnósticos automáticos**:
   - "Captures only X% of available MFE" → revisar el TP (Profit Target).
   - "Low entry efficiency" → revisar el trigger de entrada.
   - "Losing trades have much higher MAE than average" → el SL se está saltando.
   - "Good timing detected" → todo OK.
4. **Distribuciones de eficiencia** — histogramas de entry efficiency y exit efficiency.
5. **Simulador de mejora** — "¿Cuánto subiría el PnL si mejoraras la exit efficiency en X%?".

## Mensajes PostMessage utilizados

- `STRATEGY_DATA` — estrategia seleccionada.
- `GET_ORDERS` — fuente: cada trade lleva `MAE`, `MFE`, `MAEPips`, `MFEPips`, `ProfitLoss` y dirección.

## Tech stack

- Vue 3 (`vue.global.prod.js` local).
- Scatter plot en **SVG inline** (no Canvas), por lo que no requiere `ResizeObserver`.
- Localización: `en`, `es`.

## Archivos del plugin

```
Trade Timing MAE-MFE/
├── index.html
├── vue.global.prod.js
├── locales/
│   ├── en.json
│   └── es.json
└── README.md
```

## Cuándo es útil

- **Diagnosticar por qué una estrategia tiene drawdowns** — si el avg MAE de los perdedores es muy alto, el SL no se respeta (slippage, gap, etc.).
- **Mejorar la captura de profit** — si el MFE capture % es bajo, los TPs están mal calibrados (sales demasiado pronto).
- **Detectar entradas mediocres** — entry efficiency baja indica que la señal se activa lejos del punto óptimo.
- **Simular el upside** de una mejora en exit efficiency antes de tocar la estrategia.

## Limitaciones

- El databank debe **exportar los campos MAE/MFE por trade**. SQX los calcula sólo si están activados en la configuración del backtest. Si el databank no los trae, el plugin muestra "Not enough trades with MAE/MFE data".
- El simulador de mejora asume que la mejora de exit efficiency se aplica **uniformemente** a todos los trades — no modela los trade-offs de relajar/apretar el TP.
- MAE/MFE se calculan sobre la historia de precios tick a tick disponible en el backtest; en live real la excursión puede ser mayor.

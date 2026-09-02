# Trade Timing MAE-MFE — SQX ResultsPlugin

Plugin de StrategyQuant X (SQX 144+) que **mide la calidad del timing de entrada y salida** usando MAE (Maximum Adverse Excursion) y MFE (Maximum Favorable Excursion).

## ¿Qué hace?

Cuando el usuario selecciona una estrategia en SQX, este plugin:

1. **4 KPIs** (con tooltips explicativos):
   - **Entry efficiency** = 1 − MAE / (MAE + MFE). Qué tan buena es la entrada (0.5 = aleatoria, 1.0 = perfecta).
   - **Exit efficiency** = PnL / MFE. Qué tanto profit se captura del máximo disponible.
   - **MFE capture %** — % del MFE capturado en trades ganadores (cuánto profit dejas en la mesa).
   - **Avg MAE** — drawdown promedio dentro del trade.
2. **Cabecera compacta** (sin banner) con filtro segmentado de dirección (All/Long/Short) y toggle de unidad **Money/Pips** siempre visibles. El toggle usa `MAEPips`/`MFEPips` cuando la unidad es Pips (con aviso si esos campos no están disponibles).
3. **Scatter plot SVG responsive** de MAE × MFE con:
   - Cada trade como un punto (verde ganador, rojo perdedor), con **jitter determinista** para evitar overplotting.
   - Gridlines y etiquetas de ejes; sombreado de cuadrantes (timing bueno/malo).
   - Hover muestra detalles del trade (PnL, dirección, duración, etc.).
   - Chips de percentiles (P50/P75/P90) de MAE y MFE.
   - **Filtra el sentinel `-99999999` (`NOT_DEFINED`)** para no dibujar trades sin datos.
   - Redibuja vía `ResizeObserver` (el iframe puede redimensionarse de forma independiente).
4. **Diagnósticos automáticos**:
   - "Captures only X% of available MFE" → revisar el TP (Profit Target).
   - "Low entry efficiency" → revisar el trigger de entrada.
   - "Losing trades have much higher MAE than average" → el SL se está saltando.
   - "Good timing detected" → todo OK.
5. **Distribuciones de eficiencia** — histogramas de entry efficiency y exit efficiency que muestran el **rango completo 0–100%** (sin filtrar bins vacíos), colores corregidos (0.5–0.7 es verde porque más alto es mejor), línea de referencia punteada en 0.50 (entrada aleatoria) y leyenda.
6. **Comparativa Long vs Short** — cabecera siempre visible con métricas por dirección y estado "no trades in this direction" cuando no hay operaciones.
7. **Extensiones de análisis**:
   - **Tablas de trades extremos** — peor MAE y menor captura de MFE.
   - **"Timing over time"** — gráfico de líneas trimestral con entry efficiency, exit efficiency y MFE capture.
   - **Win rate por cuartil de MAE** — tabla de cómo varía el win rate con el MAE.
8. **Simulador de mejora extendido** — sliders de mejora de entrada **y** de salida. Modelo corregido: las trades perdedoras **ya no se convierten en break-even**; desglose de efectos exit-only / entry-only / combinados.

## Mensajes PostMessage utilizados

- `STRATEGY_DATA` — estrategia seleccionada.
- `GET_ORDERS` — fuente: cada trade lleva `MAE`, `MFE`, `MAEPips`, `MFEPips`, `ProfitLoss` y dirección.

## Tech stack

- Vue 3 (`vue.global.prod.js` local).
- Scatter plot en **SVG inline** (no Canvas) con `ResizeObserver` para responsive.
- Localización: `en`, `es` (mantenidas en sync con la UI).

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
- **Ver la evolución del timing en el tiempo** — si la calidad de entrada/salida se degrada por trimestre, el edge depende de un régimen que ya no está.
- **Simular el upside** de una mejora de entrada y/o salida antes de tocar la estrategia.
- **Comparar Long vs Short** para decidir si una de las dos direcciones es la que aporta el edge.

## Limitaciones

- El databank debe **exportar los campos MAE/MFE por trade**. SQX los calcula sólo si están activados en la configuración del backtest. Si el databank no los trae, el plugin muestra "Not enough trades with MAE/MFE data".
- El modo **Pips** depende de que existan `MAEPips`/`MFEPips`; si no están disponibles se muestra un aviso y se usa Money.
- El simulador de mejora asume que la mejora se aplica **uniformemente** a todos los trades — no modela los trade-offs de relajar/apretar el TP/SL.
- MAE/MFE se calculan sobre la historia de precios tick a tick disponible en el backtest; en live real la excursión puede ser mayor.
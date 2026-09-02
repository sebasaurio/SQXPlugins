# Expectancy Mapper — SQX ResultsPlugin

Plugin de StrategyQuant X (SQX 144+) que **mapea la expectancy por dimensión temporal** y genera automáticamente filtros SQX para excluir las celdas destructoras de valor.

## ¿Qué hace?

Cuando el usuario selecciona una estrategia en SQX, este plugin:

1. **4 KPIs** — Total trades, expectancy global, # celdas destructoras (con N ≥ mínimo Y expectancy < 0), PnL recuperable si se filtran las celdas destructoras. Cada KPI lleva su tooltip explicativo.
2. **Vista única (single-view)** — los 3 heatmaps ya no son tabs: se renderizan apilados en una sola página, con el generador de filtros debajo.
   - **Day of week** — 7 columnas (Sun–Sat).
   - **Hour of day** — 24 columnas (hora del broker, ajustada a la hora local del PC).
   - **Month** — 12 columnas (estacionalidad).
3. Cada celda muestra: **expectancy + N trades**, con ⚠️ si N < mínimo.
4. **Filtro de dirección persistente (All / Long / Short)** — re-carga los órdenes con la dirección seleccionada; si una dirección no tiene trades, se muestra un **estado vacío** claro. El control **Min N** ahora está en la barra superior y afecta al render de las celdas.
5. **Generador de filtros completado** — muestra la **tabla de celdas destructoras** (dimensión / celda / N / expectancy / P&L), el **código de condición SQX** generado listo para pegar en AlgoWizard y un mensaje "sin destructores" cuando no hay nada que filtrar. Antes se generaba la lista pero nunca se mostraba.
6. **Parsing de fechas corregido** — soporta el formato con puntos de SQX (`YYYY.MM.DD HH:MM:SS`) y timestamps numéricos mediante el helper `toDate`.
7. **Disclaimer añadido** — el aviso obligatorio al pie de la UI (antes el `onMounted` buscaba un `.disclaimer` que no existía).
8. **Scaffolding de debug eliminado** — fuera los paneles vanilla-log duplicados, el toggle/panel de debug, el ruido de `console.log` y los wrappers `try/catch`.

El PnL de los filtros trata el centinela `-99999999` (`NOT_DEFINED`) como valor no definido.

## Mensajes PostMessage utilizados

- `STRATEGY_DATA` — estrategia seleccionada.
- `GET_ORDERS` — fuente: cada trade lleva `OpenTime` que se desglosa por día/hora/mes.
- `GET_STATS` — para mostrar la expectancy global y métricas de referencia.
- Los `GET_*` incluyen el `direction` seleccionado en el filtro (`'0'`=Both, `'1'`=Long, `'-1'`=Short).

## Tech stack

- Vue 3 (`vue.global.prod.js` local).
- Heatmaps renderizados con divs + CSS (gradientes).
- Generación de código de condición SQX implementada en JS puro.
- Localización: `en`, `es`.

## Archivos del plugin

```
Expectancy Mapper/
├── index.html
├── vue.global.prod.js
├── locales/
│   ├── en.json
│   └── es.json
└── README.md
```

## Cuándo es útil

- **Detectar "horas muertas"** de la estrategia (trades que consistentemente pierden en un día u hora concreta).
- **Detectar estacionalidad** negativa (meses donde la estrategia pierde).
- **Generar filtros SQX automáticamente** para excluir esas celdas — ahorra el trabajo de hacerlo a mano trade por trade.
- **Validar hipótesis** de trading (ej. "mi sistema sólo funciona en sesión Londres") con datos.
- Revisar de un vistazo **todas las dimensiones temporales en una sola vista**, sin cambiar de pestaña.
- Aislar el **comportamiento por dirección (All/Long/Short)** para ver si las celdas destructoras cambian según el lado operado.

## Limitaciones

- Sólo dimensiones **temporales** (día semana, hora, mes). Las dimensiones basadas en OHLC (volatilidad del día, precio vs EMA, rango del día previo) requerirían importar datos OHLC externos, fuera del alcance de un ResultsPlugin.
- **Heatmap todo rojo** = muchas celdas con N bajo. Subir "Min N" en la barra superior para evitar filtrar por ruido.
- **No destructor cells** = la estrategia es robusta en todas las dimensiones temporales (no hay nada que filtrar).
- El código de condición generado es una propuesta; conviene revisarlo antes de aplicarlo.
- El filtro de dirección necesita trades en la dirección elegida: si una dirección no tiene trades, se muestra el estado vacío en lugar del heatmap.
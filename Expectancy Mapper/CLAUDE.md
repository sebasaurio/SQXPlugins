# Expectancy Mapper — SQX ResultsPlugin

Plugin de StrategyQuant X (SQX 144+) que **mapea la expectancy por dimensión temporal** y genera automáticamente filtros SQX para excluir las celdas destructoras de valor.

## ¿Qué hace?

Cuando el usuario selecciona una estrategia en SQX, este plugin:

1. **4 KPIs** — Total trades, expectancy global, # celdas destructoras (con N ≥ mínimo Y expectancy < 0), PnL recuperable si se filtran las celdas destructoras.
2. **3 tabs de heatmap** con código de color:
   - **Day of week** — 7 columnas (Sun–Sat).
   - **Hour of day** — 24 columnas (hora del broker, ajustada a la hora local del PC).
   - **Month** — 12 columnas (estacionalidad).
3. Cada celda muestra: **expectancy + N trades**, con ⚠️ si N < mínimo.
4. **Generador de filtros** (4º tab) — detecta celdas destructoras automáticamente y genera **código de condición SQX** listo para pegar en AlgoWizard.
5. **Banner de alerta** en cada tab si hay celdas destructoras detectadas.

## Mensajes PostMessage utilizados

- `STRATEGY_DATA` — estrategia seleccionada.
- `GET_ORDERS` — fuente: cada trade lleva `OpenTime` que se desglosa por día/hora/mes.
- `GET_STATS` — para mostrar la expectancy global y métricas de referencia.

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

## Limitaciones

- Sólo dimensiones **temporales** (día semana, hora, mes). Las dimensiones basadas en OHLC (volatilidad del día, precio vs EMA, rango del día previo) requerirían importar datos OHLC externos, fuera del alcance de un ResultsPlugin.
- **Heatmap todo rojo** = muchas celdas con N bajo. Subir "Min N" en el filtro para evitar filtrar por ruido.
- **No destructor cells** = la estrategia es robusta en todas las dimensiones temporales (no hay nada que filtrar).
- El código de condición generado es una propuesta; conviene revisarlo antes de aplicarlo.

# 2026 Performance Detail — SQX ResultsPlugin

Plugin de StrategyQuant X (SQX 144+) que muestra un **desglose detallado del rendimiento de una estrategia por año**, con selector de año, filtro de dirección y comparativa entre años.

## ¿Qué hace?

Cuando el usuario selecciona una estrategia en SQX, este plugin:

1. **Selector de año** — el reporte ya no está fijado a 2026: un control `◀ [año] ▶` en el header elige el año (por defecto el más reciente) y **todo se recalcula**: hero metrics, grado A–F, decisión V2, tablas mensuales/día/símbolo/dirección, heatmap, calendario de trades y lista completa.
2. **Filtro de dirección** (Todos / Largos / Cortos) aplicado a todo el reporte.
3. **3 pestañas**:
   - **V2 · Decision** (por defecto) — veredicto, cobertura del periodo, resultado observado, calidad de evidencia, alertas y riesgos, concentración, dependencias de símbolo/dirección, estabilidad, escenarios de sensibilidad y siguiente paso recomendado.
   - **V1 · Detail** — hero (10 tarjetas), evaluación con grado A–F y T-test, calidad de trade (R-multiple), riesgo, calendario de trades (FullCalendar), heatmap, tablas de desglose y lista completa de trades.
   - **📊 Compare** — comparación de **2 o más años** lado a lado: gráfico de barras de Net Profit, tarjetas de **veredicto** (mejor/peor año, mejor PF, menor Max DD, año más consistente, tendencia del Net Profit), y tabla detallada con **14 métricas** (incluye Recovery Factor, % meses rentables, barras promedio) con resaltado de **mejor/peor año por métrica** (verde/rojo negrita, según la dirección de cada métrica) y **flechas de tendencia ▲▼** entre años.
4. **Parsing de fechas robusto** — soporta fechas SQX con puntos (`YYYY.MM.DD HH:MM:SS`), ISO y timestamps numéricos.

## Mensajes PostMessage utilizados

- `STRATEGY_DATA` — estrategia seleccionada.
- `GET_ORDERS` — fuente: la serie completa de trades (se filtran por año y dirección en el plugin).
- `GET_STATS` — se recibe pero no se usa (todo el análisis viene de las órdenes).

## Tech stack

- Vue 3 (`vue.global.prod.js` local).
- FullCalendar (local) para el calendario de trades.
- Visualizaciones CSS (heatmap, barras, tarjetas).
- Localización: `en`, `es`.

## Archivos del plugin

```
2026 Performance Detail/
├── index.html
├── vue.global.prod.js
├── fullcalendar.min.js
├── fc-es.min.js
├── locales/
│   ├── en.json
│   └── es.json
└── CLAUDE.md
```

## Cuándo es útil

- **Ver la evolución anual** de una estrategia: selecciona cada año y compara métricas.
- **Comparar 2+ años** en la pestaña Compare para detectar si el edge es estable, mejora o se deteriora, y si un solo año afortunado sostiene la estrategia.
- **Filtrar por dirección** para ver si el rendimiento depende de un solo lado.
- **Decidir si desplegar en live** según la consistencia año a año (veredicto V2).

## Limitaciones

- Necesita un mínimo de trades en el año seleccionado para mostrar el reporte (si no, muestra "No trades in this year").
- La comparación necesita al menos 2 años con trades para mostrar la tabla.
- Los años se derivan de `CloseTime` de las órdenes; el informe principal siempre sigue el selector de año único, mientras que la comparación es independiente.
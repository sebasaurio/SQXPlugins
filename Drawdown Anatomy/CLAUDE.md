# Drawdown Anatomy — SQX ResultsPlugin

Plugin de StrategyQuant X (SQX 144+) que **disecciona exhaustivamente cada episodio de drawdown** de una estrategia y clasifica el perfil de riesgo conductual.

## ¿Qué hace?

Cuando el usuario selecciona una estrategia en SQX, este plugin:

1. **Header compacto + filtro de dirección persistente** — el filtro de dirección (Both / Long / Short) permanece visible y conserva la selección al navegar entre estrategias. Cuando una dirección no tiene trades, se muestra un estado vacío "no trades in this direction".
2. **4 KPIs con tooltips** — Max DD, # episodios por encima del umbral, duración promedio, tasa de recuperación; cada KPI tiene un tooltip que explica qué mide y cómo leerlo.
3. **Banner de perfil** — clasifica el patrón general de drawdown en una de cuatro narrativas:
   - "Frecuentes y cortos"
   - "Raros y largos"
   - "Frecuentes y profundos"
   - "Equilibrado"
4. **Umbral de episodios configurable** — el `freqThreshold` (porcentaje de episodios que define si un drawdown es "frecuente") ahora es un control configurable en la barra superior; antes estaba hardcodeado al 15%.
5. **Timeline visual** — cada episodio de DD se muestra como una barra horizontal **anclada a una baseline común** (antes cada barra se posicionaba en un top arbitrario), escalada por profundidad (moderado vs profundo).
6. **Catálogo completo de episodios** — para cada DD: peak date, valley date, recovery date, profundidad, duración, # trades, causa estructural.
7. **Clasificación de causa por episodio**:
   - `STREAK` — el episodio contiene una racha larga de pérdidas (≥5 consecutivas).
   - `GRADUAL` — muchas pérdidas pequeñas que se acumulan.
   - `BIGLOSS` — dominado por 1-2 pérdidas grandes (el bottom 20% de losses acumula >60% del DD).
8. **Distribuciones** — histograma de profundidades + histograma de duraciones que renderizan **todos los bins** (antes se filtraban los bins vacíos, deformando la forma de la distribución).
9. **Simulador de stop psicológico** — separa "false stops" (recuperación rápida) de "real stops", calcula profit saved/lost por activar el stop. Usa la secuencia filtrada por dirección.
10. **Proyección bootstrap** — 1.000 / 5.000 / 10.000 simulaciones resampleando episodios observados; reporta percentil 95/99 del max DD esperado en horizonte de 6/12 meses. Usa la secuencia filtrada por dirección.
11. **Comparativa Long vs Short** — tabla con max DD, nº de episodios, duración promedio y tasa de recuperación por dirección; el header es siempre visible y muestra "no trades in this direction" cuando una dirección no tiene datos.
12. Los PnL centinela (`-99999999`) se filtran, y **los resultados se reinician** al cambiar el filtro de dirección.

## Mensajes PostMessage utilizados

- `STRATEGY_DATA` — para detectar cuándo se selecciona una estrategia.
- `GET_STATS` / `STATS_RESPONSE` — para obtener métricas agregadas.
- `GET_ORDERS` / `ORDERS_RESPONSE` — para reconstruir la curva de equity trade-a-trade y detectar episodios de DD.

## Tech stack

- Vue 3 (`vue.global.prod.js` local).
- Visualizaciones con SVG inline (timeline, histogramas).
- Bootstrap numérico (resampling) implementado en JS puro.
- Localización: `en`, `es`.

## Archivos del plugin

```
Drawdown Anatomy/
├── index.html
├── vue.global.prod.js
├── locales/
│   ├── en.json
│   └── es.json
└── README.md
```

## Cuándo es útil

- Antes de desplegar una estrategia en live, para saber **qué tipo de dolor** esperarás (frecuencia vs profundidad).
- Para **diseñar un stop de pérdida psicológico**: ¿me convino históricamente haber parado la estrategia cada vez que el DD superó X%?
- Para **planificar el capital** necesario para sobrevivir el peor escenario plausible (percentil 95/99 del bootstrap).
- Para comparar el **perfil de drawdown entre Long y Short**: si una dirección concentra los episodios profundos, puede decidirse operarla sólo de un lado.

## Limitaciones

- Sólo procesa drawdowns detectados por encima del umbral configurado (`freqThreshold`). Estrategias con DDs muy pequeños pueden no mostrar episodios.
- El bootstrap con 10.000 simulaciones y muchos episodios puede tardar 2-5 segundos.
- Las dimensiones OHLC (volatilidad, distancia a EMAs) no se analizan: el plugin sólo tiene acceso a órdenes/stats vía PostMessage.
- Los filtros por dirección que dejan muy pocos trades pueden producir simulaciones bootstrap poco representativas.
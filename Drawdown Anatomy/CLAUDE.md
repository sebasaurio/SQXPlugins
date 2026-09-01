# Drawdown Anatomy — SQX ResultsPlugin

Plugin de StrategyQuant X (SQX 144+) que **disecciona exhaustivamente cada episodio de drawdown** de una estrategia y clasifica el perfil de riesgo conductual.

## ¿Qué hace?

Cuando el usuario selecciona una estrategia en SQX, este plugin:

1. **Banner de perfil** — clasifica el patrón general de drawdown en una de cuatro narrativas:
   - "Frecuentes y cortos"
   - "Raros y largos"
   - "Frecuentes y profundos"
   - "Equilibrado"
2. **4 KPIs** — Max DD, # episodios por encima de un threshold, duración promedio, tasa de recuperación.
3. **Timeline visual** — cada episodio de DD se muestra como una barra horizontal posicionada en el tiempo y escalada por profundidad (moderado vs profundo).
4. **Catálogo completo de episodios** — para cada DD: peak date, valley date, recovery date, profundidad, duración, # trades, causa estructural.
5. **Clasificación de causa por episodio**:
   - `STREAK` — el episodio contiene una racha larga de pérdidas (≥5 consecutivas).
   - `GRADUAL` — muchas pérdidas pequeñas que se acumulan.
   - `BIGLOSS` — dominado por 1-2 pérdidas grandes (el bottom 20% de losses acumula >60% del DD).
6. **Distribuciones** — histograma de profundidades + histograma de duraciones de episodios.
7. **Simulador de stop psicológico** — separa "false stops" (recuperación rápida) de "real stops", calcula profit saved/lost por activar el stop.
8. **Proyección bootstrap** — 1.000 / 5.000 / 10.000 simulaciones resampleando episodios observados; reporta percentil 95/99 del max DD esperado en horizonte de 6/12 meses.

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

## Limitaciones

- Sólo procesa drawdowns detectados con un threshold ≥5% por defecto. Estrategias con DDs muy pequeños pueden no mostrar episodios.
- El bootstrap con 10.000 simulaciones y muchos episodios puede tardar 2-5 segundos.
- Las dimensiones OHLC (volatilidad, distancia a EMAs) no se analizan: el plugin sólo tiene acceso a órdenes/stats vía PostMessage.

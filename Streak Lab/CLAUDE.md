# Streak Lab — SQX ResultsPlugin

Plugin de StrategyQuant X (SQX 144+) que **analiza las rachas ganadoras y perdedoras** de una estrategia y compara las rachas observadas con la distribución esperada por puro azar.

## ¿Qué hace?

Cuando el usuario selecciona una estrategia en SQX, este plugin:

1. **4 KPIs** (con tooltips) — racha perdedora máxima, racha ganadora máxima, promedios, conteo total de rachas.
2. **Cabecera compacta** con filtro segmentado de dirección **All/Long/Short** persistente y estado vacío "no trades" cuando la dirección seleccionada no tiene operaciones.
3. **Detalles de la peor/mejor racha** con fechas, duración, P&L acumulado y % sobre capital.
4. **Monte Carlo vs azar** — simula N secuencias aleatorias con el mismo Win Rate de la estrategia y compara p-values: **¿las rachas reales son más largas que el azar produciría?** Interpretaciones de los resultados localizadas (`en`/`es`). **Usa la secuencia filtrada por dirección**.
5. **Simulador de stop psicológico** — ¿habría sido rentable parar la estrategia cada vez que el DD superó X%? Calcula profit saved / profit lost y separa "true stops" de "false stops". **Bug crítico corregido** (`ReferenceError: realStops is not defined`) — ahora ejecuta correctamente y reporta el KPI **"Real stops (DD deepened)"**. **Usa la secuencia filtrada por dirección**.
6. **Distribuciones de longitud** — histogramas de longitud de rachas ganadoras y perdedoras.
7. **Timeline coloreado** de todos los trades para visualizar las rachas (verde = W, rojo = L) y detectar clusters a simple vista. **Filtra el sentinel `-99999999`** (trades cancelados).
8. **Extensiones**:
   - **Comparativa Long vs Short** de rachas — tabla con cabecera siempre visible.
   - **Tablas de rachas más largas** — top 5 rachas perdedoras y top 5 rachas ganadoras con periodo, días y P&L / %.

## Mensajes PostMessage utilizados

- `STRATEGY_DATA` — estrategia seleccionada.
- `GET_ORDERS` — fuente: la secuencia de P&L por trade para detectar rachas.
- `GET_STATS` — Win Rate observado para alimentar el Monte Carlo.

## Tech stack

- Vue 3 (`vue.global.prod.js` local).
- Histogramas y timeline renderizados con SVG/divs.
- Generación de secuencias aleatorias en JS puro.
- Localización: `en`, `es`.

## Archivos del plugin

```
Streak Lab/
├── index.html
├── vue.global.prod.js
├── locales/
│   ├── en.json
│   └── es.json
└── README.md
```

## Cuándo es útil

- **Dimensionar el peor escenario posible** que la estrategia ya experimentó (max losing streak).
- **Comparar con azar** — si tu racha perdedora máxima es más larga que lo que el azar produciría dado tu Win Rate, hay **clustering** real (estrés psicológico real, no mero ruido).
- **Decidir el tamaño de la cuenta** — debes poder sobrevivir al menos la peor racha observada (con un margen de safety).
- **Evaluar el coste/beneficio de un stop de DD** — el simulador te dice si históricamente habría sido rentable parar la estrategia, y cuántas veces el DD se habría profundizado si hubieses seguido.
- **Mental preparation** — saber de antemano que puedes enfrentarte a N pérdidas consecutivas cambia la psicología del live trading.
- **Aislar Long vs Short** — si una dirección concentra las peores rachas, el riesgo psicológico está en un solo lado.

## Limitaciones

- Necesita al menos 5 trades para detectar rachas.
- 10.000 simulaciones con 500 trades cada una pueden tardar 5–10 segundos. Usar 500 para vista rápida, 5.000–10.000 para p-values confiables.
- Al cambiar el filtro de dirección, los resultados de Monte Carlo y del simulador de stop se **recalculan con la secuencia filtrada** y se resetean (pueden tardar unos segundos).
- El simulador de stop asume decisiones **binarias** (parar o continuar) y **perfect foresight** sobre el momento exacto de parar — es una cota superior del beneficio de un stop, no una predicción realista.
- El test Monte Carlo asume trades **i.i.d.** — no captura correlaciones seriales reales.
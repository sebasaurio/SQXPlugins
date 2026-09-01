# EGT — Edge Genuineness Tester — SQX ResultsPlugin

Plugin de StrategyQuant X (SQX 144+) que aplica un **test de permutación estadística** para determinar si el edge de una estrategia supera el rendimiento esperado por azar puro.

## ¿Qué hace?

Cuando el usuario selecciona una estrategia en SQX, este plugin:

1. **Toma la secuencia de P&L por trade** y ejecuta N permutaciones aleatorias (default 5.000, configurable).
2. Para cada permutación recalcula: **Net Profit, Profit Factor, Sharpe Ratio, Max Drawdown**.
3. Compara las métricas originales contra la distribución de permutaciones:
   - Calcula **p-value** para cada métrica (cuántas permutaciones igualan o superan a la real).
   - Calcula el **percentil** de la estrategia dentro de la distribución.
4. **Veredicto configurable**: PASS si la estrategia está en el percentil ≥ 95 (threshold ajustable 80–99%).
5. **Visualización**: histogramas de la distribución permutada con la métrica real marcada en rojo.
6. **Export CSV** con los resultados completos para análisis fuera de SQX.

## Mensajes PostMessage utilizados

- `STRATEGY_DATA` — estrategia seleccionada.
- `GET_ORDERS` — fuente: la secuencia de P&L por trade.
- `GET_STATS` — para mostrar las métricas reales en el comparativo.

## Método estadístico

**Test de permutación (Fisher-Pitman)**: preserva la distribución marginal de P&L (cada trade sigue teniendo el mismo valor) pero aleatoriza el orden. Si la estrategia produce métricas **mejores que cualquier orden aleatorio** de los mismos P&L, el patrón temporal (secuencia wins/losses) importa → **edge genuino**. Si las métricas caen dentro de la distribución aleatoria, el orden no importa → **la lógica de entrada no añade valor sobre la media**.

## Tech stack

- Vue 3 (`vue.global.prod.js` local).
- Histogramas SVG inline.
- Generación de números aleatorios y permutación implementada en JS puro.
- Localización: `en`, `es`.

## Archivos del plugin

```
EGT/
├── index.html
├── vue.global.prod.js
├── locales/
│   ├── en.json
│   └── es.json
└── README.md
```

## Cuándo es útil

- **Detectar overfitting de secuencia**: una estrategia con P&L medio alto pero p-values altos (≈0.5) sólo es buena por su media, no por el patrón → su entrada puede no tener valor real.
- **Confirmar robustez** antes de deploy: un p-value < 0.05 en PF y Sharpe da confianza estadística de que el patrón temporal de wins/losses no es ruido.
- **Comparar estrategias candidatas** en términos de significancia estadística, no sólo de métricas brutas.

## Limitaciones

- 10.000 simulaciones × 1.000 trades puede tardar 5–10 segundos. Empezar con 1.000 para vista rápida.
- **p-values todos cercanos a 1** no siempre son malos: la estrategia puede tener buen P&L medio pero la entrada no aporta valor sobre esa media. Hay que combinar con métricas altas para no descartarla.
- El test preserva la **distribución marginal** de P&L pero destruye cualquier correlación serial real. Es una prueba conservadora — un PASS es señal fuerte de edge genuino.

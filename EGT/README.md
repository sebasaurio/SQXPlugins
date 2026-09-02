# EGT — Edge Genuineness Tester — SQX 144+ Plugin

Plugin para StrategyQuant X 144+ que aplica un test de permutación estadística para determinar si el edge de una estrategia supera el rendimiento esperado por azar puro.

## 🎯 Qué hace

Cuando clicas una estrategia en SQX, este plugin:

1. **Toma la secuencia de P&L por trade** (filtrada por dirección y sin el centinela `-99999999`) y ejecuta N permutaciones aleatorias (default 5,000)
2. Para cada permutación recalcula métricas **dependientes del orden**: **Max Win Streak, Max Loss Streak, Max Drawdown y Equity Sharpe** (Sharpe de los retornos de la equity running)
3. Compara las métricas originales contra la distribución de permutaciones:
   - Calcula **p-value** para cada métrica (cuántas permutaciones igualan o superan la real)
   - Calcula el **percentil** de la estrategia dentro de la distribución
4. **Color del p-value corregido** (ya no está invertido) y badges de Max DD direction-aware ("mayor es mejor" vs "menor es mejor")
5. **Veredicto configurable**: PASS si la estrategia está en el percentil ≥ 95 (configurable 80-99%)
6. **4 histogramas en grid 2×2** (win streak, loss streak, Max DD, equity Sharpe) con la métrica real marcada en rojo
7. **Filtro de dirección persistente** (Both/Long/Short) con estado vacío "no trades"; los resultados se reinician al cambiar el filtro
8. **Comparativa Long vs Short** de métricas reales con header siempre visible
9. **Export CSV corregido**, generado desde el array de métricas del resultado

## 🧮 Corrección estadística incluida

La versión anterior probaba **Net Profit, Profit Factor y Sharpe por trade**. Esas métricas son **invariantes bajo permutación**: sólo dependen del multiset de P&L, no del orden, así que la distribución permutada tenía std≈0 y todas las filas daban p=1.0 sin sentido. El test ahora usa métricas de **secuencia** (rachas, drawdown, Sharpe de la equity running) que sí cambian con el orden y hacen el test informativo.

## 📦 Instalación

```
[Tu instalación SQX]/user/extend/ResultsPlugins/EGT/
├── index.html
├── vue.global.prod.js
├── locales/{en,es}.json
└── README.md
```

## 🐛 Troubleshooting

- **Test tarda mucho**: 10,000 simulaciones × 1,000 trades puede tardar 5-10 segundos. Empieza con 1,000 para vista rápida.
- **No aparecen filas de Net Profit / PF / Sharpe**: es intencional — esas métricas son invariantes bajo permutación y el test se centra en las de secuencia (streaks, Max DD, Equity Sharpe).
- **"No trades in this direction"**: la dirección seleccionada no tiene operaciones; cambia a Both.

## 📚 Método estadístico

Test de permutación (Fisher-Pitman): se preserva la distribución marginal de P&L pero se aleatoriza el orden. Si la estrategia produce rachas y drawdown mejores que cualquier orden aleatorio de los mismos P&L, el patrón (secuencia temporal de wins/losses) importa → edge genuino. Si las métricas caen dentro de la distribución aleatoria, el orden no importa → la lógica de entrada no añade valor.
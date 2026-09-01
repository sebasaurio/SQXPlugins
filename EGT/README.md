# EGT — Edge Genuineness Tester — SQX 144+ Plugin

Plugin para StrategyQuant X 144+ que aplica un test de permutación estadística para determinar si el edge de una estrategia supera el rendimiento esperado por azar puro.

## 🎯 Qué hace

Cuando clicas una estrategia en SQX, este plugin:

1. **Toma la secuencia de P&L por trade** y ejecuta N permutaciones aleatorias (default 5,000)
2. Para cada permutación calcula: **Net Profit, Profit Factor, Sharpe Ratio, Max Drawdown**
3. Compara las métricas originales contra la distribución de permutaciones:
   - Calcula **p-value** para cada métrica (cuántas permutaciones igualan o superan la real)
   - Calcula el **percentil** de la estrategia dentro de la distribución
4. **Veredicto configurable**: PASS si la estrategia está en el percentil ≥ 95 (configurable 80-99%)
5. **Visualización**: histogramas de la distribución permutada con la métrica real marcada en rojo
6. **Export CSV** con los resultados completos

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
- **p-values todos altos (cercanos a 1)**: la estrategia es indistinguible de random shuffling. Esto NO siempre es malo — significa que la entrada no aporta valor más allá del P&L medio. Combinado con métricas altas, podría ser overfitting al P&L medio más que al patrón.

## 📚 Método estadístico

Test de permutación (Fisher-Pitman): se preserva la distribución marginal de P&L pero se aleatoriza el orden. Si la estrategia produce métricas mejores que cualquier orden aleatorio de los mismos P&L, el patrón (secuencia temporal de wins/losses) importa → edge genuino. Si las métricas caen dentro de la distribución aleatoria, el orden no importa → la lógica de entrada no añade valor.
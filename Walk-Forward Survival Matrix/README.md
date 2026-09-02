# Walk-Forward Survival Matrix — SQX 144+ Plugin

Plugin para StrategyQuant X 144+ que ejecuta una **validación walk-forward secuencial** (multi-fold) para detectar overfitting: ¿sobrevive el edge a cada periodo out-of-sample o fue curve-fitted a toda la historia?

## 🎯 Qué hace

Cuando clicas una estrategia en SQX, este plugin:

1. **Split walk-forward** — divide la historia en K folds temporales (3–10). Cada fold tras el primero se testea **out-of-sample contra todo lo anterior** (ventanas IS crecientes).
2. **KPIs** — nº de folds OOS, % de folds rentables, PF OOS medio y estabilidad de signo (expectancy OOS consistente con la global).
3. **Veredicto A–F** — EXCELLENT / FAIR / OVERFIT con score 0–100 (pesos: 40% folds rentables, 25% PF OOS, 20% estabilidad de signo, 15% retención).
4. **Tabla por fold** — periodo, trades IS/OOS, PF y net IS/OOS, win rate OOS, max DD OOS, decay % y grado por fold.
5. **Matriz de supervivencia** — heatmap fold×métrica (PF, Net, Win%, MaxDD) coloreado relativo al valor IS (verde retenido ≥80%, amarillo degradado, rojo colapsado).
6. **Barras de net OOS por fold** — detecta patrones alternados (dependencia de régimen).
7. **Curva de equity con límites de fold** (canvas) — regiones OOS sombreadas en rojo.
8. **Comparativa real IS vs OOS** (SampleType 10/20) cuando el backtest tiene periodo OOS configurado.
9. **Banner** — aviso de "OOS emulado" si el backtest no tiene SampleType 20 (el walk-forward es entonces un test de estrés desde la historia completa, no un resultado de datos no vistos real).
10. **Filtro de dirección persistente** (All/Long/Short) y selector de K folds.

## 📦 Instalación

Copia la carpeta `Walk-Forward Survival Matrix` a `[Tu instalación SQX]/user/extend/ResultsPlugins/` y reinicia SQX (o reload).

```
Walk-Forward Survival Matrix/
├── index.html
├── vue.global.prod.js
├── locales/{en,es}.json
└── README.md
```

## 🐛 Troubleshooting

- **"No hay suficientes trades"**: mínimo 15. Con menos, los folds salen ruidosos.
- **Aviso "Folds pequeños"**: con K alto y pocos trades, algunas ventanas de test tienen <5 trades. Reduce K o aumenta los trades del backtest.
- **Grado F pese a buen backtest global**: es el caso típico de overfit — el backtest ajusta todo el periodo a la vez, pero los folds individuales pierden.

## 📚 Notas

- El walk-forward se reconstruye desde la serie completa de órdenes (filtrada por dirección) y **no depende de SampleType**. Si el backtest sí tiene OOS real (SampleType 20), se muestra además la comparativa real IS/OOS.
- El score y el grado son heurísticos; el veredicto OVERFIT no es una garantía, pero un Veredicto EXCELLENT es la señal anti-overfit más fuerte disponible sin walk-forward matrix externo.
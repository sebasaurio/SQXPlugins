# Drawdown Anatomy — SQX 144+ Plugin

Plugin para StrategyQuant X 144+ que disecciona exhaustivamente cada episodio de drawdown de una estrategia y clasifica el perfil de riesgo conductual.

## 🎯 Qué hace

Cuando clicas una estrategia en SQX, este plugin muestra:

1. **Header compacto + filtro de dirección persistente** (Both/Long/Short) con estado vacío "no trades" si una dirección no tiene datos
2. **4 KPIs con tooltips** — Max DD, # episodios > umbral, duración promedio, tasa de recuperación
3. **Banner de perfil** — clasificación del perfil de drawdown ("frecuentes y cortos" / "raros y largos" / "frecuentes y profundos" / "equilibrado") con descripción narrativa
4. **Umbral de episodios configurable** (`freqThreshold`) en la barra superior — ya no está hardcodeado al 15%
5. **Timeline visual** — cada DD como una barra horizontal anclada a una baseline común y escalada por profundidad (moderado vs profundo)
6. **Catálogo completo de episodios** — peak date, valley date, recovery date, profundidad, duración, # trades, causa estructural
7. **Clasificación de causa por episodio**:
   - `STREAK` — episodio contiene racha larga de pérdidas (≥5 consecutivas)
   - `GRADUAL` — muchas pérdidas pequeñas que se acumulan
   - `BIGLOSS` — dominado por 1-2 pérdidas grandes (bottom 20% de losses acumula >60% del DD)
8. **Distribuciones** — histograma de profundidades + histograma de duraciones con **todos los bins renderizados** (antes se filtraban los vacíos, deformando la forma)
9. **Simulador de stop psicológico** — separa "false stops" de "real stops" + profit saved/lost, usando la secuencia filtrada por dirección
10. **Proyección bootstrap** — 1000/5000/10000 simulaciones resampleando episodios observados, reporta percentil 95/99 del max DD en horizonte 6/12 meses, usando la secuencia filtrada por dirección
11. **Comparativa Long vs Short** — tabla de max DD, episodios, duración promedio y tasa de recuperación por dirección, con header siempre visible

## 🐛 Fixes incluidos en esta versión

- **Timeline**: las barras ahora se anclan a una baseline común (antes en tops arbitrarios).
- **Histogramas**: se renderizan todos los bins, manteniendo la forma real de la distribución.
- **Umbral de episodios**: configurable desde la barra superior.
- Los PnL centinela `-99999999` se filtran.
- Los resultados se reinician al cambiar el filtro de dirección.

## 📦 Instalación

```
[Tu instalación SQX]/user/extend/ResultsPlugins/Drawdown Anatomy/
├── index.html
├── vue.global.prod.js
├── locales/en.json
└── locales/es.json
```

## 🐛 Troubleshooting

- **"No significant DDs"**: la estrategia no tuvo DDs por encima del umbral configurado en el backtest. Prueba a bajar el `freqThreshold` o el umbral de detección.
- **Bootstrap tarda**: con 10,000 simulaciones y muchos episodios observados, puede tardar 2-5 segundos. Empieza con 1,000 para vista rápida.
- **"No trades in this direction"**: la dirección seleccionada no tiene operaciones cerradas; cambia a Both para ver el conjunto completo.

## 📚 Estructura

```
Drawdown Anatomy/
├── index.html
├── vue.global.prod.js
├── locales/{en,es}.json
└── README.md
```
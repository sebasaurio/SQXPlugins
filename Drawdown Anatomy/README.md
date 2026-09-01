# Drawdown Anatomy — SQX 144+ Plugin

Plugin para StrategyQuant X 144+ que disecciona exhaustivamente cada episodio de drawdown de una estrategia y clasifica el perfil de riesgo conductual.

## 🎯 Qué hace

Cuando clicas una estrategia en SQX, este plugin muestra:

1. **Banner de perfil** — clasificación del perfil de drawdown ("frecuentes y cortos" / "raros y largos" / "frecuentes y profundos" / "equilibrado") con descripción narrativa
2. **4 KPIs** — Max DD, # episodios > threshold, duración promedio, tasa de recuperación
3. **Timeline visual** — cada DD como una barra horizontal posicionada en el tiempo y escalada por profundidad (moderado vs profundo)
4. **Catálogo completo de episodios** — peak date, valley date, recovery date, profundidad, duración, # trades, causa estructural
5. **Clasificación de causa por episodio**:
   - `STREAK` — episodio contiene racha larga de pérdidas (≥5 consecutivas)
   - `GRADUAL` — muchas pérdidas pequeñas que se acumulan
   - `BIGLOSS` — dominado por 1-2 pérdidas grandes (bottom 20% de losses acumula >60% del DD)
6. **Distribuciones** — histograma de profundidades + histograma de duraciones
7. **Simulador de stop psicológico** — counter改进: separa "false stops" de "real stops" + profit saved/lost
8. **Proyección bootstrap** — 1000/5000/10000 simulaciones resampleando episodios observados, reporta percentil 95/99 del max DD en horizonte 6/12 meses

## 📦 Instalación

```
[Tu instalación SQX]/user/extend/ResultsPlugins/Drawdown Anatomy/
├── index.html
├── vue.global.prod.js
├── locales/en.json
└── locales/es.json
```

## 🐛 Troubleshooting

- **"No significant DDs"**: la estrategia no tuvo DDs ≥5% en el backtest. Esto es raro pero posible si la estrategia es muy rentable.
- **Bootstrap tarda**: con 10,000 simulaciones y muchos episodios observados, puede tardar 2-5 segundos. Empieza con 1,000 para vista rápida.

## 📚 Estructura

```
Drawdown Anatomy/
├── index.html
├── vue.global.prod.js
├── locales/{en,es}.json
└── README.md
```
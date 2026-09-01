# Expectancy Mapper — SQX 144+ Plugin

Plugin para StrategyQuant X 144+ que mapea la expectancy por dimensión temporal y genera automáticamente filtros SQX para excluir las celdas destructoras de valor.

## 🎯 Qué hace

Cuando clicas una estrategia en SQX, este plugin muestra:

1. **4 KPIs**: Total trades, expectancy global, # celdas destructoras (N≥mín + expectancy<0), PnL recuperable filtrando
2. **3 tabs de heatmap**:
   - **Day of week**: 7 columnas (Sun-Sat)
   - **Hour of day**: 24 columnas (broker TZ, hora local de tu PC)
   - **Month**: 12 columnas (estacionalidad)
3. Cada celda muestra: expectancy + N trades (con ⚠️ si N<min)
4. **Generador de filtros** (4º tab): detecta celdas destructoras automáticamente y genera **código de condición SQX** listo para pegar en AlgoWizard
5. **Banner de alerta** en cada tab si hay destructores

## 📦 Instalación

```
[Tu instalación SQX]/user/extend/ResultsPlugins/Expectancy Mapper/
├── index.html
├── vue.global.prod.js
├── locales/{en,es}.json
└── README.md
```

## 🐛 Troubleshooting

- **Heatmap todo rojo**: muchas celdas con N bajo. Sube "Min N" en el filtro.
- **No destructor cells**: la estrategia es robusta en todas las dimensiones temporales. No hay nada que filtrar.

## 📚 Limitaciones

Plugin implementa solo dimensiones temporales (día semana, hora, mes). Las dimensiones basadas en OHLC (volatilidad del día, precio vs EMA, rango del día previo) requerirían importar datos OHLC externos, lo cual está fuera del alcance de un ResultsPlugin.
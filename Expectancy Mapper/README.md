# Expectancy Mapper — SQX 144+ Plugin

Plugin para StrategyQuant X 144+ que mapea la expectancy por dimensión temporal y genera automáticamente filtros SQX para excluir las celdas destructoras de valor.

## 🎯 Qué hace

Cuando clicas una estrategia en SQX, este plugin muestra:

1. **4 KPIs**: Total trades, expectancy global, # celdas destructoras (N≥mín + expectancy<0), PnL recuperable filtrando (cada KPI con tooltip)
2. **Vista única (single-view)**: los 3 heatmaps apilados en una sola página (ya no son tabs), con el generador de filtros debajo:
   - **Day of week**: 7 columnas (Sun-Sat)
   - **Hour of day**: 24 columnas (broker TZ, hora local de tu PC)
   - **Month**: 12 columnas (estacionalidad)
3. Cada celda muestra: expectancy + N trades (con ⚠️ si N<min)
4. **Filtro de dirección persistente (All/Long/Short)** con estado vacío "sin trades"; el control **Min N** está en la barra superior y afecta al render de las celdas
5. **Generador de filtros completado**: muestra la tabla de celdas destructoras (dimensión/celda/N/expectancy/P&L), el **código de condición SQX** listo para pegar en AlgoWizard y un mensaje "sin destructores" cuando no hay nada que filtrar
6. **Parsing de fechas corregido**: soporta el formato con puntos de SQX (`YYYY.MM.DD HH:MM:SS`) y timestamps numéricos
7. **Disclaimer** añadido al pie de la UI

## 📦 Instalación

```
[Tu instalación SQX]/user/extend/ResultsPlugins/Expectancy Mapper/
├── index.html
├── vue.global.prod.js
├── locales/{en,es}.json
└── README.md
```

## 🐛 Troubleshooting

- **Heatmap todo rojo**: muchas celdas con N bajo. Sube "Min N" en la barra superior.
- **No destructor cells**: la estrategia es robusta en todas las dimensiones temporales. No hay nada que filtrar.
- **Mensaje "sin trades" al cambiar de dirección**: esa dirección no tiene trades en el backtest. Cambia a All o a la otra dirección.

## 📚 Limitaciones

- Plugin implementa solo dimensiones temporales (día semana, hora, mes). Las dimensiones basadas en OHLC (volatilidad del día, precio vs EMA, rango del día previo) requerirían importar datos OHLC externos, lo cual está fuera del alcance de un ResultsPlugin.
- El filtro de dirección necesita trades en la dirección elegida; si no los hay, se muestra el estado vacío en lugar del heatmap.
- El código de condición generado es una propuesta; conviene revisarlo antes de aplicarlo.
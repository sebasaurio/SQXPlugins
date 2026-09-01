# Trade Timing MAE/MFE — SQX 144+ Plugin

Plugin para StrategyQuant X 144+ que mide la calidad del timing de entrada y salida usando MAE (Maximum Adverse Excursion) y MFE (Maximum Favorable Excursion).

## 🎯 Qué hace

Cuando clicas una estrategia en SQX, este plugin muestra:

1. **4 KPIs**:
   - **Entry efficiency** = 1 − MAE/(MAE+MFE) — qué tan buena es la entrada
   - **Exit efficiency** = PnL/MFE — qué tanto profit se captura
   - **MFE capture %** — % del MFE capturado en trades ganadores
   - **Avg MAE** — drawdown promedio dentro del trade
2. **Scatter plot SVG** de MAE×MFE con:
   - Cada trade como un punto (verde ganador, rojo perdedor)
   - Líneas de mediana MAE y MFE
   - Hover muestra detalles del trade
3. **Diagnósticos automáticos**:
   - "Captures only X% of available MFE" → revisar TP
   - "Low entry efficiency" → revisar trigger
   - "Losing trades have much higher MAE than average" → SL se salta
   - "Good timing detected" → todo OK
4. **Distribuciones de eficiencia** (histogramas entrada y salida)
5. **Simulador de mejora**: "¿Cuánto subiría el PnL si mejoraras la exit efficiency en X%?"

## 📦 Instalación

```
[Tu instalación SQX]/user/extend/ResultsPlugins/Trade Timing MAE-MFE/
├── index.html
├── vue.global.prod.js
├── locales/{en,es}.json
└── README.md
```

## 🐛 Troubleshooting

- **"Not enough trades with MAE/MFE data"**: el databank no exporta los campos MAE/MFE por trade. SQX los calcula solo si están activados en la configuración del backtest.

## 📚 Notas

Plugin implementado con SVG inline (no Canvas), no requiere ResizeObserver para los puntos del scatter.
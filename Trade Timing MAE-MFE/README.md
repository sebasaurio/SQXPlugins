# Trade Timing MAE/MFE — SQX 144+ Plugin

Plugin para StrategyQuant X 144+ que mide la calidad del timing de entrada y salida usando MAE (Maximum Adverse Excursion) y MFE (Maximum Favorable Excursion).

## 🎯 Qué hace

Cuando clicas una estrategia en SQX, este plugin muestra:

1. **4 KPIs** (con tooltips):
   - **Entry efficiency** = 1 − MAE/(MAE+MFE) — qué tan buena es la entrada
   - **Exit efficiency** = PnL/MFE — qué tanto profit se captura
   - **MFE capture %** — % del MFE capturado en trades ganadores
   - **Avg MAE** — drawdown promedio dentro del trade
2. **Cabecera compacta** con filtro de dirección (All/Long/Short) y toggle **Money/Pips** siempre visibles
3. **Scatter plot SVG responsive** de MAE×MFE:
   - Cada trade como un punto (verde ganador, rojo perdedor) con jitter determinista
   - Gridlines, etiquetas de ejes y sombreado de cuadrantes (timing bueno/malo)
   - Hover con detalles del trade
   - Chips de percentiles (P50/P75/P90)
   - Filtra el sentinel `-99999999` (trades sin datos MAE/MFE)
4. **Diagnósticos automáticos**:
   - "Captures only X% of available MFE" → revisar TP
   - "Low entry efficiency" → revisar trigger
   - "Losing trades have much higher MAE than average" → SL se salta
   - "Good timing detected" → todo OK
5. **Distribuciones de eficiencia** (histogramas entrada y salida) con rango completo 0–100%, línea de referencia en 0.50 (entrada aleatoria) y leyenda
6. **Comparativa Long vs Short** con cabecera siempre visible ("no trades in this direction" si no hay operaciones)
7. **Extensiones**:
   - Tablas de trades extremos (peor MAE, menor captura de MFE)
   - "Timing over time": gráfico de líneas trimestral (entry eff, exit eff, MFE capture)
   - Win rate por cuartil de MAE
8. **Simulador de mejora extendido** (entrada + salida): ¿cuánto subiría el PnL? Modelo corregido (las perdedoras ya no se vuelven break-even) y desglose exit-only/entry-only/combinado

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
- **Filtro Short vacío o con trades raros**: antes el filtro Short mostraba trades Long; verificado y corregido.
- **Modo Pips sin datos**: si el databank no trae `MAEPips`/`MFEPips`, el plugin lo avisa y usa Money.

## 📚 Notas

- Scatter plot en **SVG inline** con `ResizeObserver` (se redibuja al redimensionar el iframe).
- Filtra el sentinel `-99999999` (`NOT_DEFINED`) de los campos MAE/MFE.
- Histogramas corregidos: rango 0–100% completo, colores por calidad (0.5–0.7 verde, no rojo) y línea de referencia 0.50 = entrada aleatoria.
- i18n en/es sincronizadas con la UI.
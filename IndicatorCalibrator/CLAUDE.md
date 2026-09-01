# Indicator Calibrator — SQX ResultsPlugin

Plugin de StrategyQuant X (SQX 144+) que **genera rangos de search-space** para el Genetic Builder de SQX, calibrados al símbolo y timeframe de la estrategia activa.

## ¿Qué hace?

Cuando el usuario selecciona una estrategia en SQX, este plugin:

1. **Lee el símbolo, timeframe y rango de datos** de la estrategia activa (vía `STRATEGY_DATA`).
2. Presenta una **lista de indicadores** soportados (RSI, MACD, Bollinger Bands, ATR, MA, Stochastic, ADX, CCI, Williams %R, OBV, MFI, Aroon) con tooltip explicativo por indicador.
3. Para cada indicador, el usuario selecciona parámetros (`min`, `max`, `step`, `default`) desde **tres fuentes de calibración**:
   - **KB** (Knowledge Base) — rangos curados offline desde literatura clásica (Wilder, Bollinger, Appel, etc.). Confianza alta.
   - **Online** — extraídos de búsqueda web vía CORS proxy. Confianza media; verificar.
   - **Manual** — defaults genéricos. Confianza baja; revisar cuidadosamente.
4. Cada fuente se etiqueta visualmente con un **tag** (KB / Online / Manual) y un tooltip que describe el origen.
5. Genera un **JSON descargable** con nombre `{symbol}_{timeframe}_calibration.json` que contiene los `min`, `max`, `step`, `default` por parámetro por indicador.
6. Muestra un **preview del JSON** y permite copiarlo al portapapeles o descargarlo.
7. Incluye **instrucciones paso a paso** para importar los rangos manualmente al SQX Builder (SQX no expone import JSON nativo para search-space).

## Indicadores soportados

RSI, MACD, Bollinger Bands, ATR, MA (SMA/EMA/WMA/SMMA), Stochastic, ADX, CCI, Williams %R, OBV, MFI, Aroon. Cada uno tiene un tooltip HTML con la definición y los clásicos por defecto.

## Mensajes PostMessage utilizados

- `STRATEGY_DATA` — fuente de `projectName`, `databankName`, `strategyName`, símbolo, timeframe.
- `GET_SYMBOL_INFO` — para obtener metadatos del símbolo que ayudan a la calibración.

## Tech stack

- Vue 3 (`vue.global.prod.js` local).
- Generación y descarga de JSON en cliente (sin backend).
- Localización: 12 idiomas (`cz`, `de`, `en`, `es`, `fr`, `id`, `it`, `pl`, `pt`, `ru`, `zh-CN`, `zh-TW`).

## Archivos del plugin

```
IndicatorCalibrator/
├── index.html
├── vue.global.prod.js
└── locales/
    ├── cz.json
    ├── de.json
    ├── en.json
    ├── es.json
    ├── fr.json
    ├── id.json
    ├── it.json
    ├── pl.json
    ├── pt.json
    ├── ru.json
    ├── zh-CN.json
    └── zh-TW.json
```

## Cuándo es útil

- **Al empezar un proyecto nuevo** en SQX y necesitar rangos de búsqueda inicial razonables (no demasiado amplios → evita overfitting; no demasiado estrechos → mata la exploración).
- **Adaptar parámetros clásicos** a un símbolo o timeframe exótico (ej. EURUSD M1 vs SPX500 H1 requieren rangos muy distintos).
- **Reutilizar** la calibración entre proyectos guardando el JSON descargado.

## Limitaciones

- La fuente "Online" depende de un CORS proxy externo; sin red, sólo KB y Manual están disponibles.
- **SQX no provee un import JSON nativo** para search-space; el workflow estándar es descargar el JSON y entrar los rangos manualmente en cada bloque del Builder.
- "Manual" es un fallback; **revisar siempre** antes de usarlo en producción.

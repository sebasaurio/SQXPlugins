# CustomPlugin — SQX ResultsPlugin (Template + Live API Demo)

Plugin de StrategyQuant X (SQX 144+) que sirve como **plantilla y guía de referencia** para crear nuevos ResultsPlugins. Incluye documentación embebida y un **demo en vivo** de todos los tipos de mensaje de la PostMessage API.

## ¿Qué hace?

Este plugin **no es una herramienta analítica** — es el template que SQX recomienda como punto de partida. Cuando el usuario lo abre en SQX, ve:

1. **Documentación HTML embebida** que explica:
   - Cómo crear un plugin custom (estructura de carpetas, `index.html`, reinicio de SQX).
   - Cómo funciona el escaneo automático de `user/extend/ResultsPlugins/`.
   - Qué pasa cuando se selecciona una estrategia (mensaje `STRATEGY_DATA`).
   - Lista completa de mensajes entrantes y salientes con descripción.
   - 12 ejemplos de uso (request stats, listen STRATEGY_DATA, listen STATS_RESPONSE, request orders, theme changes, request LAST_SETTINGS_XML, request SOURCE_CODE en distintos formatos, request SYMBOL_INFO, helper de order type/close type).
   - Lista de **todos los campos disponibles** en `STATS_RESPONSE` y `ORDERS_RESPONSE` con descripción de cada uno.
2. **Demo en vivo** — al seleccionar una estrategia, el plugin envía todas las requests (`GET_STATS`, `GET_ORDERS`, `GET_LAST_SETTINGS_XML`, `GET_SOURCE_CODE` en pseudo, `GET_SYMBOL_INFO` para `EURUSD_M1_dukas`) y **renderiza las respuestas JSON en text areas** para que el desarrollador pueda ver la forma exacta de cada payload.
3. **Theme handling** — soporta `SET_THEME` con clase `dark-theme` en `body`.

## Mensajes PostMessage utilizados (todos los disponibles)

### Entrada

- `STRATEGY_DATA` — dispara las requests.
- `SET_THEME` — toggle light/dark.
- `STATS_RESPONSE` → render en `<textarea id="statsResponse">`.
- `ORDERS_RESPONSE` → render en `<textarea id="ordersResponse">` (con helpers `getOrderTypeString` y `getOrderCloseTypeString` documentados).
- `LAST_SETTINGS_XML_RESPONSE` → render del XML en `<textarea id="settingsResponse">`.
- `SOURCE_CODE_RESPONSE` → render del code en `<textarea id="pseudocodeResponse">`.
- `SYMBOL_INFO_RESPONSE` → render en `<textarea id="symbolInfoResponse">`.

### Salida

- `GET_STATS` (con `direction:0, sampleType:127, plType:10`).
- `GET_ORDERS` (con `direction:0, sampleType:127`).
- `GET_LAST_SETTINGS_XML`.
- `GET_SOURCE_CODE` con `format: 'pseudo'`.
- `GET_SYMBOL_INFO` con `symbol: 'EURUSD_M1_dukas'`.

## Tech stack

- **Vanilla JS** (sin Vue, sin librerías).
- CSS plano con dos temas (light + dark-theme) mediante clase en `body`.
- Sin `vue.global.prod.js` ni locales — single-file HTML puro.

## Archivos del plugin

```
CustomPlugin/
└── index.html
```

## Cuándo es útil

- **Como punto de partida** para cualquier nuevo plugin: copia esta carpeta, renómbrala, edita `index.html` y tendrás la infraestructura PostMessage ya montada.
- **Como referencia del API** completo cuando se programa otro plugin.
- **Para ver payloads reales** de cada mensaje sin tener que añadir `console.log` en otro plugin.
- **Para validar que el flujo PostMessage funciona** tras un cambio mayor en SQX.

## Limitaciones

- Es una **herramienta de desarrollo**, no un plugin de análisis. No debe desplegarse como plugin "productivo" en una lista de 3 plugins de una licencia Pro.
- El demo usa `EURUSD_M1_dukas` hard-coded como símbolo de prueba; si el databank no tiene ese símbolo, la respuesta de `GET_SYMBOL_INFO` será `null`.

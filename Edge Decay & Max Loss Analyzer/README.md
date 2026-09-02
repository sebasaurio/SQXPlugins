# Edge Decay & Max Loss Analyzer — SQX 144+ Plugin

Plugin para StrategyQuant X 144+ que analiza la **calidad del edge** de cada estrategia y mide cuánto degrada del In-Sample al Out-of-Sample.

## 🎯 Qué hace

Cuando clicas una estrategia en SQX, este plugin muestra:

1. **Score 0-100** de calidad del edge con grado A-F
2. **Desglose en 4 pilares**:
   - Rentabilidad
   - Consistencia
   - Gestión de Riesgo
   - Calidad de Entrada
3. **Comparativa IS vs OOS** de las métricas clave con decay y veredicto
4. **XS (calidad de entradas) año por año** — visualización clara
5. **Análisis de trades concurrentes** — detecta dependencia de Allow Duplicate Trades
6. **Filtro de dirección persistente (All/Long/Short)** — re-ejecuta los datos con la dirección elegida; el score, el decay, los streaks, el XS y la concurrencia se recalculan para esa dirección
7. **Parsing de fechas SQX corregido** — soporta el formato con puntos `YYYY.MM.DD HH:MM:SS` (que `new Date()` no entiende) y timestamps numéricos
8. **Estado vacío claro** — si una dirección no tiene trades, se muestra un mensaje explícito en vez de tablas vacías
9. **Header compacto** — chip con la estrategia + proyecto/databank, sin el banner con gradiente

Se conservan las **3 pestañas** (Analysis / Streaks / Config) y la **configuración de pilares** (pesos, presets y tipo Edge vs Strategy).

## 📦 Instalación

### Paso 1: Copiar la carpeta

Copia la carpeta `Edge Decay & Max Loss Analyzer` completa (con su `index.html` y `locales/`) a:

```
[Tu instalación SQX]/user/extend/ResultsPlugins/Edge Decay & Max Loss Analyzer/
```

### Paso 2: Copiar Vue 3 desde otro plugin

El plugin necesita `vue.global.prod.js`. Cópialo desde un plugin oficial existente:

```
Origen:  user/extend/ResultsPlugins/Prop analytics/vue.global.prod.js
Destino: user/extend/ResultsPlugins/Edge Decay & Max Loss Analyzer/vue.global.prod.js
```

(O desde `Prop Monte Carlo` o `RobustnessScorecard` que también lo tienen)

### Paso 3: Reiniciar SQX

Cierra y abre SQX (o usa el botón de reload en la pestaña Results).

### Paso 4: Usar

1. Abre cualquier databank
2. Selecciona una estrategia
3. Ve a la pestaña Results
4. Selecciona "Edge Decay & Max Loss Analyzer"
5. Analiza el score y los pilares (puedes cambiar All/Long/Short y el tipo Edge vs Strategy)

## 🗑️ Desinstalación

Si no te gusta o quieres quitarlo:

1. Cierra SQX
2. Borra la carpeta `Edge Decay & Max Loss Analyzer/`
3. Abre SQX

Sin secuelas, sin residuos.

## 🛡️ Seguridad

- Solo lee datos vía PostMessage API
- No escribe nada
- No modifica estrategias ni databanks
- 100% local, sin red

## 📋 Idiomas soportados

- Inglés (en)
- Español (es)

El idioma se cambia automáticamente según la configuración de SQX.

## 🐛 Troubleshooting

### "No se ve el plugin en la lista"

- Verifica que la carpeta esté en `user/extend/ResultsPlugins/`
- Verifica que dentro hay un `index.html`
- Reinicia SQX completamente
- Verifica que tu licencia permite plugins (Pro: 3 máx, Ultimate: ilimitados)

### "Aparece la pantalla pero está vacía"

- Necesitas tener una estrategia seleccionada en el databank
- La estrategia debe tener periodo OOS configurado

### "Mensaje de 'sin trades' al cambiar de dirección"

- Es normal: esa dirección no tiene trades en el backtest (o su muestra no los incluye). Cambia a All o a la otra dirección.

### "Stats no cargan"

- Revisar la consola del navegador (F12 en SQX si está disponible)
- Verificar que `vue.global.prod.js` está en la carpeta del plugin

### "Fechas extrañas o trades mal ordenados"

- El plugin ya parsea el formato con puntos de SQX (`YYYY.MM.DD HH:MM:SS`) y los timestamps numéricos; si persiste, revisa la consola del navegador.

## 📚 Estructura

```
Edge Decay & Max Loss Analyzer/
├── index.html              ← código principal del plugin
├── vue.global.prod.js      ← Vue 3 (copiar desde otro plugin)
├── locales/
│   ├── en.json
│   └── es.json
└── README.md               ← este archivo
```
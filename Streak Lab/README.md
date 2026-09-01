# Streak Lab — SQX 144+ Plugin

Plugin para StrategyQuant X 144+ que analiza las **rachas ganadoras y perdedoras** de cada estrategia y compara las rachas observadas con la distribución esperada por puro azar.

## 🎯 Qué hace

Cuando clicas una estrategia en SQX, este plugin muestra:

1. **4 KPIs** — racha perdedora máxima, racha ganadora máxima, promedios y conteo
2. **Detalles de la peor/mejor racha** con fechas, duración, P&L acumulado y % sobre capital
3. **Monte Carlo vs azar** — simula N secuencias aleatorias con el mismo Win Rate y compara p-values (¿las rachas reales son más largas que el azar produciría?)
4. **Simulador de stop psicológico** — ¿habría sido rentable parar la estrategia cada vez que el DD superó X%?
5. **Distribuciones de longitud** de rachas (histogramas W/L)
6. **Timeline coloreado** de todos los trades para visualizar visualmente las rachas

## 📦 Instalación

### Paso 1: Verificar la carpeta

La carpeta `Streak Lab/` debe contener:
- `index.html`
- `vue.global.prod.js` (162 KB, copia literal)
- `locales/en.json`
- `locales/es.json`

Ubicación correcta:
```
[Tu instalación SQX]/user/extend/ResultsPlugins/Streak Lab/
```

### Paso 2: Reiniciar SQX

Cierra y abre SQX (o usa el botón de reload en la pestaña Results).

### Paso 3: Usar

1. Abre cualquier databank
2. Selecciona una estrategia
3. Ve a la pestaña Results
4. Selecciona "Streak Lab"
5. Pulsa "Ejecutar" en la sección Monte Carlo o Simulador de stop

## 🗑️ Desinstalación

1. Cierra SQX
2. Borra la carpeta `Streak Lab/`
3. Abre SQX

Sin secuelas, sin residuos.

## 🛡️ Seguridad

- Solo lee datos vía PostMessage API
- No escribe nada, no toca tu disco fuera de localStorage (no usa localStorage en este plugin)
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
- La estrategia debe tener al menos 5 trades (mínimo para detectar rachas)

### "Monte Carlo tarda mucho"
- 10,000 simulaciones con 500 trades cada una pueden tardar 5-10 segundos
- Usa 500 simulaciones para vista rápida, 5,000-10,000 para p-values confiables

## 📚 Estructura

```
Streak Lab/
├── index.html              ← código principal del plugin
├── vue.global.prod.js      ← Vue 3 (162 KB, copia idéntica)
├── locales/
│   ├── en.json
│   └── es.json
└── README.md               ← este archivo
```
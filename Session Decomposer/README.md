# Session Decomposer — SQX 144+ Plugin

Plugin para StrategyQuant X 144+ que descompone el rendimiento de una estrategia por **sesión de mercado** (Asia, Londres, Overlap, NY, Off-hours) y genera alertas + simulador de filtro de horario.

## 🎯 Qué hace

Cuando clicas una estrategia en SQX, este plugin muestra:

1. **4 KPIs** — total trades, mejor sesión, peor sesión, P&L neto
2. **Tabla de métricas por sesión** — # trades, % del total, P&L, PF, Win Rate, duración promedio, Max DD %
3. **Significancia estadística** — Mann-Whitney U test pairwise entre sesiones (badge ⚠ SIG en sesiones significativamente diferentes)
4. **Alertas automáticas** — sesiones con PF < 1 + suficiente volumen, o concentración excesiva
5. **Bar chart** de P&L por sesión
6. **Heatmap hora × día de la semana** con expectancy por celda (rojo = negativo, verde = positivo)
7. **Simulador de filtro de horario** — modo auto (excluir sesiones con PF<1) o manual, calcula impacto en P&L y PF

## 🕐 Zonas horarias soportadas

Por defecto Exness UTC+2/UTC+3. Selector de -12 a +12 para cualquier broker.

## 📦 Instalación

### Paso 1: Verificar la carpeta
```
[Tu instalación SQX]/user/extend/ResultsPlugins/Session Decomposer/
├── index.html
├── vue.global.prod.js      (162 KB)
├── locales/en.json
└── locales/es.json
```

### Paso 2: Reiniciar SQX o usar reload

### Paso 3: Usar
1. Selecciona una estrategia en el databank
2. Ve a Results → Session Decomposer
3. Ajusta timezone si tu broker no es Exness
4. Pulsa "Simulate" en el filtro para ver el impacto

## 🐛 Troubleshooting

- **Heatmap todo vacío**: el broker TZ es probablemente incorrecto. Prueba UTC+0 primero.
- **"No enough trades"**: necesitas al menos 10 trades con timestamps válidos.

## 📚 Estructura

```
Session Decomposer/
├── index.html
├── vue.global.prod.js
├── locales/
│   ├── en.json
│   └── es.json
└── README.md
```
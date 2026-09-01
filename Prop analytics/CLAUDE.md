# Prop analytics — SQX ResultsPlugin

Plugin de StrategyQuant X (SQX 144+) de **análisis estadístico avanzado** diseñado para las métricas que las proprietary trading firms (FTMO, TopStep, etc.) evalúan para aprobar o rechazar una cuenta.

## ¿Qué hace?

Cuando el usuario selecciona una estrategia en SQX, este plugin calcula y visualiza:

1. **Strategy Parameters (configurables)**:
   - Post-Streak Threshold (cuántas pérdidas consecutivas disparan el análisis de "edge post-racha").
   - Starting Capital (capital inicial de la evaluación prop firm).
   - Daily DD Limit % (límite diario del prop firm).
   - Contract Size (tamaño del contrato del subyacente para cálculo de margen/apalancamiento).
   - Max Allowed Leverage (apalancamiento máximo permitido por el prop firm).
2. **Prop Firm Constraints card** — métricas evaluadas por prop firms para determinar consistencia y safety buffer:
   - **Max Daily Drawdown** — peor pérdida diaria cerrada como % del capital inicial.
   - **Daily Limit Headroom** — distancia entre tu peor día histórico y el límite del prop firm.
   - **Consistency Rule Compliance** — % del profit total generado por tu mejor día (la mayoría de prop firms rechazan si >30–50%).
3. **Daily Profit & Loss** — visualización cronológica de días verdes/rojos, mejor y peor día.
4. **Margin & Leverage Risk** — simula las reglas de margen del prop firm calculando el **True Leverage** (Notional Value / Account Balance) de todos los trades concurrentes. Marca BREACHED si supera el límite permitido.
5. **Post-Streak Edge** — calcula si hay ventaja estadística en desplegar la estrategia **después** de una racha de X pérdidas consecutivas. Compara baseline vs retornos post-racha, incluyendo Win Rate post-racha, avg losing streak, recovery time, winning streak mode.
6. **Drawdown Duration** — el tiempo consecutivo más largo bajo el peak equity (días). Los prop firms valoran recovery rápido.
7. **Holding Time Behavior** — compara avg holding de winners vs losers. **Flagged** si se sostienen perdedores mucho más tiempo que ganadores (señal de control psicológico pobre o SL mal calibrado).
8. **Consistency Score** — desviación estándar mensual + % de días profitable.
9. **Tail Risk (95%)** — VaR y Expected Shortfall (CVaR) diarios.
10. **Regime Performance** — proxy de régimen de mercado (Momentum / Choppy / High Vol) para identificar en qué entorno la estrategia brilla o sangra.

## Mensajes PostMessage utilizados

- `STRATEGY_DATA` — estrategia seleccionada.
- `GET_ORDERS` — fuente principal: reconstruir equity curve día a día, calcular holding time, concurrent trades, etc.
- `GET_STATS` — métricas agregadas.

## Tech stack

- Vue 3 (`vue.global.prod.js` local).
- Canvas / SVG para visualizaciones (daily P&L grid, leverage line).
- Localización: 12 idiomas (`cz`, `de`, `en`, `es`, `fr`, `id`, `it`, `pl`, `pt`, `ru`, `zh-CN`, `zh-TW`).

## Archivos del plugin

```
Prop analytics/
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

- **Antes de comprar un challenge prop firm** — simula si tu estrategia pasa los criterios del broker.
- **Detectar fallas de consistencia** que un prop firm rechazaría (un día con 60% del profit, etc.).
- **Evaluar el safety buffer** entre tu peor drawdown histórico y el límite del prop firm.
- **Detectar leverage oculto** — una estrategia con varios trades concurrentes puede superar el límite de apalancamiento sin que el usuario lo sepa.
- **Evaluar la disciplina del SL** — si los perdedores se sostienen mucho más que los winners, hay un problema.

## Limitaciones

- **Portfolios no soportan** la simulación de Margin & Leverage (la asignación dinámica de capital entre sub-estrategias hace el cálculo poco fiable).
- El análisis de régimen es un **proxy**, no una clasificación oficial de régimen de mercado.
- El disclaimer deja claro: las métricas son math estadístico, no advice financiero.

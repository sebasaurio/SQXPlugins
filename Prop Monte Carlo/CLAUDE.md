# Prop Monte Carlo — SQX ResultsPlugin

Plugin de StrategyQuant X (SQX 144+) que **simula la probabilidad de pasar un challenge de prop firm** mediante simulación Monte Carlo.

## ¿Qué hace?

Este plugin no se ata a la estrategia seleccionada en SQX — es una **calculadora de simulación Monte Carlo** que el usuario alimenta con parámetros manuales y luego corre N simulaciones. Está pensado para responder: *"¿qué tan probable es que esta estrategia pase un challenge?"*.

### Parámetros configurables

- **Start Equity** — capital inicial de la cuenta (ej. $100.000).
- **Win Rate** — % de trades ganadores.
- **Risk Per Trade** — % del capital arriesgado por trade.
- **Reward to Risk (R)** — ratio de payoff (ej. 2 = ganas 2R por cada 1R arriesgado).
- **Profit Target** — % de ganancia objetivo del challenge (ej. 10%).
- **Max Drawdown** — % de pérdida máxima permitida (ej. 10%).
- **Simulations** — # de universos a simular (típico: 1.000–10.000).
- **Trades per Sim** — # de trades por simulación.

### Outputs

- **Pass Probability** — % de simulaciones que alcanzan el Profit Target **antes** de tocar el Max Drawdown.
- **Risk of Ruin** — % de simulaciones que tocan el Max Drawdown **antes** de alcanzar el target.
- Visualización de **canvas** con líneas Start → Target → Max DD mostrando las trayectorias de las simulaciones.

## Mensajes PostMessage utilizados

Este plugin **no consume datos de la estrategia**. Es un simulador puro. Sólo escucha `SET_THEME` para mantener consistencia visual con SQX.

## Ejemplo de uso del tooltip del plugin

> Si tu estrategia tiene 50% win rate y 1:2 RRR, y arriesgas 1% por trade para alcanzar un target de 10% sin tocar un DD de 10%:
> 1. Introduce estos valores en los parámetros.
> 2. Pulsa Run Simulation (ej. 1.000 veces).
> 3. Si "Pass Probability" = 70%, en 700 de 1.000 universos simulados la estrategia alcanzó el target antes del DD limit.

## Tech stack

- Vue 3 (`vue.global.prod.js` local).
- Canvas para visualización de las trayectorias Monte Carlo.
- Generación de números aleatorios y simulación de secuencias trade-a-trade en JS puro.
- Localización: 12 idiomas (`cz`, `de`, `en`, `es`, `fr`, `id`, `it`, `pl`, `pt`, `ru`, `zh-CN`, `zh-TW`).

## Archivos del plugin

```
Prop Monte Carlo/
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

- **Dimensionar el challenge** — antes de pagar, saber si tus números de Win Rate y RRR tienen probabilidad razonable de pasar.
- **Ajustar Risk Per Trade** — ver cómo cambia la Pass Probability al variar el riesgo por trade.
- **Stress-test** de los parámetros — saber qué tan cerca estás del Risk of Ruin.
- **Comunicar el riesgo** a stakeholders con un número agregado y un visual.

## Diferenciación con `Prop analytics`

- **`Prop analytics`** analiza **el histórico real** de la estrategia (lo que pasó).
- **`Prop Monte Carlo`** simula **miles de futuros posibles** a partir de los parámetros que tú le das.

## Limitaciones

- El Monte Carlo asume trades **i.i.d.** (independientes e idénticamente distribuidos) — la realidad tiene rachas, regímenes y correlaciones seriales que el modelo no captura.
- El disclaimer del plugin incluye textualmente: *"This tool utilizes statistical math based on random trade sequences (Monte Carlo sampling)."*
- La Pass Probability es una cota optimista: asume que los parámetros son estables en el tiempo.

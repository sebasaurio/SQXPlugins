# StrategyQuant X ResultsPlugins

[English](README.md) | **Español**

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

Colección de **ResultsPlugins** para [StrategyQuant X](https://strategyquant.com) (SQX 144+). Cada plugin es una app HTML de un solo archivo que se carga dentro de la pestaña **Results** de SQX y analiza la estrategia seleccionada actualmente en el árbol de estrategias.

Todos los plugins se comunican con SQX exclusivamente mediante la **API PostMessage** (`STRATEGY_DATA`, `GET_STATS`, `GET_ORDERS`, `GET_SOURCE_CODE`, etc.). Sin servidor ni CDN — todo corre offline dentro de un iframe.

## Instalación

1. Copia la carpeta (o carpetas) de plugins en `user/extend/ResultsPlugins/` dentro de tu instalación de SQX.
2. Reinicia SQX o usa el **icono de recarga** en la pestaña Results para ver cambios sin reiniciar por completo.
3. Cada subcarpeta con un `index.html` se registra automáticamente como una pestaña nueva en Results.

> **Nota:** la cantidad de plugins personalizados permitida depende de tu licencia (Starter: 0, Pro: 3, Ultimate: ilimitados).

## Plugins

| Plugin | Descripción |
|--------|-------------|
| [**2026 Performance Detail**](./2026%20Performance%20Detail/) | Desglose profundo por año con **selector de año** (elige cualquier año y todo se recalcula) y **filtro de dirección**. Métricas principales, P&L mensual, análisis por día de la semana / dirección / símbolo, distribuciones de motivo de cierre y duración, clasificación por R-múltiplo, calendario de trades, tablas dinámicas, mejores/peores trades con concentración Pareto y T-test. Tres pestañas: Decision, Detail y **Compare** (comparación lado a lado de 2+ años con barras de Net Profit, tarjetas de veredicto, resaltado del mejor/peor año y flechas de tendencia). |
| [**Cost Reality Check**](./Cost%20Reality%20Check/) | Estima cuánto del edge del backtest sobrevive a costos reales de ejecución: escenarios configurables de spread/slippage/swap (globales o por símbolo), costo break-even por trade en pips, PF/equity ajustados, veredicto de costo real (SURVIVES / THIN / KILLED) y exposición a overnight y gaps. Filtro de dirección. |
| [**CustomPlugin**](./CustomPlugin/) | Plantilla + demo en vivo de toda la API PostMessage. Documentación embebida y ejemplo funcional de cada tipo de mensaje — el punto de partida recomendado para crear plugins nuevos. |
| [**Drawdown Anatomy**](./Drawdown%20Anatomy/) | Disecciona cada episodio de drawdown de una estrategia: clasificación del perfil, visualización temporal, catálogo completo (fechas de pico/valle/recuperación, profundidad, duración, cantidad de trades), causa estructural por episodio (racha, gradual, gran pérdida), umbral configurable, filtro de dirección y comparación de drawdown Long vs Short. |
| [**EGT — Edge Genuineness Tester**](./EGT/) | Ejecuta un test estadístico de permutación para determinar si el edge de una estrategia supera al azar. Usa métricas dependientes del orden (mayor racha ganadora/perdedora, Max Drawdown, Equity Sharpe) que sí cambian al permutar, con p-values, percentiles, filtro de dirección y veredictos configurables. |
| [**Edge Decay & Max Loss Analyzer**](./Edge%20Decay%20%26%20Max%20Loss%20Analyzer/) | Mide la calidad del edge y cuánto se degrada del In-Sample al Out-of-Sample, con score 0–100, nota A–F, pesos/presets configurables por pilar, análisis de rachas IS/OOS y filtro de dirección que recalcula todo. |
| [**Edge Decay Analyzer v2**](./Edge%20Decay%20Analyzer%20v2/) | Coexiste con el original. Monitorea la evolución temporal del edge con ventanas móviles, tests de tendencia Mann-Kendall, proyecciones lineales y gráficos responsive. IS vs OOS se calcula desde el SampleType por trade; filtro de dirección + ventana/solapamiento configurables. |
| [**Expectancy Mapper**](./Expectancy%20Mapper/) | Mapea la expectativa en dimensiones temporales (día de la semana, hora y mes en una sola vista) y autogenera filtros de SQX para excluir celdas destructoras de valor. Filtro de dirección, control Min-N, tablas de destructores y código de filtro generado. |
| [**IndicatorCalibrator**](./IndicatorCalibrator/) | Genera rangos de espacio de búsqueda para el Genetic Builder de SQX, calibrados para el símbolo y timeframe de la estrategia activa, a partir de una base de conocimiento curada (Wilder, Bollinger, Appel, etc.). Soporta 11 indicadores y 12 idiomas. |
| [**OOSDegradationScorecard**](./OOSDegradationScorecard/) | Compara rendimiento In-Sample vs Out-of-Sample para detectar sobreajuste y cuantificar la supervivencia en datos no vistos. Emite una nota A–F con desglose de hallazgos y etiqueta de adecuación de la muestra. |
| [**Prop analytics**](./Prop%20analytics/) | Análisis estadístico avanzado de las métricas que evalúan las mesas propietarias (FTMO, TopStep, etc.): drawdown diario, cumplimiento de la regla de consistencia, riesgo de margen y apalancamiento, y conformidad con restricciones de prop firms. |
| [**Prop Monte Carlo**](./Prop%20Monte%20Carlo/) | Simulador Monte Carlo que estima la probabilidad de aprobar un challenge de prop firm a partir de parámetros manuales (win rate, riesgo por trade, R:R, objetivo de beneficio, drawdown máximo). |
| [**Risk of Ruin & Capital Planner**](./Risk%20of%20Ruin%20%26%20Capital%20Planner/) | Intervalos de confianza bootstrap (P50/P95/P99) sobre la distribución real de trades, probabilidad simulada de ruina para riesgos de 0.25–5%, Kelly, capital mínimo (2× max DD P99), trayectoria media de la cuenta por nivel de riesgo y matriz de recuperación de drawdown. Filtro de dirección. |
| [**Session Decomposer**](./Session%20Decomposer/) | Descompone el rendimiento de la estrategia por sesión de mercado (Asia, Londres, Overlap, NY, fuera de horario), con alertas y un simulador de filtro horario. |
| [**Streak Lab**](./Streak%20Lab/) | Analiza rachas ganadoras/perdedoras, las compara con una distribución de puro azar (Monte Carlo), incluye simulador de stop psicológico, distribuciones de longitud, línea temporal de trades coloreada, comparación de rachas Long vs Short y tablas de mejores rachas. Filtro de dirección. |
| [**Trade Quality Classifier**](./Trade%20Quality%20Classifier/) | Clasifica cada trade individualmente por calidad y detecta si la rentabilidad depende de unos pocos trades excepcionales. Incluye simulador de impacto de outliers, calidad en el tiempo, tabla de peores pérdidas, filtro de dirección y comparación Long vs Short. |
| [**Trade Timing MAE-MFE**](./Trade%20Timing%20MAE-MFE/) | Mide la calidad de entrada/salida usando MAE (Maximum Adverse Excursion) y MFE (Maximum Favorable Excursion). Scatter plot responsive, distribuciones de eficiencia, toggle Money/Pips, gráfico de timing en el tiempo, win rate por cuartil de MAE y simulador de mejora de entrada+salida. Filtro de dirección. |
| [**Walk-Forward Survival Matrix**](./Walk-Forward%20Survival%20Matrix/) | Test walk-forward secuencial multi-fold anti-sobreajuste: cada segmento temporal se evalúa out-of-sample contra todo lo anterior. Muestra % de folds rentables, PF OOS promedio, estabilidad de signo, veredicto A–F, tabla por fold, heatmap de supervivencia, barras de Net OOS, curva de equity con límites de fold y comparación IS/OOS real cuando existe. Filtro de dirección. |

## Stack

- **Vanilla JS** o **Vue 3** (`vue.global.prod.js` local — sin CDN, sin npm, sin bundler).
- Un `index.html` por plugin.
- Propiedades CSS personalizadas para tema claro/oscuro (`data-theme`).
- `<canvas>` HTML5 para gráficos propios.
- i18n vía `locales/*.json` en muchos plugins (en, es, de, fr, it, pl, pt, ru, cz, id, zh-CN, zh-TW).

## Cómo crear tu propio plugin

Consulta [CLAUDE.md](./CLAUDE.md) para la arquitectura completa: API PostMessage, referencia de campos de stats/orders, patrones de theming, gráficos canvas, tooltips y la convención obligatoria de disclaimer. **CustomPlugin** es una referencia funcional en vivo.

## Licencia

[MIT](LICENSE) © 2026 Sebastian Cardoza

Proporcionado con fines informativos y educativos. El trading conlleva riesgo sustancial; el rendimiento histórico e hipotético puede no reflejar las condiciones futuras del mercado.

Análisis de Endpoints de la API inBestia
Basado en el análisis del código fuente, puedo identificar los siguientes endpoints disponibles en la API de inBestia, junto con los datos que manejan:
1. Endpoints Principales
Health Check

Ruta: /health
Método: GET
Descripción: Verifica si la API está funcionando correctamente.
Respuesta: Texto plano indicando el estado del servicio.

Página Principal

Ruta: /
Método: GET
Descripción: Página de bienvenida de la API.
Respuesta: Texto plano con mensaje de bienvenida.

2. Endpoints de Análisis y Datos
Análisis de Activos

Ruta: /api/v1/analyze
Método: POST
Descripción: Analiza un activo financiero y devuelve su puntuación basada en análisis técnico y fundamental.
Parámetros:

symbol: Símbolo del activo (ej: "AAPL")
timeframe: Periodo de tiempo (daily, weekly, monthly)
include_fundamental: Opcional, booleano para incluir análisis fundamental


Respuesta:

symbol: Símbolo del activo
timeframe: Periodo de tiempo utilizado
score: Puntuación global del activo
technical_score: Puntuación del análisis técnico
fundamental_score: Puntuación del análisis fundamental (si se solicitó)
trend_score: Puntuación de tendencia
momentum_score: Puntuación de momento
volatility_score: Puntuación de volatilidad
volume_score: Puntuación de volumen
suggested_operation: Operación sugerida (compra, venta, mantener)
explanation: Explicación textual del análisis



Datos Históricos

Ruta: /api/v1/historical
Método: POST
Descripción: Obtiene datos históricos de precios para un activo.
Parámetros:

symbol: Símbolo del activo
timeframe: Periodo de tiempo
limit: Opcional, número máximo de registros a devolver


Respuesta:

symbol: Símbolo del activo
timeframe: Periodo de tiempo
data: Array de objetos CandleData con formato OHLCV (Open, High, Low, Close, Volume)

Cada objeto contiene: timestamp, open, high, low, close, volume





Indicadores Técnicos

Ruta: /api/v1/indicators
Método: POST
Descripción: Calcula indicadores técnicos para un activo.
Parámetros:

symbol: Símbolo del activo
timeframe: Periodo de tiempo
indicators: Lista de indicadores a calcular (strings)


Respuesta:

symbol: Símbolo del activo
timeframe: Periodo de tiempo
indicators: Objeto JSON con los indicadores calculados


Indicadores soportados:

macd: MACD (Moving Average Convergence Divergence)
rsi: RSI (Relative Strength Index)
bollinger: Bandas de Bollinger
adx: ADX (Average Directional Index)
stochastic: Oscilador Estocástico
atr: ATR (Average True Range)
obv: OBV (On-Balance Volume)
cci: CCI (Commodity Channel Index)
acc_dist: Acumulación/Distribución
ema: EMA (Exponential Moving Average)
sma: SMA (Simple Moving Average)



Comparación de Activos

Ruta: /api/v1/compare
Método: POST
Descripción: Compara múltiples activos financieros.
Parámetros:

symbols: Lista de símbolos de activos
timeframe: Periodo de tiempo
include_fundamental: Opcional, booleano para incluir análisis fundamental


Respuesta:

timeframe: Periodo de tiempo
results: Array de objetos CompareResult

Cada objeto contiene:

symbol: Símbolo del activo
score: Puntuación global
technical_score: Puntuación técnica
fundamental_score: Puntuación fundamental (si aplica)
strengths: Lista de fortalezas identificadas
weaknesses: Lista de debilidades identificadas
suggested_operation: Operación sugerida
rank: Posición en el ranking de comparación







Información de la API

Ruta: /api/v1/info
Método: GET
Descripción: Devuelve información general sobre la API.
Respuesta: Información sobre la API (no hay detalles específicos en el código revisado).

3. Endpoints de Dashboard (Métricas)
Estado de Proveedores

Ruta: /api/v1/providers/status
Método: GET
Descripción: Obtiene el estado de los proveedores de datos financieros.
Respuesta: Lista de objetos ProviderStatus con información sobre cada proveedor.

Métricas del Sistema

Ruta: /api/v1/metrics/system
Método: GET
Descripción: Obtiene métricas de rendimiento del sistema.
Respuesta: Objeto SystemMetrics con información sobre CPU, memoria, conexiones a base de datos, etc.

Métricas de Reconciliación

Ruta: /api/v1/metrics/reconciliation
Método: GET
Descripción: Obtiene métricas sobre el proceso de reconciliación de datos.
Respuesta: Información sobre la reconciliación de datos entre diferentes proveedores.

Métricas de Calidad de Datos

Ruta: /api/v1/metrics/data_quality
Método: GET
Descripción: Obtiene métricas sobre la calidad de los datos.
Respuesta: Objeto DataQualityMetrics con información sobre completitud, consistencia, precisión y puntualidad de los datos.

Resumen
La API inBestia es una plataforma de análisis financiero que proporciona varios endpoints para:

Analizar activos financieros individuales
Obtener datos históricos de precios
Calcular indicadores técnicos comunes
Comparar múltiples activos financieros
Monitorear el rendimiento del sistema y la calidad de los datos

El sistema utiliza múltiples proveedores de datos (AlphaVantage, Finnhub, YahooFinance) y realiza reconciliación de datos entre ellos para mejorar la precisión. La API también incluye autenticación mediante una clave API.
Todos los endpoints principales requieren un formato de solicitud JSON específico y devuelven respuestas bien estructuradas con información detallada. La API está diseñada para ser utilizada en aplicaciones de análisis financiero y trading algorítmico.
# Indicadores Técnicos para inBestia Dashboard

Este documento detalla los indicadores técnicos disponibles a través del sistema inBestia y cómo pueden ser visualizados en el dashboard.

## Indicadores Disponibles

Según la API de inBestia, los siguientes indicadores técnicos están disponibles:

### Indicadores de Tendencia
- **SMA (Simple Moving Average)**: Media móvil simple
- **EMA (Exponential Moving Average)**: Media móvil exponencial
- **MACD (Moving Average Convergence Divergence)**: Convergencia/Divergencia de Medias Móviles con líneas de señal e histograma
- **Bollinger Bands**: Bandas de Bollinger (superior, media, inferior)

### Indicadores de Momentum
- **RSI (Relative Strength Index)**: Índice de fuerza relativa
- **Stochastic Oscillator**: Oscilador estocástico con líneas %K y %D
- **CCI (Commodity Channel Index)**: Índice de canal de materias primas

### Indicadores de Volatilidad
- **ATR (Average True Range)**: Rango medio verdadero

### Indicadores de Volumen
- **OBV (On-Balance Volume)**: Volumen en balance
- **Accumulation/Distribution Line**: Línea de acumulación/distribución

### Indicadores de Tendencia y Fuerza
- **ADX (Average Directional Index)**: Índice direccional medio con líneas +DI y -DI

## Componentes de Visualización Recomendados

Para visualizar estos indicadores en el dashboard, recomendamos los siguientes componentes:

### 1. Panel de Análisis Técnico Completo

Este panel principal integraría:
- Gráfico de precios con velas japonesas (candlestick)
- Indicadores superpuestos (media móvil, bandas de Bollinger)
- Subgráficos para indicadores adicionales (MACD, RSI, volumen)

```jsx
<TechnicalAnalysisPanel
  data={historicalData}
  symbol="AAPL"
  timeframe="daily"
  mainIndicators={["ema", "bollinger"]}
  subIndicators={["macd", "rsi", "volume"]}
  height={600}
/>
```

### 2. Tarjetas de Resumen de Indicadores

Tarjetas individuales que muestran el valor actual de indicadores importantes y su interpretación:

```jsx
<IndicatorSummaryCards 
  indicators={indicators} 
  symbol="AAPL" 
/>
```

### 3. Tabla Comparativa de Indicadores

Una tabla que permite comparar indicadores técnicos entre varios símbolos:

```jsx
<IndicatorComparisonTable 
  symbols={["AAPL", "MSFT", "GOOG"]} 
  indicators={["rsi", "macd", "bollinger"]} 
/>
```

### 4. Panel de Señales Técnicas

Panel que muestra las señales de trading basadas en los indicadores técnicos:

```jsx
<TechnicalSignalsPanel 
  symbol="AAPL" 
  signals={technicalSignals} 
/>
```

### 5. Gráfico de Radar para Puntuaciones Técnicas

Visualización de radar mostrando puntuaciones de diferentes aspectos técnicos:

```jsx
<TechnicalScoreRadar 
  scores={technicalScores} 
  symbol="AAPL" 
/>
```

### 6. Panel de Divergencias

Panel especializado para detectar y mostrar divergencias entre precio e indicadores:

```jsx
<DivergenceDetectionPanel 
  data={historicalData} 
  indicators={["rsi", "macd"]} 
  symbol="AAPL" 
/>
```

## Implementación de Datos

Para obtener los datos de indicadores técnicos, el dashboard debe utilizar el endpoint `/api/v1/indicators`:

```javascript
// Ejemplo de solicitud
const getIndicators = async (symbol, timeframe) => {
  const response = await fetch('/api/v1/indicators', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      symbol: symbol,
      timeframe: timeframe,
      indicators: [
        "macd", "rsi", "bollinger", "adx", 
        "stochastic", "atr", "obv", "cci", 
        "acc_dist", "ema", "sma"
      ]
    })
  });
  
  return await response.json();
};
```

## Interpretación de Indicadores

El dashboard debe proporcionar interpretaciones claras de cada indicador:

1. **MACD**: 
   - MACD por encima de la línea de señal: señal alcista
   - MACD por debajo de la línea de señal: señal bajista
   - Histograma creciente: momentum alcista
   - Histograma decreciente: momentum bajista

2. **RSI**:
   - RSI > 70: sobrecompra potencial
   - RSI < 30: sobreventa potencial
   - Cruces de estos niveles: señales de cambio de tendencia

3. **Bollinger Bands**:
   - Precio cerca de la banda superior: posible sobrecompra
   - Precio cerca de la banda inferior: posible sobreventa
   - Estrechamiento de bandas: posible preparación para movimiento fuerte

4. **Stochastic**:
   - K y D > 80: sobrecompra
   - K y D < 20: sobreventa
   - K cruza por encima de D: señal alcista
   - K cruza por debajo de D: señal bajista

## Personalización

El dashboard debería permitir a los usuarios:
- Seleccionar qué indicadores ver
- Ajustar parámetros de indicadores (periodos, multiplicadores)
- Guardar configuraciones preferidas
- Establecer alertas basadas en indicadores

## Integración con Análisis Fundamental

Para una perspectiva completa, los indicadores técnicos deberían poderse visualizar junto con datos fundamentales cuando estén disponibles (mediante la opción `include_fundamental: true`).

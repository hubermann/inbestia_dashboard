# Guía para Agregar Más Indicadores Técnicos

## 🎯 Objetivo
Esta guía muestra cómo agregar nuevos indicadores técnicos siguiendo el patrón establecido con el RSI.

## 📋 Pasos para Agregar un Nuevo Indicador

### 1. Función de Interpretación
Primero, agregar la función de interpretación en `asset_analysis.js`:

```javascript
// Ejemplo: MACD
const getMACDInterpretation = (macdData) => {
  const { macd_line, signal_line, histogram } = macdData;
  const currentMACD = macd_line[macd_line.length - 1];
  const currentSignal = signal_line[signal_line.length - 1];
  const currentHist = histogram[histogram.length - 1];
  
  if (currentMACD > currentSignal && currentHist > 0) {
    return {
      status: 'bullish',
      message: 'Señal alcista - MACD por encima de la línea de señal',
      color: '#52c41a',
      icon: '📈'
    };
  } else if (currentMACD < currentSignal && currentHist < 0) {
    return {
      status: 'bearish', 
      message: 'Señal bajista - MACD por debajo de la línea de señal',
      color: '#ff4d4f',
      icon: '📉'
    };
  } else {
    return {
      status: 'neutral',
      message: 'Sin señal clara - Esperar confirmación',
      color: '#faad14',
      icon: '⚖️'
    };
  }
};
```

### 2. Función de Renderizado
Agregar la función de renderizado para el nuevo indicador:

```javascript
// Ejemplo: Bandas de Bollinger
const renderBollingerCard = () => {
  if (!indicatorsData || !indicatorsData.bollinger) return null;
  
  const { upper, middle, lower } = indicatorsData.bollinger;
  const currentUpper = upper[upper.length - 1];
  const currentMiddle = middle[middle.length - 1]; 
  const currentLower = lower[lower.length - 1];
  
  // Obtener precio actual (del análisis principal)
  const currentPrice = analysisData?.data?.close || currentMiddle;
  
  let interpretation;
  if (currentPrice >= currentUpper * 0.98) {
    interpretation = {
      status: 'near_upper',
      message: 'Precio cerca de banda superior - Posible resistencia',
      color: '#ff4d4f'
    };
  } else if (currentPrice <= currentLower * 1.02) {
    interpretation = {
      status: 'near_lower', 
      message: 'Precio cerca de banda inferior - Posible soporte',
      color: '#52c41a'
    };
  } else {
    interpretation = {
      status: 'middle',
      message: 'Precio en rango normal entre bandas',
      color: '#1677ff'
    };
  }
  
  return (
    <Card 
      title="📊 Bandas de Bollinger"
      size="small"
      style={{ marginBottom: 16 }}
    >
      <Row gutter={16}>
        <Col span={8}>
          <Statistic
            title="Banda Superior"
            value={currentUpper.toFixed(2)}
            valueStyle={{ fontSize: '16px' }}
          />
        </Col>
        <Col span={8}>
          <Statistic
            title="Media (SMA 20)"
            value={currentMiddle.toFixed(2)}
            valueStyle={{ fontSize: '16px' }}
          />
        </Col>
        <Col span={8}>
          <Statistic
            title="Banda Inferior" 
            value={currentLower.toFixed(2)}
            valueStyle={{ fontSize: '16px' }}
          />
        </Col>
      </Row>
      
      <div style={{ marginTop: 16 }}>
        <Text strong>Interpretación:</Text>
        <div style={{ color: interpretation.color, marginTop: 4 }}>
          {interpretation.message}
        </div>
      </div>
    </Card>
  );
};
```

### 3. Agregar al Renderizado Principal
Modificar la sección de indicadores técnicos:

```javascript
{/* Indicadores Técnicos */}
{indicatorsData && (
  <div style={{ marginTop: 24 }}>
    <Title level={4} style={{ marginBottom: 16 }}>Indicadores Técnicos</Title>
    {renderRSICard()}
    {renderMACDCard()}      {/* ← NUEVO */}
    {renderBollingerCard()} {/* ← NUEVO */}
    {renderStochasticCard()} {/* ← NUEVO */}
  </div>
)}
```

### 4. Actualizar Lista de Indicadores
Modificar la función `fetchIndicators` para incluir el nuevo indicador:

```javascript
const fetchIndicators = async (symbol) => {
  try {
    const response = await fetch('/api/v1/indicators', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-CSRF-Token': document.querySelector('[name="csrf-token"]').content
      },
      body: JSON.stringify({
        symbol: symbol,
        timeframe: timeframe,
        indicators: [
          'rsi', 
          'macd',        // ← NUEVO
          'bollinger',   // ← NUEVO
          'stochastic',  // ← NUEVO
          'ema', 
          'sma', 
          'adx'
        ]
      })
    });
    // ... resto del código
  } catch (error) {
    console.error('Error fetching indicators:', error);
  }
};
```

## 🔧 Plantillas de Indicadores Comunes

### Estocástico (%K y %D)
```javascript
const renderStochasticCard = () => {
  if (!indicatorsData || !indicatorsData.stochastic) return null;
  
  const { k, d } = indicatorsData.stochastic;
  const currentK = k[k.length - 1];
  const currentD = d[d.length - 1];
  
  let interpretation;
  if (currentK > 80 && currentD > 80) {
    interpretation = {
      status: 'overbought',
      message: 'Sobrecompra - Posible corrección',
      color: '#ff4d4f'
    };
  } else if (currentK < 20 && currentD < 20) {
    interpretation = {
      status: 'oversold',
      message: 'Sobreventa - Posible rebote', 
      color: '#52c41a'
    };
  } else {
    interpretation = {
      status: 'neutral',
      message: 'En rango normal',
      color: '#1677ff'
    };
  }
  
  return (
    <Card title="📈 Estocástico" size="small" style={{ marginBottom: 16 }}>
      <Row gutter={16}>
        <Col span={12}>
          <Statistic
            title="%K"
            value={currentK.toFixed(2)}
            suffix="%"
            valueStyle={{ color: interpretation.color }}
          />
        </Col>
        <Col span={12}>
          <Statistic
            title="%D"
            value={currentD.toFixed(2)}
            suffix="%"
            valueStyle={{ color: interpretation.color }}
          />
        </Col>
      </Row>
      
      <div style={{ marginTop: 12 }}>
        <Text strong>Interpretación:</Text>
        <div style={{ color: interpretation.color, marginTop: 4 }}>
          {interpretation.message}
        </div>
      </div>
      
      {/* Indicador visual */}
      <div style={{ marginTop: 12 }}>
        <div style={{ fontSize: '12px', color: '#666', marginBottom: 4 }}>
          Niveles: Sobreventa (&lt;20) | Normal (20-80) | Sobrecompra (&gt;80)
        </div>
        <Progress 
          percent={currentK} 
          strokeColor={interpretation.color}
          trailColor="#f0f0f0"
          showInfo={false}
        />
      </div>
    </Card>
  );
};
```

### ADX (Average Directional Index)
```javascript
const renderADXCard = () => {
  if (!indicatorsData || !indicatorsData.adx) return null;
  
  const { adx, plus_di, minus_di } = indicatorsData.adx;
  const currentADX = adx[adx.length - 1];
  const currentPlusDI = plus_di[plus_di.length - 1];
  const currentMinusDI = minus_di[minus_di.length - 1];
  
  let trendStrength;
  if (currentADX > 50) {
    trendStrength = { level: 'Muy fuerte', color: '#52c41a' };
  } else if (currentADX > 25) {
    trendStrength = { level: 'Fuerte', color: '#1677ff' };
  } else {
    trendStrength = { level: 'Débil', color: '#faad14' };
  }
  
  const trendDirection = currentPlusDI > currentMinusDI ? 'Alcista' : 'Bajista';
  
  return (
    <Card title="🎯 ADX - Fuerza de Tendencia" size="small" style={{ marginBottom: 16 }}>
      <Row gutter={16}>
        <Col span={8}>
          <Statistic
            title="ADX"
            value={currentADX.toFixed(2)}
            valueStyle={{ color: trendStrength.color }}
          />
          <div style={{ fontSize: '12px', color: trendStrength.color }}>
            {trendStrength.level}
          </div>
        </Col>
        <Col span={8}>
          <Statistic
            title="+DI"
            value={currentPlusDI.toFixed(2)}
            valueStyle={{ color: currentPlusDI > currentMinusDI ? '#52c41a' : '#999' }}
          />
        </Col>
        <Col span={8}>
          <Statistic
            title="-DI"
            value={currentMinusDI.toFixed(2)}
            valueStyle={{ color: currentMinusDI > currentPlusDI ? '#ff4d4f' : '#999' }}
          />
        </Col>
      </Row>
      
      <div style={{ marginTop: 12 }}>
        <Text strong>Tendencia:</Text>
        <div style={{ marginTop: 4 }}>
          <Tag color={currentPlusDI > currentMinusDI ? 'green' : 'red'}>
            {trendDirection}
          </Tag>
          <span style={{ marginLeft: 8, color: trendStrength.color }}>
            Fuerza: {trendStrength.level}
          </span>
        </div>
      </div>
    </Card>
  );
};
```

## 🎨 Consejos de Diseño

### Colores Consistentes
```javascript
const INDICATOR_COLORS = {
  bullish: '#52c41a',    // Verde
  bearish: '#ff4d4f',    // Rojo  
  neutral: '#1677ff',    // Azul
  warning: '#faad14',    // Amarillo
  strong: '#722ed1',     // Púrpura
  weak: '#999999'        // Gris
};
```

### Iconos Sugeridos
```javascript
const INDICATOR_ICONS = {
  rsi: '📊',
  macd: '📈', 
  bollinger: '📏',
  stochastic: '⚡',
  adx: '🎯',
  atr: '📐',
  ema: '〰️',
  sma: '─',
  volume: '📊'
};
```

### Tamaños de Tarjeta
```javascript
// Para indicadores simples (un valor)
<Card size="small" style={{ marginBottom: 16 }}>

// Para indicadores complejos (múltiples valores)  
<Card size="default" style={{ marginBottom: 16 }}>

// Para indicadores con gráficos
<Card size="default" style={{ marginBottom: 24 }}>
```

## ⚡ Optimizaciones

### Lazy Loading de Indicadores
```javascript
const [loadedIndicators, setLoadedIndicators] = useState([]);

const loadIndicator = (indicatorName) => {
  if (!loadedIndicators.includes(indicatorName)) {
    setLoadedIndicators([...loadedIndicators, indicatorName]);
  }
};

// Solo renderizar indicadores cargados
{loadedIndicators.includes('macd') && renderMACDCard()}
```

### Memoización de Cálculos
```javascript
const rsiInterpretation = useMemo(() => {
  if (!indicatorsData?.rsi) return null;
  const rsiValue = indicatorsData.rsi[indicatorsData.rsi.length - 1];
  return getRSIInterpretation(rsiValue);
}, [indicatorsData?.rsi]);
```

## 🧪 Testing

### Datos de Prueba
```javascript
// Para probar indicadores individualmente
const testIndicatorsData = {
  rsi: [0, 65.34],
  macd: {
    macd_line: [0, 0.366],
    signal_line: [0, 0.292],
    histogram: [0, 0.074]
  },
  bollinger: {
    upper: [150.5, 151.2],
    middle: [145.0, 145.8], 
    lower: [139.5, 140.4]
  }
};
```

¡Con esta guía puedes agregar fácilmente cualquier indicador técnico siguiendo el patrón establecido!

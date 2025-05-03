import React, { useState, useEffect } from 'react';
import { 
  Card, 
  Row, 
  Col, 
  Form, 
  Input, 
  Select, 
  Button, 
  Typography, 
  Checkbox, 
  Spin,
  Empty,
  Alert,
  Tabs,
  Divider,
  Tag,
  Space,
  Statistic,
  Table,
  Tooltip
} from 'antd';
import {
  SearchOutlined,
  FundOutlined,
  LineChartOutlined,
  StockOutlined,
  InfoCircleOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
  QuestionCircleOutlined,
  ReloadOutlined
} from '@ant-design/icons';

const { Title, Text, Paragraph } = Typography;
const { Option } = Select;
const { TabPane } = Tabs;
const { Group: CheckboxGroup } = Checkbox;

// Componente principal de Indicadores Técnicos
const TechnicalIndicators = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(true);
  const [indicatorsData, setIndicatorsData] = useState(null);
  const [historicalData, setHistoricalData] = useState(null);
  const [error, setError] = useState(null);
  const [activeTabKey, setActiveTabKey] = useState('search');
  const [selectedAsset, setSelectedAsset] = useState(null);
  const [selectedTimeframe, setSelectedTimeframe] = useState('1d');

  // Lista de indicadores disponibles
  const availableIndicators = [
    { label: 'MACD', value: 'macd', group: 'Tendencia' },
    { label: 'RSI', value: 'rsi', group: 'Momentum' },
    { label: 'Bandas de Bollinger', value: 'bollinger', group: 'Volatilidad' },
    { label: 'ADX', value: 'adx', group: 'Tendencia' },
    { label: 'Estocástico', value: 'stochastic', group: 'Momentum' },
    { label: 'ATR', value: 'atr', group: 'Volatilidad' },
    { label: 'OBV', value: 'obv', group: 'Volumen' },
    { label: 'CCI', value: 'cci', group: 'Momentum' },
    { label: 'Acumulación/Distribución', value: 'acc_dist', group: 'Volumen' },
    { label: 'EMA', value: 'ema', group: 'Tendencia' },
    { label: 'SMA', value: 'sma', group: 'Tendencia' },
  ];

  // Símbolos populares para autocompletar
  const popularSymbols = [
    { label: 'Apple Inc.', value: 'AAPL' },
    { label: 'Microsoft Corp.', value: 'MSFT' },
    { label: 'Alphabet Inc.', value: 'GOOG' },
    { label: 'Amazon.com Inc.', value: 'AMZN' },
    { label: 'Tesla Inc.', value: 'TSLA' },
    { label: 'Meta Platforms Inc.', value: 'META' },
    { label: 'NVIDIA Corp.', value: 'NVDA' },
    { label: 'Bitcoin', value: 'BTC' },
    { label: 'Ethereum', value: 'ETH' },
  ];

  // Efecto para cargar ejemplos
  useEffect(() => {
    const defaultValues = {
      symbol: 'AAPL',
      timeframe: 'daily',
      indicators: ['macd', 'rsi', 'bollinger', 'ema', 'sma']
    };
    form.setFieldsValue(defaultValues);
    handleCalculate(defaultValues);
  }, []);

  useEffect(() => {
    if (selectedAsset) {
      fetchIndicators();
    }
  }, [selectedAsset, selectedTimeframe]);

  // Función para manejar el cálculo de indicadores
  const handleCalculate = async (values) => {
    setLoading(true);
    setError(null);
    
    try {
      setActiveTabKey('results');
      await fetchHistoricalData(values.symbol, values.timeframe);
      const response = await fetch('/api/v1/indicators', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': 'Bearer YOUR_API_KEY'
        },
        body: JSON.stringify({
          symbol: values.symbol,
          timeframe: values.timeframe,
          indicators: values.indicators
        })
      });
      if (!response.ok) {
        throw new Error(`Error en la solicitud: ${response.status}`);
      }
      const data = await response.json();
      setIndicatorsData(data);
    } catch (err) {
      console.error('Error calculating indicators:', err);
      setError('Ocurrió un error al calcular los indicadores. Se mostrarán datos simulados.');
      simulateIndicatorsData(values);
    } finally {
      setLoading(false);
    }
  };

  // Función para obtener datos históricos
  const fetchHistoricalData = async (symbol, timeframe) => {
    try {
      const response = await fetch('/api/v1/historical', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': 'Bearer YOUR_API_KEY'
        },
        body: JSON.stringify({
          symbol: symbol,
          timeframe: timeframe,
          limit: 30
        })
      });
      if (!response.ok) {
        throw new Error(`Error al obtener datos históricos: ${response.status}`);
      }
      const data = await response.json();
      setHistoricalData(data);
    } catch (err) {
      console.error('Error fetching historical data:', err);
      setError('Ocurrió un error al obtener datos históricos. Se mostrarán datos simulados.');
      simulateHistoricalData(symbol, timeframe);
    }
  };

  // Simulación de datos históricos para desarrollo
  const simulateHistoricalData = (symbol, timeframe) => {
    const basePrice = 100 + Math.random() * 200;
    let currentPrice = basePrice;
    
    const data = {
      symbol,
      timeframe,
      data: Array.from({ length: 30 }, (_, i) => {
        // Simular movimiento de precio
        currentPrice = currentPrice * (1 + (Math.random() * 0.04 - 0.02));
        const open = currentPrice * (1 + (Math.random() * 0.02 - 0.01));
        const high = Math.max(open, currentPrice) * (1 + Math.random() * 0.01);
        const low = Math.min(open, currentPrice) * (1 - Math.random() * 0.01);
        const volume = Math.floor(100000 + Math.random() * 900000);
        
        return {
          timestamp: Date.now() - (30 - i) * 86400000,
          open,
          high,
          low,
          close: currentPrice,
          volume
        };
      })
    };
    
    setHistoricalData(data);
  };

  // Simulación de datos de indicadores para desarrollo
  const simulateIndicatorsData = (values) => {
    const mockData = {
      symbol: values.symbol,
      timeframe: values.timeframe,
      indicators: {}
    };
    
    // Generar datos para cada indicador seleccionado
    values.indicators.forEach(indicator => {
      switch (indicator) {
        case 'macd':
          mockData.indicators.macd = {
            macd_line: generateRandomArray(30, -2, 2),
            signal_line: generateRandomArray(30, -2, 2),
            histogram: generateRandomArray(30, -1, 1)
          };
          break;
        case 'rsi':
          mockData.indicators.rsi = generateRandomArray(30, 30, 70);
          break;
        case 'bollinger':
          const middleLine = generateRandomArray(30, 100, 150);
          const upperLine = middleLine.map(val => val * 1.02);
          const lowerLine = middleLine.map(val => val * 0.98);
          mockData.indicators.bollinger = {
            upper: upperLine,
            middle: middleLine,
            lower: lowerLine
          };
          break;
        case 'adx':
          mockData.indicators.adx = {
            adx: generateRandomArray(30, 10, 40),
            plus_di: generateRandomArray(30, 15, 35),
            minus_di: generateRandomArray(30, 15, 35)
          };
          break;
        case 'stochastic':
          mockData.indicators.stochastic = {
            k: generateRandomArray(30, 20, 80),
            d: generateRandomArray(30, 20, 80)
          };
          break;
        case 'atr':
          mockData.indicators.atr = generateRandomArray(30, 1, 5);
          break;
        case 'obv':
          mockData.indicators.obv = generateRandomArray(30, 100000, 500000).map(Math.floor);
          break;
        case 'cci':
          mockData.indicators.cci = generateRandomArray(30, -100, 100);
          break;
        case 'acc_dist':
          mockData.indicators.acc_dist = generateRandomArray(30, -500000, 500000).map(Math.floor);
          break;
        case 'ema':
          mockData.indicators.ema = generateRandomArray(30, 100, 150);
          break;
        case 'sma':
          mockData.indicators.sma = generateRandomArray(30, 100, 150);
          break;
        default:
          break;
      }
    });
    
    setIndicatorsData(mockData);
  };

  // Función auxiliar para generar arrays aleatorios
  const generateRandomArray = (length, min, max) => {
    return Array.from({ length }, () => min + Math.random() * (max - min));
  };

  // Obtener interpretación del indicador
  const getIndicatorInterpretation = (indicator, data) => {
    switch (indicator) {
      case 'macd':
        const lastMacd = data.macd_line[data.macd_line.length - 1];
        const lastSignal = data.signal_line[data.signal_line.length - 1];
        const lastHistogram = data.histogram[data.histogram.length - 1];
        
        let macdSignal = 'neutral';
        let macdColor = 'blue';
        
        if (lastMacd > lastSignal && lastHistogram > 0) {
          macdSignal = 'alcista';
          macdColor = 'green';
        } else if (lastMacd < lastSignal && lastHistogram < 0) {
          macdSignal = 'bajista';
          macdColor = 'red';
        }
        
        return {
          text: `El MACD está mostrando una señal ${macdSignal}. ${lastMacd > lastSignal ? 'La línea MACD está por encima de la línea de señal' : 'La línea MACD está por debajo de la línea de señal'}.`,
          signal: macdSignal,
          color: macdColor,
          explanation: 'El MACD (Moving Average Convergence Divergence) es un indicador de tendencia que muestra la relación entre dos medias móviles. Una señal alcista ocurre cuando la línea MACD cruza por encima de la línea de señal, mientras que una señal bajista ocurre cuando cruza por debajo.'
        };
        
      case 'rsi':
        const lastRsi = data[data.length - 1];
        let rsiSignal = 'neutral';
        let rsiColor = 'blue';
        
        if (lastRsi > 70) {
          rsiSignal = 'sobrecompra';
          rsiColor = 'red';
        } else if (lastRsi < 30) {
          rsiSignal = 'sobreventa';
          rsiColor = 'green';
        }
        
        return {
          text: `El RSI está en ${lastRsi.toFixed(2)}, indicando condiciones de ${rsiSignal}.`,
          signal: rsiSignal,
          color: rsiColor,
          explanation: 'El RSI (Relative Strength Index) mide la velocidad y el cambio de los movimientos de precio. Valores por encima de 70 indican sobrecompra (posible reversión a la baja), mientras que valores por debajo de 30 indican sobreventa (posible reversión al alza).'
        };
        
      case 'bollinger':
        // Asumiendo que tenemos precio en los datos históricos
        let price = 0;
        if (historicalData && historicalData.data && historicalData.data.length > 0) {
          price = historicalData.data[historicalData.data.length - 1].close;
        } else {
          price = data.middle[data.middle.length - 1] * (0.98 + Math.random() * 0.04);
        }
        
        const lastUpper = data.upper[data.upper.length - 1];
        const lastLower = data.lower[data.lower.length - 1];
        const lastMiddle = data.middle[data.middle.length - 1];
        
        let bbSignal = 'neutral';
        let bbColor = 'blue';
        
        if (price > lastUpper) {
          bbSignal = 'sobrecompra';
          bbColor = 'red';
        } else if (price < lastLower) {
          bbSignal = 'sobreventa';
          bbColor = 'green';
        }
        
        return {
          text: `El precio (${price.toFixed(2)}) está ${bbSignal === 'neutral' ? 'dentro' : (bbSignal === 'sobrecompra' ? 'por encima' : 'por debajo')} de las bandas de Bollinger, indicando posible ${bbSignal}.`,
          signal: bbSignal,
          color: bbColor,
          explanation: 'Las Bandas de Bollinger muestran la volatilidad del precio. Cuando el precio toca o supera la banda superior, podría indicar sobrecompra. Cuando toca o cae por debajo de la banda inferior, podría indicar sobreventa.'
        };
        
      case 'adx':
        const lastAdx = data.adx[data.adx.length - 1];
        const lastPlusDI = data.plus_di[data.plus_di.length - 1];
        const lastMinusDI = data.minus_di[data.minus_di.length - 1];
        
        let adxSignal = 'sin tendencia definida';
        let adxColor = 'gray';
        
        if (lastAdx > 25) {
          if (lastPlusDI > lastMinusDI) {
            adxSignal = 'tendencia alcista fuerte';
            adxColor = 'green';
          } else if (lastMinusDI > lastPlusDI) {
            adxSignal = 'tendencia bajista fuerte';
            adxColor = 'red';
          }
        }
        
        return {
          text: `El ADX es ${lastAdx.toFixed(2)}, indicando ${adxSignal}. ${lastPlusDI > lastMinusDI ? '+DI está por encima de -DI' : '-DI está por encima de +DI'}.`,
          signal: adxSignal,
          color: adxColor,
          explanation: 'El ADX (Average Directional Index) mide la fuerza de una tendencia. Un ADX por encima de 25 indica una tendencia fuerte. La comparación entre +DI y -DI indica la dirección de la tendencia.'
        };
        
      case 'stochastic':
        const lastK = data.k[data.k.length - 1];
        const lastD = data.d[data.d.length - 1];
        
        let stochSignal = 'neutral';
        let stochColor = 'blue';
        
        if (lastK > 80 && lastD > 80) {
          stochSignal = 'sobrecompra';
          stochColor = 'red';
        } else if (lastK < 20 && lastD < 20) {
          stochSignal = 'sobreventa';
          stochColor = 'green';
        }
        
        return {
          text: `El Estocástico tiene %K en ${lastK.toFixed(2)} y %D en ${lastD.toFixed(2)}, indicando condiciones de ${stochSignal}.`,
          signal: stochSignal,
          color: stochColor,
          explanation: 'El Oscilador Estocástico compara el precio de cierre actual con el rango de precios durante un período determinado. Valores por encima de 80 indican sobrecompra, mientras que valores por debajo de 20 indican sobreventa.'
        };
        
      default:
        return {
          text: 'Análisis no disponible para este indicador.',
          signal: 'neutral',
          color: 'blue',
          explanation: 'Este indicador requiere un análisis más detallado o contextual para su interpretación.'
        };
    }
  };

  // Obtener el nombre completo del indicador
  const getIndicatorName = (indicator) => {
    const found = availableIndicators.find(ind => ind.value === indicator);
    return found ? found.label : indicator.toUpperCase();
  };

  // Obtener el grupo del indicador
  const getIndicatorGroup = (indicator) => {
    const found = availableIndicators.find(ind => ind.value === indicator);
    return found ? found.group : 'Otro';
  };

  // Renderizar el contenido de cada pestaña de indicador
  const renderIndicatorTab = (indicator, data) => {
    // Si hay una interpretación disponible para este indicador
    const hasInterpretation = ['macd', 'rsi', 'bollinger', 'adx', 'stochastic'].includes(indicator);
    const interpretation = hasInterpretation ? getIndicatorInterpretation(indicator, data) : null;
    
    return (
      <div>
        {/* Tarjeta de interpretación */}
        {hasInterpretation && (
          <Card 
            className="indicator-interpretation-card"
            size="small" 
            style={{ marginBottom: '16px' }}
            title={
              <Space>
                <span>Interpretación</span>
                <Tooltip title={interpretation.explanation}>
                  <QuestionCircleOutlined style={{ cursor: 'pointer' }} />
                </Tooltip>
              </Space>
            }
          >
            <Row gutter={[16, 16]}>
              <Col xs={24} md={8}>
                <Tag 
                  color={interpretation.color} 
                  style={{ padding: '4px 8px', fontSize: '14px' }}
                >
                  {interpretation.signal.toUpperCase()}
                </Tag>
              </Col>
              <Col xs={24} md={16}>
                <Paragraph>{interpretation.text}</Paragraph>
              </Col>
            </Row>
          </Card>
        )}
        
        {/* Panel de valores actuales */}
        <Card 
          title="Valores actuales" 
          size="small" 
          style={{ marginBottom: '16px' }}
        >
          <Row gutter={[16, 16]}>
            {indicator === 'macd' && (
              <>
                <Col xs={24} sm={8}>
                  <Statistic 
                    title="MACD Line" 
                    value={data.macd_line[data.macd_line.length - 1].toFixed(3)} 
                    precision={3}
                    valueStyle={{ color: data.macd_line[data.macd_line.length - 1] > 0 ? '#3f8600' : '#cf1322' }}
                    prefix={data.macd_line[data.macd_line.length - 1] > 0 ? <ArrowUpOutlined /> : <ArrowDownOutlined />}
                  />
                </Col>
                <Col xs={24} sm={8}>
                  <Statistic 
                    title="Signal Line" 
                    value={data.signal_line[data.signal_line.length - 1].toFixed(3)} 
                    precision={3}
                    valueStyle={{ color: data.signal_line[data.signal_line.length - 1] > 0 ? '#3f8600' : '#cf1322' }}
                    prefix={data.signal_line[data.signal_line.length - 1] > 0 ? <ArrowUpOutlined /> : <ArrowDownOutlined />}
                  />
                </Col>
                <Col xs={24} sm={8}>
                  <Statistic 
                    title="Histogram" 
                    value={data.histogram[data.histogram.length - 1].toFixed(3)} 
                    precision={3}
                    valueStyle={{ color: data.histogram[data.histogram.length - 1] > 0 ? '#3f8600' : '#cf1322' }}
                    prefix={data.histogram[data.histogram.length - 1] > 0 ? <ArrowUpOutlined /> : <ArrowDownOutlined />}
                  />
                </Col>
              </>
            )}
            
            {indicator === 'rsi' && (
              <Col xs={24} sm={8}>
                <Statistic 
                  title="RSI (14)" 
                  value={data[data.length - 1].toFixed(2)} 
                  precision={2}
                  valueStyle={{ 
                    color: data[data.length - 1] > 70 ? '#cf1322' : (data[data.length - 1] < 30 ? '#3f8600' : '#1890ff') 
                  }}
                  suffix="%" 
                />
              </Col>
            )}
            
            {indicator === 'bollinger' && (
              <>
                <Col xs={24} sm={8}>
                  <Statistic 
                    title="Banda Superior" 
                    value={data.upper[data.upper.length - 1].toFixed(2)} 
                    precision={2}
                  />
                </Col>
                <Col xs={24} sm={8}>
                  <Statistic 
                    title="Banda Media (SMA)" 
                    value={data.middle[data.middle.length - 1].toFixed(2)} 
                    precision={2}
                  />
                </Col>
                <Col xs={24} sm={8}>
                  <Statistic 
                    title="Banda Inferior" 
                    value={data.lower[data.lower.length - 1].toFixed(2)} 
                    precision={2}
                  />
                </Col>
              </>
            )}
            
            {indicator === 'adx' && (
              <>
                <Col xs={24} sm={8}>
                  <Statistic 
                    title="ADX" 
                    value={data.adx[data.adx.length - 1].toFixed(2)} 
                    precision={2}
                    valueStyle={{ 
                      color: data.adx[data.adx.length - 1] > 25 ? '#1890ff' : '#bfbfbf' 
                    }}
                  />
                </Col>
                <Col xs={24} sm={8}>
                  <Statistic 
                    title="+DI" 
                    value={data.plus_di[data.plus_di.length - 1].toFixed(2)} 
                    precision={2}
                    valueStyle={{ color: '#3f8600' }}
                  />
                </Col>
                <Col xs={24} sm={8}>
                  <Statistic 
                    title="-DI" 
                    value={data.minus_di[data.minus_di.length - 1].toFixed(2)} 
                    precision={2}
                    valueStyle={{ color: '#cf1322' }}
                  />
                </Col>
              </>
            )}
            
            {indicator === 'stochastic' && (
              <>
                <Col xs={24} sm={8}>
                  <Statistic 
                    title="%K" 
                    value={data.k[data.k.length - 1].toFixed(2)} 
                    precision={2}
                    valueStyle={{ 
                      color: data.k[data.k.length - 1] > 80 ? '#cf1322' : (data.k[data.k.length - 1] < 20 ? '#3f8600' : '#1890ff') 
                    }}
                  />
                </Col>
                <Col xs={24} sm={8}>
                  <Statistic 
                    title="%D" 
                    value={data.d[data.d.length - 1].toFixed(2)} 
                    precision={2}
                    valueStyle={{ 
                      color: data.d[data.d.length - 1] > 80 ? '#cf1322' : (data.d[data.d.length - 1] < 20 ? '#3f8600' : '#1890ff') 
                    }}
                  />
                </Col>
              </>
            )}
            
            {indicator === 'atr' && (
              <Col xs={24} sm={8}>
                <Statistic 
                  title="ATR (14)" 
                  value={data[data.length - 1].toFixed(3)} 
                  precision={3}
                />
              </Col>
            )}
            
            {indicator === 'ema' && (
              <Col xs={24} sm={8}>
                <Statistic 
                  title="EMA (14)" 
                  value={data[data.length - 1].toFixed(2)} 
                  precision={2}
                />
              </Col>
            )}
            
            {indicator === 'sma' && (
              <Col xs={24} sm={8}>
                <Statistic 
                  title="SMA (14)" 
                  value={data[data.length - 1].toFixed(2)} 
                  precision={2}
                />
              </Col>
            )}
          </Row>
        </Card>
        
        {/* Gráfico del indicador */}
        <Card title="Gráfico">
          <div style={{ textAlign: 'center', padding: '50px 0' }}>
            <LineChartOutlined style={{ fontSize: '48px', color: '#bfbfbf' }} />
            <p>Gráfico de {getIndicatorName(indicator)} (por implementar)</p>
          </div>
        </Card>
      </div>
    );
  };
  
  // Agrupar indicadores por categoría
  const groupIndicators = () => {
    const groups = {};
    
    availableIndicators.forEach(indicator => {
      if (!groups[indicator.group]) {
        groups[indicator.group] = [];
      }
      groups[indicator.group].push(indicator);
    });
    
    return groups;
  };
  
  // Indicadores agrupados
  const indicatorGroups = groupIndicators();

  const fetchIndicators = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/v1/technical_indicators?asset=${selectedAsset}&timeframe=${selectedTimeframe}`);
      const data = await response.json();
      
      if (data.success) {
        setIndicatorsData(data.data);
      } else {
        setError(data.error || 'Error al cargar indicadores técnicos');
      }
    } catch (error) {
      console.error('Error fetching indicators:', error);
      setError('Error de conexión');
    } finally {
      setLoading(false);
    }
  };

  if (loading && !selectedAsset) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <Spin size="large" />
        <p>Cargando...</p>
      </div>
    );
  }

  if (error) {
    return (
      <Alert
        message="Error"
        description={error}
        type="error"
        showIcon
      />
    );
  }

  return (
    <div className="technical-indicators-page">
      <Title level={2}>Indicadores Técnicos</Title>
      
      <Tabs activeKey={activeTabKey} onChange={setActiveTabKey}>
        <TabPane 
          tab={
            <span>
              <SearchOutlined /> Buscar Indicadores
            </span>
          } 
          key="search"
        >
          {/* Formulario de búsqueda */}
          <Card>
            <Paragraph>
              Los indicadores técnicos son herramientas matemáticas que analizan los precios pasados para 
              identificar patrones y predecir movimientos futuros. Selecciona un símbolo y los indicadores 
              que deseas analizar.
            </Paragraph>
            
            <Form
              form={form}
              layout="vertical"
              onFinish={handleCalculate}
              initialValues={{
                symbol: 'AAPL',
                timeframe: 'daily',
                indicators: ['macd', 'rsi', 'bollinger']
              }}
            >
              <Row gutter={16}>
                <Col xs={24} sm={24} md={8} lg={8} xl={8}>
                  <Form.Item
                    label="Símbolo"
                    name="symbol"
                    rules={[{ required: true, message: 'Por favor ingresa un símbolo' }]}
                  >
                    <Select
                      showSearch
                      placeholder="Selecciona un símbolo"
                      optionFilterProp="children"
                      size="large"
                      options={popularSymbols}
                      filterOption={(input, option) =>
                        (option?.value ?? '').toLowerCase().includes(input.toLowerCase()) ||
                        (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                      }
                      onChange={setSelectedAsset}
                      value={selectedAsset}
                    />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={24} md={8} lg={8} xl={8}>
                  <Form.Item
                    label="Timeframe"
                    name="timeframe"
                    rules={[{ required: true, message: 'Por favor selecciona un timeframe' }]}
                  >
                    <Select size="large" onChange={setSelectedTimeframe} value={selectedTimeframe}>
                      <Option value="1h">1 Hora</Option>
                      <Option value="4h">4 Horas</Option>
                      <Option value="1d">1 Día</Option>
                      <Option value="1w">1 Semana</Option>
                    </Select>
                  </Form.Item>
                </Col>
                <Col xs={24} sm={24} md={8} lg={8} xl={8}>
                  <Button 
                    type="primary" 
                    htmlType="submit" 
                    size="large"
                    icon={<SearchOutlined />}
                    loading={loading}
                    style={{ marginTop: '30px', width: '100%' }}
                  >
                    Calcular Indicadores
                  </Button>
                </Col>
              </Row>
              
              <Divider />
              
              <Form.Item
                label="Selecciona los indicadores por categoría"
                name="indicators"
                rules={[
                  { 
                    required: true, 
                    message: 'Por favor selecciona al menos un indicador' 
                  },
                  {
                    validator: (_, value) => {
                      if (value && value.length > 0) {
                        return Promise.resolve();
                      }
                      return Promise.reject(new Error('Selecciona al menos un indicador'));
                    }
                  }
                ]}
              >
                <Card className="indicators-selection">
                  {Object.entries(indicatorGroups).map(([group, indicators]) => (
                    <div key={group} style={{ marginBottom: '16px' }}>
                      <Title level={5}>{group}</Title>
                      <CheckboxGroup
                        options={indicators}
                        style={{ display: 'flex', flexWrap: 'wrap' }}
                      />
                      <Divider style={{ margin: '12px 0' }} />
                    </div>
                  ))}
                </Card>
              </Form.Item>
            </Form>
          </Card>
          
          {/* Tarjetas informativas */}
          <Row gutter={[16, 16]} style={{ marginTop: '24px' }}>
            <Col xs={24} md={8}>
              <Card title="Indicadores de Tendencia" extra={<FundOutlined />}>
                <Paragraph>
                  Los indicadores de tendencia ayudan a identificar la dirección del movimiento del precio 
                  y la fuerza de la tendencia actual.
                </Paragraph>
                <ul>
                  <li><Text strong>MACD:</Text> Identifica cambios en la fuerza y dirección de la tendencia</li>
                  <li><Text strong>EMA/SMA:</Text> Promedios móviles para suavizar movimientos de precio</li>
                  <li><Text strong>ADX:</Text> Mide la fuerza de una tendencia independiente de su dirección</li>
                </ul>
              </Card>
            </Col>
            
            <Col xs={24} md={8}>
              <Card title="Indicadores de Momentum" extra={<StockOutlined />}>
                <Paragraph>
                  Los indicadores de momentum miden la velocidad del movimiento del precio y ayudan a 
                  identificar posibles sobrecompras o sobreventas.
                </Paragraph>
                <ul>
                  <li><Text strong>RSI:</Text> Compara la magnitud de ganancias y pérdidas recientes</li>
                  <li><Text strong>Estocástico:</Text> Compara el precio de cierre con el rango de precios</li>
                  <li><Text strong>CCI:</Text> Identifica reversiones o nuevas tendencias</li>
                </ul>
              </Card>
            </Col>
            
            <Col xs={24} md={8}>
              <Card title="Indicadores de Volatilidad" extra={<InfoCircleOutlined />}>
                <Paragraph>
                  Los indicadores de volatilidad miden la dispersión de los precios y ayudan a evaluar 
                  el riesgo o a identificar posibles reversiones.
                </Paragraph>
                <ul>
                  <li><Text strong>Bandas de Bollinger:</Text> Canales adaptados a la volatilidad</li>
                  <li><Text strong>ATR:</Text> Mide la volatilidad promedio en un periodo determinado</li>
                </ul>
              </Card>
            </Col>
          </Row>
        </TabPane>
        
        <TabPane 
          tab={
            <span>
              <LineChartOutlined /> Resultados
            </span>
          } 
          key="results"
        >
          {/* Panel de resultados */}
          {error && (
            <Alert
              message="Error"
              description={error}
              type="error"
              showIcon
              style={{ marginBottom: '24px' }}
            />
          )}
          
          {loading && (
            <div style={{ textAlign: 'center', padding: '50px' }}>
              <Spin size="large" />
              <p>Calculando indicadores técnicos...</p>
            </div>
          )}
          
          {!loading && !error && !indicatorsData && (
            <Empty 
              description="Selecciona un símbolo e indicadores para comenzar" 
              image={Empty.PRESENTED_IMAGE_SIMPLE}
            />
          )}
          
          {!loading && indicatorsData && (
            <>
              {/* Resumen de datos */}
              <Card 
                style={{ marginBottom: '24px' }}
                title={
                  <Space>
                    <StockOutlined />
                    <span>Resumen de indicadores para {indicatorsData.symbol} ({indicatorsData.timeframe})</span>
                  </Space>
                }
              >
                {historicalData && historicalData.data && historicalData.data.length > 0 && (
                  <Row gutter={[16, 16]}>
                    <Col xs={24} md={8}>
                      <Statistic 
                        title="Último precio" 
                        value={historicalData.data[historicalData.data.length - 1].close.toFixed(2)} 
                        precision={2}
                        valueStyle={{ color: '#1890ff' }}
                      />
                    </Col>
                    <Col xs={24} md={8}>
                      <Statistic 
                        title="Cambio diario" 
                        value={(
                          ((historicalData.data[historicalData.data.length - 1].close - 
                            historicalData.data[historicalData.data.length - 2].close) / 
                            historicalData.data[historicalData.data.length - 2].close) * 100
                        ).toFixed(2)} 
                        precision={2}
                        valueStyle={{ 
                          color: historicalData.data[historicalData.data.length - 1].close > 
                                 historicalData.data[historicalData.data.length - 2].close ? 
                                 '#3f8600' : '#cf1322' 
                        }}
                        prefix={
                          historicalData.data[historicalData.data.length - 1].close > 
                          historicalData.data[historicalData.data.length - 2].close ? 
                          <ArrowUpOutlined /> : <ArrowDownOutlined />
                        }
                        suffix="%" 
                      />
                    </Col>
                    <Col xs={24} md={8}>
                      <Statistic 
                        title="Volumen" 
                        value={
                          (historicalData.data[historicalData.data.length - 1].volume / 1000).toFixed(1)
                        } 
                        precision={1}
                        suffix="K" 
                      />
                    </Col>
                  </Row>
                )}
                
                <Divider />
                
                <Table 
                  dataSource={
                    Object.entries(indicatorsData.indicators).map(([key, value]) => ({
                      key,
                      name: getIndicatorName(key),
                      group: getIndicatorGroup(key),
                      signal: ['macd', 'rsi', 'bollinger', 'adx', 'stochastic'].includes(key) ? 
                              getIndicatorInterpretation(key, value).signal : 'N/A',
                      signalColor: ['macd', 'rsi', 'bollinger', 'adx', 'stochastic'].includes(key) ? 
                                    getIndicatorInterpretation(key, value).color : 'blue'
                    }))
                  }
                  columns={[
                    {
                      title: 'Indicador',
                      dataIndex: 'name',
                      key: 'name',
                    },
                    {
                      title: 'Categoría',
                      dataIndex: 'group',
                      key: 'group',
                      render: (text) => <Tag color="blue">{text}</Tag>
                    },
                    {
                      title: 'Señal',
                      dataIndex: 'signal',
                      key: 'signal',
                      render: (text, record) => (
                        <Tag color={record.signalColor}>
                          {text.toUpperCase()}
                        </Tag>
                      )
                    },
                    {
                      title: 'Acción',
                      key: 'action',
                      render: (_, record) => (
                        <Button 
                          type="link" 
                          onClick={() => setActiveTabKey(record.key)}
                        >
                          Ver detalles
                        </Button>
                      )
                    }
                  ]}
                  pagination={false}
                />
              </Card>
              
              {/* Pestañas para diferentes indicadores */}
              <Card>
                <Tabs defaultActiveKey={Object.keys(indicatorsData.indicators)[0]}>
                  {Object.entries(indicatorsData.indicators).map(([indicator, data]) => (
                    <TabPane 
                      tab={
                        <span>
                          <FundOutlined /> {getIndicatorName(indicator)}
                        </span>
                      } 
                      key={indicator}
                    >
                      {renderIndicatorTab(indicator, data)}
                    </TabPane>
                  ))}
                </Tabs>
              </Card>
            </>
          )}
        </TabPane>
      </Tabs>
    </div>
  );
};

export default TechnicalIndicators;
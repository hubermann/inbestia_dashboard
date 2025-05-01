import React, { useState } from 'react';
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
  Space
} from 'antd';
import {
  SearchOutlined,
  FundOutlined,
  LineChartOutlined,
  StockOutlined,
  InfoCircleOutlined
} from '@ant-design/icons';

const { Title, Text, Paragraph } = Typography;
const { Option } = Select;
const { TabPane } = Tabs;
const { Group: CheckboxGroup } = Checkbox;

const TechnicalIndicators = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [indicatorsData, setIndicatorsData] = useState(null);
  const [error, setError] = useState(null);

  // Lista de indicadores disponibles
  const availableIndicators = [
    { label: 'MACD', value: 'macd' },
    { label: 'RSI', value: 'rsi' },
    { label: 'Bandas de Bollinger', value: 'bollinger' },
    { label: 'ADX', value: 'adx' },
    { label: 'Estocástico', value: 'stochastic' },
    { label: 'ATR', value: 'atr' },
    { label: 'OBV', value: 'obv' },
    { label: 'CCI', value: 'cci' },
    { label: 'Acumulación/Distribución', value: 'acc_dist' },
    { label: 'EMA', value: 'ema' },
    { label: 'SMA', value: 'sma' },
  ];

  // Función para manejar el cálculo de indicadores
  const handleCalculate = async (values) => {
    setLoading(true);
    setError(null);
    
    try {
      // En producción, este sería un llamado a la API real
      // const response = await fetch('/api/v1/indicators', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(values)
      // });
      
      // Simular respuesta de API
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Datos simulados para los indicadores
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
    } catch (err) {
      console.error('Error calculating indicators:', err);
      setError('Ocurrió un error al calcular los indicadores. Por favor intenta nuevamente.');
    } finally {
      setLoading(false);
    }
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
          color: macdColor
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
          color: rsiColor
        };
        
      case 'bollinger':
        const price = data.middle[data.middle.length - 1] * (0.98 + Math.random() * 0.04);
        const lastUpper = data.upper[data.upper.length - 1];
        const lastLower = data.lower[data.lower.length - 1];
        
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
          text: `El precio está ${bbSignal === 'neutral' ? 'dentro' : (bbSignal === 'sobrecompra' ? 'por encima' : 'por debajo')} de las bandas de Bollinger, indicando posible ${bbSignal}.`,
          signal: bbSignal,
          color: bbColor
        };
        
      default:
        return {
          text: 'No hay interpretación disponible para este indicador.',
          signal: 'neutral',
          color: 'blue'
        };
    }
  };

  // Renderizar el contenido de cada pestaña de indicador
  const renderIndicatorTab = (indicator, data) => {
    // Si hay una interpretación disponible para este indicador
    const hasInterpretation = ['macd', 'rsi', 'bollinger'].includes(indicator);
    const interpretation = hasInterpretation ? getIndicatorInterpretation(indicator, data) : null;
    
    return (
      <div>
        {hasInterpretation && (
          <Card 
            size="small" 
            style={{ marginBottom: '16px' }}
            title="Interpretación"
          >
            <Space direction="vertical">
              <Tag color={interpretation.color}>{interpretation.signal.toUpperCase()}</Tag>
              <Paragraph>{interpretation.text}</Paragraph>
            </Space>
          </Card>
        )}
        
        <div style={{ textAlign: 'center', padding: '50px 0' }}>
          <LineChartOutlined style={{ fontSize: '48px', color: '#bfbfbf' }} />
          <p>Gráfico de {getIndicatorName(indicator)} (por implementar)</p>
        </div>
      </div>
    );
  };

  // Obtener el nombre completo del indicador
  const getIndicatorName = (indicator) => {
    const found = availableIndicators.find(ind => ind.value === indicator);
    return found ? found.label : indicator.toUpperCase();
  };

  return (
    <div>
      <Title level={2}>Indicadores Técnicos</Title>
      
      {/* Formulario de búsqueda */}
      <Card style={{ marginBottom: '24px' }}>
        <Form
          form={form}
          layout="vertical"
          onFinish={handleCalculate}
          initialValues={{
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
                <Input 
                  placeholder="Ej: AAPL, MSFT, GOOGL" 
                  prefix={<StockOutlined />} 
                  size="large"
                  autoFocus
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={24} md={8} lg={8} xl={8}>
              <Form.Item
                label="Timeframe"
                name="timeframe"
                rules={[{ required: true, message: 'Por favor selecciona un timeframe' }]}
              >
                <Select size="large">
                  <Option value="daily">Diario</Option>
                  <Option value="weekly">Semanal</Option>
                  <Option value="monthly">Mensual</Option>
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
            label="Selecciona los indicadores"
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
            <CheckboxGroup
              options={availableIndicators}
              style={{ display: 'flex', flexWrap: 'wrap' }}
            />
          </Form.Item>
        </Form>
      </Card>
      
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
        <Card 
          title={`Indicadores para ${indicatorsData.symbol} (${indicatorsData.timeframe})`}
        >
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
      )}
    </div>
  );
};

export default TechnicalIndicators;

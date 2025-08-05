// asset_analysis page component
import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { 
  ConfigProvider, 
  theme, 
  Card, 
  Row, 
  Col, 
  Input, 
  Button, 
  Select, 
  Table, 
  Tabs, 
  Space, 
  Typography, 
  Spin, 
  Alert, 
  Tag,
  Statistic,
  Progress,
  message
} from 'antd';
import {
  SearchOutlined,
  LineChartOutlined,
  BarChartOutlined,
  StockOutlined,
  RiseOutlined,
  FallOutlined,
  InfoCircleOutlined,
  ClockCircleOutlined
} from '@ant-design/icons';
import MultiTemporalAnalysis from '../components/analysis/MultiTemporalAnalysis';
import TimeframeService, { DEFAULT_TIMEFRAME } from '../config/timeframes';

const { Title, Text, Paragraph } = Typography;
const { TabPane } = Tabs;
const { Option } = Select;

const AssetAnalysis = ({ initialData }) => {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(initialData || null);
  const [selectedAsset, setSelectedAsset] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [timeframe, setTimeframe] = useState(DEFAULT_TIMEFRAME);
  const [analysisData, setAnalysisData] = useState(null);
  const [indicatorsData, setIndicatorsData] = useState(null);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [apiStatus, setApiStatus] = useState(null);

  // Verificar el estado del API al cargar el componente
  useEffect(() => {
    checkApiStatus();
  }, []);

  const checkApiStatus = async () => {
    try {
      const response = await fetch('/api/v1/info');
      const apiInfo = await response.json();
      
      console.log('API Status:', apiInfo);
      
      // Determinar si estamos en modo demo
      const isDemo = apiInfo.data_mode === 'mock' || 
                    apiInfo.status === 'offline' || 
                    apiInfo.error;
      
      setIsDemoMode(isDemo);
      setApiStatus(apiInfo);
      
      console.log('Demo mode:', isDemo);
    } catch (error) {
      console.error('Error checking API status:', error);
      setIsDemoMode(true); // Si no podemos conectar, asumir demo mode
    }
  };

  // Featured assets columns
  const featuredColumns = [
    {
      title: 'Símbolo',
      dataIndex: 'symbol',
      key: 'symbol',
      render: (text) => <Text strong>{text}</Text>
    },
    {
      title: 'Nombre',
      dataIndex: 'name',
      key: 'name'
    },
    {
      title: 'Puntuación',
      dataIndex: 'score',
      key: 'score',
      render: (score) => (
        <Progress 
          percent={score} 
          strokeColor={score > 80 ? '#52c41a' : score > 60 ? '#1677ff' : '#faad14'}
          size="small"
        />
      )
    },
    {
      title: 'Acción',
      key: 'action',
      render: (_, record) => (
        <Button 
          type="link" 
          icon={<SearchOutlined />}
          onClick={() => analyzeAsset(record.symbol)}
        >
          Analizar
        </Button>
      )
    }
  ];

  const analyzeAsset = async (symbol) => {
    setLoading(true);
    setSelectedAsset(symbol);
    
    try {
      console.log(`Starting analysis for ${symbol}...`);
      
      const response = await fetch('/api/v1/asset_analysis/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': document.querySelector('[name="csrf-token"]').content
        },
        body: JSON.stringify({
          symbol: symbol,
          timeframe: timeframe,
          include_fundamental: true
        })
      });

      console.log('Analysis response received:', response.status);
      const result = await response.json();
      console.log('Analysis result:', result);
      
      if (result.success) {
        setAnalysisData(result);
        // También obtener los indicadores técnicos
        await fetchIndicators(symbol);
        message.success({
          content: `Éxito: Análisis completado para ${symbol}`,
          duration: 3,
          style: { marginTop: '20vh' }
        });
      } else {
        const errorMsg = result.error || result.message || 'Error desconocido en el análisis';
        console.error('Analysis failed:', errorMsg);
        
        message.error({
          content: (
            <div>
              <strong>Error en el análisis de {symbol}</strong>
              <br />
              <small>{errorMsg}</small>
              <br />
              <small style={{ color: '#999' }}>Intentando cargar datos de ejemplo...</small>
            </div>
          ),
          duration: 5,
          style: { marginTop: '20vh' }
        });
        
        // Intentar cargar indicadores como fallback
        await fetchIndicators(symbol);
      }
    } catch (error) {
      console.error('Network error analyzing asset:', error);
      
      message.error({
        content: (
          <div>
            <strong>Error de conexión para {symbol}</strong>
            <br />
            <small>No se pudo conectar con el servidor</small>
            <br />
            <small style={{ color: '#999' }}>Cargando datos de ejemplo...</small>
          </div>
        ),
        duration: 5,
        style: { marginTop: '20vh' }
      });
      
      // Cargar indicadores como fallback
      await fetchIndicators(symbol);
    } finally {
      setLoading(false);
    }
  };

  const fetchIndicators = async (symbol) => {
    try {
      console.log(`Fetching indicators for ${symbol}...`);
      
      const response = await fetch('/api/v1/indicators', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': document.querySelector('[name="csrf-token"]').content
        },
        body: JSON.stringify({
          symbol: symbol,
          timeframe: timeframe,
          indicators: ['rsi', 'macd', 'bollinger', 'ema', 'sma', 'stochastic', 'adx']
        })
      });
      
      console.log('Indicators response:', response.status);
      const result = await response.json();
      console.log('Indicators result:', result);
      
      if (result.success || result.indicators) {
        const indicators = result.indicators || result;
        setIndicatorsData({
          ...indicators,
          source: result.source || 'unknown',
          timestamp: result.timestamp || new Date().toISOString()
        });
        
        console.log('Indicators loaded successfully:', Object.keys(indicators));
        
        // Actualizar estado demo basado en la fuente de datos
        if (result.source === 'fallback') {
          setIsDemoMode(true);
        } else if (result.source === 'api') {
          setIsDemoMode(false);
        }
        
        // Mostrar mensaje informativo sobre la fuente de datos
        if (result.source === 'fallback') {
          message.info({
            content: (
              <div>
                <strong>Datos de ejemplo cargados</strong>
                <br />
                <small>Los indicadores mostrados son simulados para propósitos de demostración</small>
              </div>
            ),
            duration: 4,
            style: { marginTop: '20vh' }
          });
        }
      } else {
        console.warn('No indicators data received');
        message.warning({
          content: 'No se pudieron cargar los indicadores técnicos',
          duration: 3,
          style: { marginTop: '20vh' }
        });
      }
    } catch (error) {
      console.error('Error fetching indicators:', error);
      message.warning({
        content: (
          <div>
            <strong>Error cargando indicadores</strong>
            <br />
            <small>Verifica tu conexión e inténtalo de nuevo</small>
          </div>
        ),
        duration: 4,
        style: { marginTop: '20vh' }
      });
    }
  };

  const handleSearch = () => {
    if (searchQuery.trim()) {
      analyzeAsset(searchQuery.trim().toUpperCase());
    }
  };

  // Funciones auxiliares para interpretar indicadores
  const getRSIInterpretation = (rsiValue) => {
    if (rsiValue >= 70) {
      return {
        status: 'overbought',
        message: 'Sobrecompra - Posible corrección a la baja',
        color: '#ff4d4f',
        icon: '⚠️'
      };
    } else if (rsiValue <= 30) {
      return {
        status: 'oversold',
        message: 'Sobreventa - Posible rebote al alza',
        color: '#52c41a',
        icon: '📈'
      };
    } else if (rsiValue > 50) {
      return {
        status: 'bullish',
        message: 'Territorio alcista - Momentum positivo',
        color: '#1677ff',
        icon: '📊'
      };
    } else {
      return {
        status: 'bearish',
        message: 'Territorio bajista - Momentum negativo',
        color: '#faad14',
        icon: '📉'
      };
    }
  };

  // Función para renderizar la tarjeta del RSI
  const renderRSICard = () => {
    if (!indicatorsData) {
      return <Card title="RSI Debug" size="small"><Text>No indicatorsData</Text></Card>;
    }
    
    // Buscar RSI en diferentes ubicaciones posibles
    let rsiData = indicatorsData.rsi || indicatorsData.indicators?.rsi;
    
    if (!rsiData) {
      return (
        <Card title="RSI - No disponible" size="small" style={{ marginBottom: 16 }}>
          <div style={{ textAlign: 'center', color: '#999', padding: '20px' }}>
            <div>El RSI no está disponible en la respuesta de la API</div>
            <div style={{ fontSize: '12px', marginTop: 8 }}>
              Indicadores disponibles: {Object.keys(indicatorsData.indicators || indicatorsData).join(', ')}
            </div>
            <div style={{ fontSize: '12px', marginTop: 8, color: '#666' }}>
              Asegúrate de que el RSI esté incluido en la solicitud a la API
            </div>
          </div>
        </Card>
      );
    }
    
    // Manejar diferentes formatos de RSI
    let rsiValue;
    if (Array.isArray(rsiData)) {
      // Formato: [0, 65.34] - tomar el último valor
      rsiValue = rsiData[rsiData.length - 1];
    } else if (typeof rsiData === 'number') {
      // Formato directo: 65.34
      rsiValue = rsiData;
    } else {
      return (
        <Card title="RSI - Formato no reconocido" size="small" style={{ marginBottom: 16 }}>
          <Text>Formato de datos RSI no reconocido: {JSON.stringify(rsiData)}</Text>
        </Card>
      );
    }
    
    if (!rsiValue || rsiValue === 0 || isNaN(rsiValue)) {
      return (
        <Card title="RSI - Valor inválido" size="small" style={{ marginBottom: 16 }}>
          <Text>Valor de RSI inválido: {String(rsiValue)}</Text>
        </Card>
      );
    }
    
    const interpretation = getRSIInterpretation(rsiValue);
    
    return (
      <Card 
        title={
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <span style={{ marginRight: 8, fontSize: '18px' }}>{interpretation.icon}</span>
            <span>RSI (Relative Strength Index)</span>
          </div>
        }
        size="small"
        style={{ marginBottom: 16 }}
        extra={
          <Tag color={interpretation.status === 'overbought' ? 'red' : interpretation.status === 'oversold' ? 'green' : 'blue'}>
            {interpretation.status.toUpperCase()}
          </Tag>
        }
      >
        <Row gutter={16} align="middle">
          <Col xs={24} sm={8}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ 
                fontSize: '32px', 
                fontWeight: 'bold', 
                color: interpretation.color,
                marginBottom: 4
              }}>
                {rsiValue.toFixed(2)}
              </div>
              <div style={{ color: '#666', fontSize: '12px' }}>Valor actual</div>
            </div>
          </Col>
          
          <Col xs={24} sm={16}>
            <div style={{ marginBottom: 12 }}>
              <Text strong>Interpretación:</Text>
              <div style={{ color: interpretation.color, marginTop: 4 }}>
                {interpretation.message}
              </div>
            </div>
            
            {/* Indicador visual del RSI */}
            <div style={{ marginBottom: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4, fontSize: '12px', color: '#666' }}>
                <span>Sobreventa (≤30)</span>
                <span>Neutral (30-70)</span>
                <span>Sobrecompra (≥70)</span>
              </div>
              <div style={{ position: 'relative', height: '8px', background: '#f0f0f0', borderRadius: '4px' }}>
                {/* Zona de sobreventa */}
                <div style={{
                  position: 'absolute',
                  left: '0%',
                  width: '30%',
                  height: '100%',
                  background: '#52c41a',
                  borderRadius: '4px 0 0 4px'
                }}></div>
                
                {/* Zona neutral */}
                <div style={{
                  position: 'absolute',
                  left: '30%',
                  width: '40%',
                  height: '100%',
                  background: '#1677ff'
                }}></div>
                
                {/* Zona de sobrecompra */}
                <div style={{
                  position: 'absolute',
                  left: '70%',
                  width: '30%',
                  height: '100%',
                  background: '#ff4d4f',
                  borderRadius: '0 4px 4px 0'
                }}></div>
                
                {/* Indicador de posición actual */}
                <div style={{
                  position: 'absolute',
                  left: `${rsiValue}%`,
                  top: '-2px',
                  width: '12px',
                  height: '12px',
                  background: '#000',
                  borderRadius: '50%',
                  border: '2px solid white',
                  transform: 'translateX(-50%)'
                }}></div>
              </div>
            </div>
            
            {/* Información adicional */}
            <div style={{ fontSize: '12px', color: '#999' }}>
              El RSI mide la velocidad y magnitud de los cambios de precio. 
              Valores por encima de 70 indican sobrecompra, por debajo de 30 sobreventa.
            </div>
          </Col>
        </Row>
      </Card>
    );
  };

  // Función para renderizar ADX (que vimos que sí viene en los datos)
  const renderADXCard = () => {
    const adxData = indicatorsData?.indicators?.adx || indicatorsData?.adx;
    
    if (!adxData) {
      return null; // No mostrar si no hay datos
    }
    
    // ADX viene con estructura: { adx: [values], plus_di: [values], minus_di: [values] }
    const currentADX = adxData.adx ? adxData.adx[adxData.adx.length - 1] : null;
    const currentPlusDI = adxData.plus_di ? adxData.plus_di[adxData.plus_di.length - 1] : null;
    const currentMinusDI = adxData.minus_di ? adxData.minus_di[adxData.minus_di.length - 1] : null;
    
    if (!currentADX) return null;
    
    let trendStrength;
    if (currentADX > 50) {
      trendStrength = { level: 'Muy fuerte', color: '#52c41a' };
    } else if (currentADX > 25) {
      trendStrength = { level: 'Fuerte', color: '#1677ff' };
    } else {
      trendStrength = { level: 'Débil', color: '#faad14' };
    }
    
    const trendDirection = (currentPlusDI && currentMinusDI) ? 
      (currentPlusDI > currentMinusDI ? 'Alcista' : 'Bajista') : 'Indefinido';
    
    return (
      <Card 
        title="🎯 ADX - Fuerza de Tendencia" 
        size="small" 
        style={{ marginBottom: 16 }}
        extra={<Tag color={trendStrength.level === 'Muy fuerte' ? 'green' : trendStrength.level === 'Fuerte' ? 'blue' : 'orange'}>{trendStrength.level}</Tag>}
      >
        <Row gutter={16}>
          <Col span={8}>
            <Statistic
              title="ADX"
              value={currentADX.toFixed(2)}
              valueStyle={{ color: trendStrength.color, fontSize: '20px' }}
            />
          </Col>
          {currentPlusDI && (
            <Col span={8}>
              <Statistic
                title="+DI"
                value={currentPlusDI.toFixed(2)}
                valueStyle={{ color: currentPlusDI > (currentMinusDI || 0) ? '#52c41a' : '#999', fontSize: '16px' }}
              />
            </Col>
          )}
          {currentMinusDI && (
            <Col span={8}>
              <Statistic
                title="-DI"
                value={currentMinusDI.toFixed(2)}
                valueStyle={{ color: currentMinusDI > (currentPlusDI || 0) ? '#ff4d4f' : '#999', fontSize: '16px' }}
              />
            </Col>
          )}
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
        
        <div style={{ fontSize: '12px', color: '#999', marginTop: 8 }}>
          ADX mide la fuerza de la tendencia. Valores &gt; 25 indican tendencia fuerte.
        </div>
      </Card>
    );
  };
  
  // Función para renderizar cards de indicadores faltantes
  const renderIndicatorCards = () => {
    const indicators = indicatorsData?.indicators || indicatorsData;
    const availableIndicators = Object.keys(indicators || {});
    
    if (availableIndicators.length === 0) {
      return null;
    }
    
    // Definir los iconos y títulos para cada indicador
    const indicatorConfig = {
      macd: { icon: '📊', title: 'MACD - Moving Average Convergence Divergence' },
      rsi: { icon: '📈', title: 'RSI - Relative Strength Index' },
      bollinger: { icon: '📉', title: 'Bandas de Bollinger' },
      adx: { icon: '🎯', title: 'ADX - Average Directional Index' },
      stochastic: { icon: '🔄', title: 'Estocástico' },
      atr: { icon: '📏', title: 'ATR - Average True Range' },
      obv: { icon: '💰', title: 'OBV - On Balance Volume' },
      cci: { icon: '📊', title: 'CCI - Commodity Channel Index' },
      acc_dist: { icon: '📊', title: 'Accumulation/Distribution' },
      ema: { icon: '📈', title: 'EMA - Exponential Moving Average' },
      sma: { icon: '📈', title: 'SMA - Simple Moving Average' }
    };
    
    return availableIndicators.map(indicator => {
      const config = indicatorConfig[indicator] || { icon: '📊', title: indicator.toUpperCase() };
      const isImplemented = indicator === 'adx' || indicator === 'rsi' || indicator === 'macd' || indicator === 'bollinger' || indicator === 'stochastic' || indicator === 'atr' || indicator === 'sma' || indicator === 'ema';
      
      return (
        <Card 
          key={indicator}
          title={
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <span style={{ marginRight: 8, fontSize: '18px' }}>{config.icon}</span>
              <span>{config.title}</span>
            </div>
          }
          size="small"
          style={{ marginBottom: 16 }}
          extra={
            <Tag color={isImplemented ? 'green' : 'default'}>
              {isImplemented ? 'Implementado' : 'Próximamente'}
            </Tag>
          }
        >
          {isImplemented ? (
            // Para indicadores implementados, mostrar el contenido específico
            indicator === 'adx' ? (
              <div>
                <Row gutter={16}>
                  <Col span={8}>
                    <Statistic
                      title="ADX"
                      value={indicators.adx?.adx?.[indicators.adx.adx.length - 1]?.toFixed(2) || '0.00'}
                      valueStyle={{ color: '#1677ff', fontSize: '20px' }}
                    />
                  </Col>
                  <Col span={8}>
                    <Statistic
                      title="+DI"
                      value={indicators.adx?.plus_di?.[indicators.adx.plus_di.length - 1]?.toFixed(2) || '0.00'}
                      valueStyle={{ color: '#52c41a', fontSize: '16px' }}
                    />
                  </Col>
                  <Col span={8}>
                    <Statistic
                      title="-DI"
                      value={indicators.adx?.minus_di?.[indicators.adx.minus_di.length - 1]?.toFixed(2) || '0.00'}
                      valueStyle={{ color: '#ff4d4f', fontSize: '16px' }}
                    />
                  </Col>
                </Row>
              </div>
            ) : 
            indicator === 'rsi' ? (
              <div>
                <Row gutter={16} align="middle">
                  <Col xs={24} sm={8}>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ 
                        fontSize: '32px', 
                        fontWeight: 'bold', 
                        color: '#1677ff',
                        marginBottom: 4
                      }}>
                        {indicators.rsi?.[indicators.rsi.length - 1]?.toFixed(2) || '0.00'}
                      </div>
                      <div style={{ color: '#666', fontSize: '12px' }}>Valor actual</div>
                    </div>
                  </Col>
                  <Col xs={24} sm={16}>
                    <div style={{ fontSize: '12px', color: '#999' }}>
                      El RSI mide la velocidad y magnitud de los cambios de precio.
                    </div>
                  </Col>
                </Row>
              </div>
            ) : 
            indicator === 'macd' ? (
              <div>
                {(() => {
                  const macdData = indicators.macd;
                  if (!macdData) return <div>No hay datos de MACD disponibles</div>;
                  
                  const currentMACD = macdData.macd_line?.[macdData.macd_line.length - 1] || 0;
                  const currentSignal = macdData.signal_line?.[macdData.signal_line.length - 1] || 0;
                  const currentHistogram = macdData.histogram?.[macdData.histogram.length - 1] || 0;
                  
                  // Determinar señal
                  let signal = 'neutral';
                  let signalColor = '#1677ff';
                  let signalText = 'Neutral';
                  
                  if (currentMACD > currentSignal && currentHistogram > 0) {
                    signal = 'bullish';
                    signalColor = '#52c41a';
                    signalText = 'Compra';
                  } else if (currentMACD < currentSignal && currentHistogram < 0) {
                    signal = 'bearish';
                    signalColor = '#ff4d4f';
                    signalText = 'Venta';
                  }
                  
                  return (
                    <Row gutter={16}>
                      <Col xs={24} sm={8}>
                        <Statistic
                          title="MACD Line"
                          value={currentMACD.toFixed(4)}
                          valueStyle={{ 
                            color: currentMACD > 0 ? '#52c41a' : '#ff4d4f',
                            fontSize: '16px'
                          }}
                        />
                      </Col>
                      <Col xs={24} sm={8}>
                        <Statistic
                          title="Signal Line"
                          value={currentSignal.toFixed(4)}
                          valueStyle={{ 
                            color: currentSignal > 0 ? '#52c41a' : '#ff4d4f',
                            fontSize: '16px'
                          }}
                        />
                      </Col>
                      <Col xs={24} sm={8}>
                        <Statistic
                          title="Histogram"
                          value={currentHistogram.toFixed(4)}
                          valueStyle={{ 
                            color: currentHistogram > 0 ? '#52c41a' : '#ff4d4f',
                            fontSize: '16px'
                          }}
                        />
                      </Col>
                      
                      <Col span={24} style={{ marginTop: 16 }}>
                        <div style={{ 
                          textAlign: 'center',
                          padding: '12px',
                          background: signalColor === '#52c41a' ? '#f6ffed' : 
                                     signalColor === '#ff4d4f' ? '#fff2f0' : '#f0f9ff',
                          border: `1px solid ${signalColor}`,
                          borderRadius: '8px'
                        }}>
                          <div style={{ 
                            fontSize: '18px', 
                            fontWeight: 'bold',
                            color: signalColor,
                            marginBottom: 4
                          }}>
                            Señal: {signalText}
                          </div>
                          <div style={{ fontSize: '12px', color: '#666' }}>
                            {signal === 'bullish' ? 'MACD por encima de Signal Line' :
                             signal === 'bearish' ? 'MACD por debajo de Signal Line' :
                             'MACD y Signal Line se cruzan'}
                          </div>
                        </div>
                      </Col>
                      
                      <Col span={24} style={{ marginTop: 12 }}>
                        <div style={{ fontSize: '12px', color: '#999' }}>
                          MACD mide la diferencia entre dos medias móviles exponenciales. 
                          Cuando MACD cruza por encima de Signal Line es señal de compra, 
                          cuando cruza por debajo es señal de venta.
                        </div>
                      </Col>
                    </Row>
                  );
                })()}
              </div>
            ) : 
            indicator === 'bollinger' ? (
              <div>
                {(() => {
                  const bollingerData = indicators.bollinger;
                  if (!bollingerData) return <div>No hay datos de Bandas de Bollinger disponibles</div>;
                  
                  const currentUpper = bollingerData.upper?.[bollingerData.upper.length - 1] || 0;
                  const currentMiddle = bollingerData.middle?.[bollingerData.middle.length - 1] || 0;
                  const currentLower = bollingerData.lower?.[bollingerData.lower.length - 1] || 0;
                  
                  // Calcular el ancho de las bandas
                  const bandwidth = ((currentUpper - currentLower) / currentMiddle * 100).toFixed(2);
                  
                  // Determinar posición relativa (para simular precio actual)
                  // Usamos el valor medio como referencia del precio actual
                  const pricePosition = ((currentMiddle - currentLower) / (currentUpper - currentLower) * 100).toFixed(1);
                  
                  // Determinar señal
                  let signal = 'neutral';
                  let signalColor = '#1677ff';
                  let signalText = 'Neutral';
                  let signalDescription = 'Precio en el medio de las bandas';
                  
                  if (currentMiddle >= currentUpper * 0.98) {
                    signal = 'overbought';
                    signalColor = '#ff4d4f';
                    signalText = 'Sobrecomprado';
                    signalDescription = 'Precio cerca de la banda superior';
                  } else if (currentMiddle <= currentLower * 1.02) {
                    signal = 'oversold';
                    signalColor = '#52c41a';
                    signalText = 'Sobreventa';
                    signalDescription = 'Precio cerca de la banda inferior';
                  }
                  
                  return (
                    <Row gutter={16}>
                      <Col xs={24} sm={8}>
                        <Statistic
                          title="Banda Superior"
                          value={currentUpper.toFixed(2)}
                          valueStyle={{ 
                            color: '#ff4d4f',
                            fontSize: '16px'
                          }}
                        />
                      </Col>
                      <Col xs={24} sm={8}>
                        <Statistic
                          title="Banda Media"
                          value={currentMiddle.toFixed(2)}
                          valueStyle={{ 
                            color: '#1677ff',
                            fontSize: '16px'
                          }}
                        />
                      </Col>
                      <Col xs={24} sm={8}>
                        <Statistic
                          title="Banda Inferior"
                          value={currentLower.toFixed(2)}
                          valueStyle={{ 
                            color: '#52c41a',
                            fontSize: '16px'
                          }}
                        />
                      </Col>
                      
                      <Col span={24} style={{ marginTop: 16 }}>
                        <Row gutter={16}>
                          <Col xs={24} sm={12}>
                            <div style={{ 
                              textAlign: 'center',
                              padding: '12px',
                              background: '#f0f9ff',
                              border: '1px solid #1677ff',
                              borderRadius: '8px'
                            }}>
                              <div style={{ 
                                fontSize: '16px', 
                                fontWeight: 'bold',
                                color: '#1677ff',
                                marginBottom: 4
                              }}>
                                Ancho de Bandas: {bandwidth}%
                              </div>
                              <div style={{ fontSize: '12px', color: '#666' }}>
                                {parseFloat(bandwidth) > 5 ? 'Alta volatilidad' : 'Baja volatilidad'}
                              </div>
                            </div>
                          </Col>
                          <Col xs={24} sm={12}>
                            <div style={{ 
                              textAlign: 'center',
                              padding: '12px',
                              background: signalColor === '#52c41a' ? '#f6ffed' : 
                                         signalColor === '#ff4d4f' ? '#fff2f0' : '#f0f9ff',
                              border: `1px solid ${signalColor}`,
                              borderRadius: '8px'
                            }}>
                              <div style={{ 
                                fontSize: '16px', 
                                fontWeight: 'bold',
                                color: signalColor,
                                marginBottom: 4
                              }}>
                                Señal: {signalText}
                              </div>
                              <div style={{ fontSize: '12px', color: '#666' }}>
                                {signalDescription}
                              </div>
                            </div>
                          </Col>
                        </Row>
                      </Col>
                      
                      <Col span={24} style={{ marginTop: 12 }}>
                        <div style={{ 
                          background: '#fafafa',
                          padding: '12px',
                          borderRadius: '8px',
                          border: '1px solid #d9d9d9'
                        }}>
                          <div style={{ fontSize: '12px', color: '#666', marginBottom: 8 }}>
                            <strong>Visualización de Bandas:</strong>
                          </div>
                          <div style={{ 
                            position: 'relative',
                            height: '60px',
                            background: 'linear-gradient(to bottom, #ff4d4f 0%, #1677ff 50%, #52c41a 100%)',
                            borderRadius: '4px',
                            border: '1px solid #d9d9d9'
                          }}>
                            <div style={{
                              position: 'absolute',
                              left: `${pricePosition}%`,
                              top: '50%',
                              transform: 'translate(-50%, -50%)',
                              width: '8px',
                              height: '8px',
                              background: '#fff',
                              border: '2px solid #000',
                              borderRadius: '50%',
                              zIndex: 2
                            }} />
                            <div style={{
                              position: 'absolute',
                              left: '0',
                              right: '0',
                              top: '33%',
                              height: '1px',
                              background: '#fff',
                              opacity: 0.7
                            }} />
                            <div style={{
                              position: 'absolute',
                              left: '0',
                              right: '0',
                              top: '66%',
                              height: '1px',
                              background: '#fff',
                              opacity: 0.7
                            }} />
                          </div>
                          <div style={{ 
                            display: 'flex', 
                            justifyContent: 'space-between', 
                            fontSize: '10px', 
                            color: '#666',
                            marginTop: 4
                          }}>
                            <span>Superior</span>
                            <span>Media</span>
                            <span>Inferior</span>
                          </div>
                        </div>
                      </Col>
                      
                      <Col span={24} style={{ marginTop: 12 }}>
                        <div style={{ fontSize: '12px', color: '#999' }}>
                          Las Bandas de Bollinger miden la volatilidad del precio. Cuando las bandas se estrechan, 
                          indica baja volatilidad y posible breakout. Cuando se expanden, indica alta volatilidad.
                        </div>
                      </Col>
                    </Row>
                  );
                })()}
              </div>
            ) : 
            indicator === 'stochastic' ? (
              <div>
                {(() => {
                  const stochasticData = indicators.stochastic;
                  if (!stochasticData) return <div>No hay datos de Estocástico disponibles</div>;
                  
                  const currentK = stochasticData.k?.[stochasticData.k.length - 1] || 0;
                  const currentD = stochasticData.d?.[stochasticData.d.length - 1] || 0;
                  
                  // Determinar señal
                  let signal = 'neutral';
                  let signalColor = '#1677ff';
                  let signalText = 'Neutral';
                  let signalDescription = 'Valores en rango normal';
                  
                  if (currentK >= 80 && currentD >= 80) {
                    signal = 'overbought';
                    signalColor = '#ff4d4f';
                    signalText = 'Sobrecomprado';
                    signalDescription = 'Ambas líneas por encima de 80';
                  } else if (currentK <= 20 && currentD <= 20) {
                    signal = 'oversold';
                    signalColor = '#52c41a';
                    signalText = 'Sobreventa';
                    signalDescription = 'Ambas líneas por debajo de 20';
                  } else if (currentK > currentD && currentK > 50) {
                    signal = 'bullish';
                    signalColor = '#52c41a';
                    signalText = 'Tendencia Alcista';
                    signalDescription = 'Línea %K por encima de %D';
                  } else if (currentK < currentD && currentK < 50) {
                    signal = 'bearish';
                    signalColor = '#ff4d4f';
                    signalText = 'Tendencia Bajista';
                    signalDescription = 'Línea %K por debajo de %D';
                  }
                  
                  // Calcular divergencia
                  const kTrend = stochasticData.k?.[stochasticData.k.length - 1] > stochasticData.k?.[stochasticData.k.length - 2];
                  const dTrend = stochasticData.d?.[stochasticData.d.length - 1] > stochasticData.d?.[stochasticData.d.length - 2];
                  
                  return (
                    <Row gutter={16}>
                      <Col xs={24} sm={12}>
                        <Statistic
                          title="%K (Línea Principal)"
                          value={currentK.toFixed(2)}
                          valueStyle={{ 
                            color: currentK > 80 ? '#ff4d4f' : currentK < 20 ? '#52c41a' : '#1677ff',
                            fontSize: '18px'
                          }}
                        />
                      </Col>
                      <Col xs={24} sm={12}>
                        <Statistic
                          title="%D (Línea de Señal)"
                          value={currentD.toFixed(2)}
                          valueStyle={{ 
                            color: currentD > 80 ? '#ff4d4f' : currentD < 20 ? '#52c41a' : '#1677ff',
                            fontSize: '18px'
                          }}
                        />
                      </Col>
                      
                      <Col span={24} style={{ marginTop: 16 }}>
                        <div style={{ 
                          textAlign: 'center',
                          padding: '12px',
                          background: signalColor === '#52c41a' ? '#f6ffed' : 
                                     signalColor === '#ff4d4f' ? '#fff2f0' : '#f0f9ff',
                          border: `1px solid ${signalColor}`,
                          borderRadius: '8px'
                        }}>
                          <div style={{ 
                            fontSize: '18px', 
                            fontWeight: 'bold',
                            color: signalColor,
                            marginBottom: 4
                          }}>
                            Señal: {signalText}
                          </div>
                          <div style={{ fontSize: '12px', color: '#666' }}>
                            {signalDescription}
                          </div>
                        </div>
                      </Col>
                      
                      <Col span={24} style={{ marginTop: 12 }}>
                        <Row gutter={16}>
                          <Col xs={24} sm={12}>
                            <div style={{ 
                              textAlign: 'center',
                              padding: '12px',
                              background: '#fafafa',
                              border: '1px solid #d9d9d9',
                              borderRadius: '8px'
                            }}>
                              <div style={{ 
                                fontSize: '14px', 
                                fontWeight: 'bold',
                                color: '#666',
                                marginBottom: 4
                              }}>
                                Zonas de Trading
                              </div>
                              <div style={{ fontSize: '12px', color: '#999' }}>
                                <div style={{ color: '#ff4d4f' }}>80-100: Sobrecompra</div>
                                <div style={{ color: '#1677ff' }}>20-80: Neutral</div>
                                <div style={{ color: '#52c41a' }}>0-20: Sobreventa</div>
                              </div>
                            </div>
                          </Col>
                          <Col xs={24} sm={12}>
                            <div style={{ 
                              textAlign: 'center',
                              padding: '12px',
                              background: '#fafafa',
                              border: '1px solid #d9d9d9',
                              borderRadius: '8px'
                            }}>
                              <div style={{ 
                                fontSize: '14px', 
                                fontWeight: 'bold',
                                color: '#666',
                                marginBottom: 4
                              }}>
                                Divergencia
                              </div>
                              <div style={{ fontSize: '12px', color: '#999' }}>
                                <div>%K: {kTrend ? '↗️ Subiendo' : '↘️ Bajando'}</div>
                                <div>%D: {dTrend ? '↗️ Subiendo' : '↘️ Bajando'}</div>
                              </div>
                            </div>
                          </Col>
                        </Row>
                      </Col>
                      
                      <Col span={24} style={{ marginTop: 12 }}>
                        <div style={{ 
                          background: '#fafafa',
                          padding: '12px',
                          borderRadius: '8px',
                          border: '1px solid #d9d9d9'
                        }}>
                          <div style={{ fontSize: '12px', color: '#666', marginBottom: 8 }}>
                            <strong>Visualización de Niveles:</strong>
                          </div>
                          <div style={{ 
                            position: 'relative',
                            height: '80px',
                            background: 'linear-gradient(to bottom, #ff4d4f 0%, #1677ff 50%, #52c41a 100%)',
                            borderRadius: '4px',
                            border: '1px solid #d9d9d9'
                          }}>
                            {/* Línea %K */}
                            <div style={{
                              position: 'absolute',
                              left: '20%',
                              top: `${100 - currentK}%`,
                              width: '60%',
                              height: '2px',
                              background: '#fff',
                              border: '1px solid #000',
                              zIndex: 2
                            }} />
                            {/* Línea %D */}
                            <div style={{
                              position: 'absolute',
                              left: '20%',
                              top: `${100 - currentD}%`,
                              width: '60%',
                              height: '2px',
                              background: '#ffd700',
                              border: '1px solid #000',
                              zIndex: 2
                            }} />
                            {/* Marcadores de nivel */}
                            <div style={{
                              position: 'absolute',
                              left: '0',
                              right: '0',
                              top: '20%',
                              height: '1px',
                              background: '#fff',
                              opacity: 0.7
                            }} />
                            <div style={{
                              position: 'absolute',
                              left: '0',
                              right: '0',
                              top: '80%',
                              height: '1px',
                              background: '#fff',
                              opacity: 0.7
                            }} />
                          </div>
                          <div style={{ 
                            display: 'flex', 
                            justifyContent: 'space-between', 
                            fontSize: '10px', 
                            color: '#666',
                            marginTop: 4
                          }}>
                            <span>100</span>
                            <span style={{ color: '#fff' }}>%K</span>
                            <span style={{ color: '#ffd700' }}>%D</span>
                            <span>0</span>
                          </div>
                        </div>
                      </Col>
                      
                      <Col span={24} style={{ marginTop: 12 }}>
                        <div style={{ fontSize: '12px', color: '#999' }}>
                          El Estocástico mide la posición del precio de cierre en relación al rango de precios. 
                          Valores por encima de 80 indican sobrecompra, por debajo de 20 sobreventa. 
                          El cruce de %K y %D genera señales de trading.
                        </div>
                      </Col>
                    </Row>
                  );
                })()}
              </div>
            ) : 
            indicator === 'atr' ? (
              <div>
                {(() => {
                  const atrData = indicators.atr;
                  if (!atrData) return <div>No hay datos de ATR disponibles</div>;
                  
                  const currentATR = atrData[atrData.length - 1] || 0;
                  const previousATR = atrData[atrData.length - 2] || currentATR;
                  const atrChange = ((currentATR - previousATR) / previousATR * 100).toFixed(2);
                  const atrChangeAbs = Math.abs(atrChange);
                  
                  // Calcular estadísticas
                  const maxATR = Math.max(...atrData);
                  const minATR = Math.min(...atrData);
                  const avgATR = (atrData.reduce((sum, val) => sum + val, 0) / atrData.length).toFixed(2);
                  
                  // Determinar nivel de volatilidad
                  let volatilityLevel = 'baja';
                  let volatilityColor = '#52c41a';
                  let volatilityDescription = 'Mercado estable';
                  
                  if (currentATR > 5) {
                    volatilityLevel = 'muy alta';
                    volatilityColor = '#ff4d4f';
                    volatilityDescription = 'Mercado muy volátil';
                  } else if (currentATR > 3) {
                    volatilityLevel = 'alta';
                    volatilityColor = '#fa8c16';
                    volatilityDescription = 'Mercado volátil';
                  } else if (currentATR > 2) {
                    volatilityLevel = 'moderada';
                    volatilityColor = '#faad14';
                    volatilityDescription = 'Volatilidad moderada';
                  }
                  
                  // Determinar tendencia del ATR
                  let atrTrend = 'estable';
                  let trendColor = '#1677ff';
                  let trendIcon = '➡️';
                  
                  if (atrChange > 5) {
                    atrTrend = 'aumentando';
                    trendColor = '#ff4d4f';
                    trendIcon = '📈';
                  } else if (atrChange < -5) {
                    atrTrend = 'disminuyendo';
                    trendColor = '#52c41a';
                    trendIcon = '📉';
                  }
                  
                  return (
                    <Row gutter={16}>
                      <Col xs={24} sm={8}>
                        <Statistic
                          title="ATR Actual"
                          value={currentATR.toFixed(2)}
                          valueStyle={{ 
                            color: volatilityColor,
                            fontSize: '20px'
                          }}
                        />
                      </Col>
                      <Col xs={24} sm={8}>
                        <Statistic
                          title="Cambio %"
                          value={`${atrChange > 0 ? '+' : ''}${atrChange}%`}
                          valueStyle={{ 
                            color: atrChange > 0 ? '#ff4d4f' : atrChange < 0 ? '#52c41a' : '#1677ff',
                            fontSize: '16px'
                          }}
                        />
                      </Col>
                      <Col xs={24} sm={8}>
                        <Statistic
                          title="Promedio"
                          value={avgATR}
                          valueStyle={{ 
                            color: '#1677ff',
                            fontSize: '16px'
                          }}
                        />
                      </Col>
                      
                      <Col span={24} style={{ marginTop: 16 }}>
                        <Row gutter={16}>
                          <Col xs={24} sm={12}>
                            <div style={{ 
                              textAlign: 'center',
                              padding: '12px',
                              background: volatilityColor === '#52c41a' ? '#f6ffed' : 
                                         volatilityColor === '#ff4d4f' ? '#fff2f0' : 
                                         volatilityColor === '#fa8c16' ? '#fff7e6' : '#fffbe6',
                              border: `1px solid ${volatilityColor}`,
                              borderRadius: '8px'
                            }}>
                              <div style={{ 
                                fontSize: '16px', 
                                fontWeight: 'bold',
                                color: volatilityColor,
                                marginBottom: 4
                              }}>
                                Volatilidad: {volatilityLevel.toUpperCase()}
                              </div>
                              <div style={{ fontSize: '12px', color: '#666' }}>
                                {volatilityDescription}
                              </div>
                            </div>
                          </Col>
                          <Col xs={24} sm={12}>
                            <div style={{ 
                              textAlign: 'center',
                              padding: '12px',
                              background: trendColor === '#52c41a' ? '#f6ffed' : 
                                         trendColor === '#ff4d4f' ? '#fff2f0' : '#f0f9ff',
                              border: `1px solid ${trendColor}`,
                              borderRadius: '8px'
                            }}>
                              <div style={{ 
                                fontSize: '16px', 
                                fontWeight: 'bold',
                                color: trendColor,
                                marginBottom: 4
                              }}>
                                {trendIcon} ATR {atrTrend}
                              </div>
                              <div style={{ fontSize: '12px', color: '#666' }}>
                                {atrChangeAbs > 5 ? 'Cambio significativo' : 'Cambio mínimo'}
                              </div>
                            </div>
                          </Col>
                        </Row>
                      </Col>
                      
                      <Col span={24} style={{ marginTop: 12 }}>
                        <Row gutter={16}>
                          <Col xs={24} sm={12}>
                            <div style={{ 
                              textAlign: 'center',
                              padding: '12px',
                              background: '#fafafa',
                              border: '1px solid #d9d9d9',
                              borderRadius: '8px'
                            }}>
                              <div style={{ 
                                fontSize: '14px', 
                                fontWeight: 'bold',
                                color: '#666',
                                marginBottom: 4
                              }}>
                                Rango ATR
                              </div>
                              <div style={{ fontSize: '12px', color: '#999' }}>
                                <div>Máximo: {maxATR.toFixed(2)}</div>
                                <div>Mínimo: {minATR.toFixed(2)}</div>
                              </div>
                            </div>
                          </Col>
                          <Col xs={24} sm={12}>
                            <div style={{ 
                              textAlign: 'center',
                              padding: '12px',
                              background: '#fafafa',
                              border: '1px solid #d9d9d9',
                              borderRadius: '8px'
                            }}>
                              <div style={{ 
                                fontSize: '14px', 
                                fontWeight: 'bold',
                                color: '#666',
                                marginBottom: 4
                              }}>
                                Interpretación
                              </div>
                              <div style={{ fontSize: '12px', color: '#999' }}>
                                <div>ATR alto = Mayor volatilidad</div>
                                <div>ATR bajo = Menor volatilidad</div>
                              </div>
                            </div>
                          </Col>
                        </Row>
                      </Col>
                      
                      <Col span={24} style={{ marginTop: 12 }}>
                        <div style={{ 
                          background: '#fafafa',
                          padding: '12px',
                          borderRadius: '8px',
                          border: '1px solid #d9d9d9'
                        }}>
                          <div style={{ fontSize: '12px', color: '#666', marginBottom: 8 }}>
                            <strong>Visualización de Volatilidad:</strong>
                          </div>
                          <div style={{ 
                            position: 'relative',
                            height: '60px',
                            background: 'linear-gradient(to right, #52c41a 0%, #faad14 50%, #ff4d4f 100%)',
                            borderRadius: '4px',
                            border: '1px solid #d9d9d9'
                          }}>
                            <div style={{
                              position: 'absolute',
                              left: `${Math.min((currentATR / 6) * 100, 100)}%`,
                              top: '50%',
                              transform: 'translate(-50%, -50%)',
                              width: '8px',
                              height: '8px',
                              background: '#fff',
                              border: '2px solid #000',
                              borderRadius: '50%',
                              zIndex: 2
                            }} />
                            <div style={{
                              position: 'absolute',
                              left: '0',
                              right: '0',
                              top: '50%',
                              height: '1px',
                              background: '#fff',
                              opacity: 0.7
                            }} />
                          </div>
                          <div style={{ 
                            display: 'flex', 
                            justifyContent: 'space-between', 
                            fontSize: '10px', 
                            color: '#666',
                            marginTop: 4
                          }}>
                            <span>Baja</span>
                            <span>Moderada</span>
                            <span>Alta</span>
                          </div>
                        </div>
                      </Col>
                      
                      <Col span={24} style={{ marginTop: 12 }}>
                        <div style={{ fontSize: '12px', color: '#999' }}>
                          El ATR (Average True Range) mide la volatilidad del mercado. Un ATR alto indica mayor volatilidad 
                          y posibles oportunidades de trading, mientras que un ATR bajo sugiere un mercado más estable.
                        </div>
                      </Col>
                    </Row>
                  );
                })()}
              </div>
            ) : 
            indicator === 'sma' ? (
              <div>
                {(() => {
                  const smaData = indicators.sma;
                  if (!smaData) return <div>No hay datos de SMA disponibles</div>;
                  
                  // Obtener diferentes períodos de SMA si están disponibles
                  const sma20 = smaData.sma20?.[smaData.sma20.length - 1] || smaData[smaData.length - 1] || 0;
                  const sma50 = smaData.sma50?.[smaData.sma50.length - 1] || 0;
                  const sma200 = smaData.sma200?.[smaData.sma200.length - 1] || 0;
                  
                  // Calcular tendencia basada en SMA
                  let trend = 'neutral';
                  let trendColor = '#1677ff';
                  let trendText = 'Lateral';
                  let trendDescription = 'Mercado sin tendencia clara';
                  
                  if (sma20 > sma50 && sma50 > sma200) {
                    trend = 'bullish';
                    trendColor = '#52c41a';
                    trendText = 'Alcista';
                    trendDescription = 'Tendencia alcista fuerte';
                  } else if (sma20 < sma50 && sma50 < sma200) {
                    trend = 'bearish';
                    trendColor = '#ff4d4f';
                    trendText = 'Bajista';
                    trendDescription = 'Tendencia bajista fuerte';
                  } else if (sma20 > sma50) {
                    trend = 'weak_bullish';
                    trendColor = '#faad14';
                    trendText = 'Débil Alcista';
                    trendDescription = 'Tendencia alcista débil';
                  } else if (sma20 < sma50) {
                    trend = 'weak_bearish';
                    trendColor = '#fa8c16';
                    trendText = 'Débil Bajista';
                    trendDescription = 'Tendencia bajista débil';
                  }
                  
                  // Calcular distancia entre SMAs
                  const sma20_50_distance = sma50 > 0 ? ((sma20 - sma50) / sma50 * 100).toFixed(2) : 0;
                  const sma50_200_distance = sma200 > 0 ? ((sma50 - sma200) / sma200 * 100).toFixed(2) : 0;
                  
                  return (
                    <Row gutter={16}>
                      <Col xs={24} sm={8}>
                        <Statistic 
                          title="SMA 20" 
                          value={sma20.toFixed(2)} 
                          valueStyle={{ color: '#1677ff', fontSize: '18px' }} 
                        />
                      </Col>
                      <Col xs={24} sm={8}>
                        <Statistic 
                          title="SMA 50" 
                          value={sma50.toFixed(2)} 
                          valueStyle={{ color: '#52c41a', fontSize: '16px' }} 
                        />
                      </Col>
                      <Col xs={24} sm={8}>
                        <Statistic 
                          title="SMA 200" 
                          value={sma200.toFixed(2)} 
                          valueStyle={{ color: '#faad14', fontSize: '16px' }} 
                        />
                      </Col>
                      
                      <Col span={24} style={{ marginTop: 16 }}>
                        <div style={{ 
                          textAlign: 'center', 
                          padding: '12px', 
                          background: trendColor === '#52c41a' ? '#f6ffed' : 
                                     trendColor === '#ff4d4f' ? '#fff2f0' : 
                                     trendColor === '#faad14' ? '#fffbe6' : 
                                     trendColor === '#fa8c16' ? '#fff7e6' : '#f0f9ff', 
                          border: `1px solid ${trendColor}`, 
                          borderRadius: '8px' 
                        }}>
                          <div style={{ fontSize: '18px', fontWeight: 'bold', color: trendColor, marginBottom: 4 }}>
                            Tendencia: {trendText}
                          </div>
                          <div style={{ fontSize: '12px', color: '#666' }}>
                            {trendDescription}
                          </div>
                        </div>
                      </Col>
                      
                      <Col span={24} style={{ marginTop: 12 }}>
                        <Row gutter={16}>
                          <Col xs={24} sm={12}>
                            <div style={{ 
                              textAlign: 'center', 
                              padding: '12px', 
                              background: '#fafafa', 
                              border: '1px solid #d9d9d9', 
                              borderRadius: '8px' 
                            }}>
                              <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#666', marginBottom: 4 }}>
                                Distancia SMA 20-50
                              </div>
                              <div style={{ 
                                fontSize: '16px', 
                                fontWeight: 'bold', 
                                color: parseFloat(sma20_50_distance) > 0 ? '#52c41a' : '#ff4d4f' 
                              }}>
                                {sma20_50_distance > 0 ? '+' : ''}{sma20_50_distance}%
                              </div>
                            </div>
                          </Col>
                          <Col xs={24} sm={12}>
                            <div style={{ 
                              textAlign: 'center', 
                              padding: '12px', 
                              background: '#fafafa', 
                              border: '1px solid #d9d9d9', 
                              borderRadius: '8px' 
                            }}>
                              <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#666', marginBottom: 4 }}>
                                Distancia SMA 50-200
                              </div>
                              <div style={{ 
                                fontSize: '16px', 
                                fontWeight: 'bold', 
                                color: parseFloat(sma50_200_distance) > 0 ? '#52c41a' : '#ff4d4f' 
                              }}>
                                {sma50_200_distance > 0 ? '+' : ''}{sma50_200_distance}%
                              </div>
                            </div>
                          </Col>
                        </Row>
                      </Col>
                      
                      <Col span={24} style={{ marginTop: 12 }}>
                        <div style={{ 
                          position: 'relative', 
                          height: '80px', 
                          background: 'linear-gradient(to bottom, #ff4d4f 0%, #faad14 50%, #52c41a 100%)', 
                          borderRadius: '4px', 
                          border: '1px solid #d9d9d9' 
                        }}>
                          <div style={{ 
                            position: 'absolute', 
                            left: '20%', 
                            top: `${100 - (sma20 / (sma200 || 1) * 100)}%`, 
                            width: '60%', 
                            height: '2px', 
                            background: '#1677ff', 
                            border: '1px solid #000', 
                            zIndex: 2 
                          }} />
                          <div style={{ 
                            position: 'absolute', 
                            left: '20%', 
                            top: `${100 - (sma50 / (sma200 || 1) * 100)}%`, 
                            width: '60%', 
                            height: '2px', 
                            background: '#52c41a', 
                            border: '1px solid #000', 
                            zIndex: 2 
                          }} />
                          <div style={{ 
                            position: 'absolute', 
                            left: '20%', 
                            top: `${100 - (sma200 / (sma200 || 1) * 100)}%`, 
                            width: '60%', 
                            height: '2px', 
                            background: '#faad14', 
                            border: '1px solid #000', 
                            zIndex: 2 
                          }} />
                          <div style={{ 
                            position: 'absolute', 
                            left: '0', 
                            right: '0', 
                            top: '33%', 
                            height: '1px', 
                            background: '#fff', 
                            opacity: 0.7 
                          }} />
                          <div style={{ 
                            position: 'absolute', 
                            left: '0', 
                            right: '0', 
                            top: '66%', 
                            height: '1px', 
                            background: '#fff', 
                            opacity: 0.7 
                          }} />
                        </div>
                        <div style={{ 
                          display: 'flex', 
                          justifyContent: 'space-between', 
                          fontSize: '10px', 
                          color: '#666', 
                          marginTop: 4 
                        }}>
                          <span style={{ color: '#1677ff' }}>SMA 20</span>
                          <span style={{ color: '#52c41a' }}>SMA 50</span>
                          <span style={{ color: '#faad14' }}>SMA 200</span>
                        </div>
                      </Col>
                      
                      <Col span={24} style={{ marginTop: 12 }}>
                        <div style={{ fontSize: '12px', color: '#999' }}>
                          El SMA (Simple Moving Average) es un indicador de tendencia que suaviza los precios. 
                          Cuando SMA 20 > SMA 50 > SMA 200, indica tendencia alcista. 
                          Cuando SMA 20 < SMA 50 < SMA 200, indica tendencia bajista.
                        </div>
                      </Col>
                    </Row>
                  );
                })()}
              </div>
            ) : 
            indicator === 'ema' ? (
              <div>
                {(() => {
                  const emaData = indicators.ema;
                  if (!emaData) return <div>No hay datos de EMA disponibles</div>;
                  
                  // Obtener diferentes períodos de EMA si están disponibles
                  const ema12 = emaData.ema12?.[emaData.ema12.length - 1] || emaData[emaData.length - 1] || 0;
                  const ema26 = emaData.ema26?.[emaData.ema26.length - 1] || 0;
                  const ema50 = emaData.ema50?.[emaData.ema50.length - 1] || 0;
                  
                  // Calcular tendencia basada en EMA
                  let trend = 'neutral';
                  let trendColor = '#1677ff';
                  let trendText = 'Lateral';
                  let trendDescription = 'Mercado sin tendencia clara';
                  
                  if (ema12 > ema26 && ema26 > ema50) {
                    trend = 'bullish';
                    trendColor = '#52c41a';
                    trendText = 'Alcista';
                    trendDescription = 'Tendencia alcista fuerte';
                  } else if (ema12 < ema26 && ema26 < ema50) {
                    trend = 'bearish';
                    trendColor = '#ff4d4f';
                    trendText = 'Bajista';
                    trendDescription = 'Tendencia bajista fuerte';
                  } else if (ema12 > ema26) {
                    trend = 'weak_bullish';
                    trendColor = '#faad14';
                    trendText = 'Débil Alcista';
                    trendDescription = 'Tendencia alcista débil';
                  } else if (ema12 < ema26) {
                    trend = 'weak_bearish';
                    trendColor = '#fa8c16';
                    trendText = 'Débil Bajista';
                    trendDescription = 'Tendencia bajista débil';
                  }
                  
                  // Calcular distancia entre EMAs
                  const ema12_26_distance = ema26 > 0 ? ((ema12 - ema26) / ema26 * 100).toFixed(2) : 0;
                  const ema26_50_distance = ema50 > 0 ? ((ema26 - ema50) / ema50 * 100).toFixed(2) : 0;
                  
                  // Determinar velocidad de cambio (momentum)
                  const ema12_previous = emaData.ema12?.[emaData.ema12.length - 2] || emaData[emaData.length - 2] || ema12;
                  const ema12_momentum = ((ema12 - ema12_previous) / ema12_previous * 100).toFixed(2);
                  
                  return (
                    <Row gutter={16}>
                      <Col xs={24} sm={8}>
                        <Statistic 
                          title="EMA 12" 
                          value={ema12.toFixed(2)} 
                          valueStyle={{ color: '#1677ff', fontSize: '18px' }} 
                        />
                      </Col>
                      <Col xs={24} sm={8}>
                        <Statistic 
                          title="EMA 26" 
                          value={ema26.toFixed(2)} 
                          valueStyle={{ color: '#52c41a', fontSize: '16px' }} 
                        />
                      </Col>
                      <Col xs={24} sm={8}>
                        <Statistic 
                          title="EMA 50" 
                          value={ema50.toFixed(2)} 
                          valueStyle={{ color: '#faad14', fontSize: '16px' }} 
                        />
                      </Col>
                      
                      <Col span={24} style={{ marginTop: 16 }}>
                        <div style={{ 
                          textAlign: 'center', 
                          padding: '12px', 
                          background: trendColor === '#52c41a' ? '#f6ffed' : 
                                     trendColor === '#ff4d4f' ? '#fff2f0' : 
                                     trendColor === '#faad14' ? '#fffbe6' : 
                                     trendColor === '#fa8c16' ? '#fff7e6' : '#f0f9ff', 
                          border: `1px solid ${trendColor}`, 
                          borderRadius: '8px' 
                        }}>
                          <div style={{ fontSize: '18px', fontWeight: 'bold', color: trendColor, marginBottom: 4 }}>
                            Tendencia: {trendText}
                          </div>
                          <div style={{ fontSize: '12px', color: '#666' }}>
                            {trendDescription}
                          </div>
                        </div>
                      </Col>
                      
                      <Col span={24} style={{ marginTop: 12 }}>
                        <Row gutter={16}>
                          <Col xs={24} sm={8}>
                            <div style={{ 
                              textAlign: 'center', 
                              padding: '12px', 
                              background: '#fafafa', 
                              border: '1px solid #d9d9d9', 
                              borderRadius: '8px' 
                            }}>
                              <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#666', marginBottom: 4 }}>
                                Momentum EMA 12
                              </div>
                              <div style={{ 
                                fontSize: '16px', 
                                fontWeight: 'bold', 
                                color: parseFloat(ema12_momentum) > 0 ? '#52c41a' : '#ff4d4f' 
                              }}>
                                {ema12_momentum > 0 ? '+' : ''}{ema12_momentum}%
                              </div>
                            </div>
                          </Col>
                          <Col xs={24} sm={8}>
                            <div style={{ 
                              textAlign: 'center', 
                              padding: '12px', 
                              background: '#fafafa', 
                              border: '1px solid #d9d9d9', 
                              borderRadius: '8px' 
                            }}>
                              <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#666', marginBottom: 4 }}>
                                Distancia EMA 12-26
                              </div>
                              <div style={{ 
                                fontSize: '16px', 
                                fontWeight: 'bold', 
                                color: parseFloat(ema12_26_distance) > 0 ? '#52c41a' : '#ff4d4f' 
                              }}>
                                {ema12_26_distance > 0 ? '+' : ''}{ema12_26_distance}%
                              </div>
                            </div>
                          </Col>
                          <Col xs={24} sm={8}>
                            <div style={{ 
                              textAlign: 'center', 
                              padding: '12px', 
                              background: '#fafafa', 
                              border: '1px solid #d9d9d9', 
                              borderRadius: '8px' 
                            }}>
                              <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#666', marginBottom: 4 }}>
                                Distancia EMA 26-50
                              </div>
                              <div style={{ 
                                fontSize: '16px', 
                                fontWeight: 'bold', 
                                color: parseFloat(ema26_50_distance) > 0 ? '#52c41a' : '#ff4d4f' 
                              }}>
                                {ema26_50_distance > 0 ? '+' : ''}{ema26_50_distance}%
                              </div>
                            </div>
                          </Col>
                        </Row>
                      </Col>
                      
                      <Col span={24} style={{ marginTop: 12 }}>
                        <div style={{ 
                          position: 'relative', 
                          height: '80px', 
                          background: 'linear-gradient(to bottom, #ff4d4f 0%, #faad14 50%, #52c41a 100%)', 
                          borderRadius: '4px', 
                          border: '1px solid #d9d9d9' 
                        }}>
                          <div style={{ 
                            position: 'absolute', 
                            left: '20%', 
                            top: `${100 - (ema12 / (ema50 || 1) * 100)}%`, 
                            width: '60%', 
                            height: '2px', 
                            background: '#1677ff', 
                            border: '1px solid #000', 
                            zIndex: 2 
                          }} />
                          <div style={{ 
                            position: 'absolute', 
                            left: '20%', 
                            top: `${100 - (ema26 / (ema50 || 1) * 100)}%`, 
                            width: '60%', 
                            height: '2px', 
                            background: '#52c41a', 
                            border: '1px solid #000', 
                            zIndex: 2 
                          }} />
                          <div style={{ 
                            position: 'absolute', 
                            left: '20%', 
                            top: `${100 - (ema50 / (ema50 || 1) * 100)}%`, 
                            width: '60%', 
                            height: '2px', 
                            background: '#faad14', 
                            border: '1px solid #000', 
                            zIndex: 2 
                          }} />
                          <div style={{ 
                            position: 'absolute', 
                            left: '0', 
                            right: '0', 
                            top: '33%', 
                            height: '1px', 
                            background: '#fff', 
                            opacity: 0.7 
                          }} />
                          <div style={{ 
                            position: 'absolute', 
                            left: '0', 
                            right: '0', 
                            top: '66%', 
                            height: '1px', 
                            background: '#fff', 
                            opacity: 0.7 
                          }} />
                        </div>
                        <div style={{ 
                          display: 'flex', 
                          justifyContent: 'space-between', 
                          fontSize: '10px', 
                          color: '#666', 
                          marginTop: 4 
                        }}>
                          <span style={{ color: '#1677ff' }}>EMA 12</span>
                          <span style={{ color: '#52c41a' }}>EMA 26</span>
                          <span style={{ color: '#faad14' }}>EMA 50</span>
                        </div>
                      </Col>
                      
                      <Col span={24} style={{ marginTop: 12 }}>
                        <div style={{ fontSize: '12px', color: '#999' }}>
                          El EMA (Exponential Moving Average) es un indicador de tendencia que da más peso a los precios recientes. 
                          Es más sensible que el SMA y responde más rápido a los cambios de precio. 
                          Cuando EMA 12 > EMA 26 > EMA 50, indica tendencia alcista.
                        </div>
                      </Col>
                    </Row>
                  );
                })()}
              </div>
            ) : 
            <div>Contenido del indicador {indicator}</div>
          ) : (
            // Para indicadores no implementados, mostrar card vacía
            <div style={{ 
              textAlign: 'center', 
              color: '#999', 
              padding: '40px 20px',
              background: '#fafafa',
              borderRadius: '8px',
              border: '2px dashed #d9d9d9'
            }}>
              <div style={{ fontSize: '48px', marginBottom: 16, opacity: 0.5 }}>
                {config.icon}
              </div>
              <div style={{ fontSize: '16px', marginBottom: 8, color: '#666' }}>
                Indicador en desarrollo
              </div>
              <div style={{ fontSize: '12px', color: '#999' }}>
                Este indicador estará disponible próximamente
              </div>
            </div>
          )}
        </Card>
      );
    });
  };

  // Función para mostrar todos los indicadores disponibles (card informativa)
  const renderAvailableIndicatorsCard = () => {
    const indicators = indicatorsData?.indicators || indicatorsData;
    const availableIndicators = Object.keys(indicators || {});
    
    if (availableIndicators.length === 0) {
      return null;
    }
    
    const implementedIndicators = ['adx', 'rsi', 'macd', 'bollinger', 'stochastic', 'atr', 'sma', 'ema'];
    const implementedCount = availableIndicators.filter(ind => implementedIndicators.includes(ind)).length;
    
    return (
      <Card title="📊 Resumen de Indicadores" size="small" style={{ marginBottom: 16 }}>
        <div style={{ marginBottom: 12 }}>
          <Text strong>Estado de implementación:</Text>
        </div>
        
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <div>
            <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#1677ff' }}>
              {implementedCount}/{availableIndicators.length}
            </div>
            <div style={{ fontSize: '12px', color: '#666' }}>Indicadores implementados</div>
          </div>
          
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '16px', fontWeight: 'bold', color: '#52c41a' }}>
              {Math.round((implementedCount / availableIndicators.length) * 100)}%
            </div>
            <div style={{ fontSize: '12px', color: '#666' }}>Completado</div>
          </div>
        </div>
        
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {availableIndicators.map(indicator => {
            const isImplemented = implementedIndicators.includes(indicator);
            
            return (
              <Tag 
                key={indicator} 
                color={isImplemented ? 'green' : 'default'}
                style={{ marginBottom: 4 }}
              >
                {indicator.toUpperCase()}
                {isImplemented && ' ✓'}
              </Tag>
            );
          })}
        </div>
        
        <div style={{ fontSize: '12px', color: '#999', marginTop: 12 }}>
          ✓ = Implementado | Los demás indicadores estarán disponibles próximamente
        </div>
      </Card>
    );
  };

  const renderAnalysisResults = () => {
    if (!analysisData) return null;

    const { data } = analysisData;
    const {
      symbol,
      timeframe,
      score,
      technical_score,
      fundamental_score,
      trend_score,
      momentum_score,
      volatility_score,
      volume_score,
      suggested_operation,
      explanation
    } = data;

    // Función para obtener color basado en score
    const getScoreColor = (score) => {
      if (score >= 7) return '#52c41a'; // Verde
      if (score >= 5) return '#1677ff'; // Azul
      if (score >= 3) return '#faad14'; // Amarillo
      return '#ff4d4f'; // Rojo
    };

    // Función para obtener color de operación sugerida
    const getOperationColor = (operation) => {
      switch(operation?.toLowerCase()) {
        case 'compra':
        case 'comprar': 
          return 'green';
        case 'venta':
        case 'vender': 
          return 'red';
        case 'mantener': 
        case 'hold':
          return 'blue';
        default: 
          return 'default';
      }
    };
    
    // Función para obtener icono de operación
    const getOperationIcon = (operation) => {
      switch(operation?.toLowerCase()) {
        case 'compra':
        case 'comprar': 
          return <RiseOutlined />;
        case 'venta':
        case 'vender': 
          return <FallOutlined />;
        case 'mantener':
        case 'hold':
          return <LineChartOutlined />;
        default: 
          return <InfoCircleOutlined />;
      }
    };

    return (
      <Card 
        title={
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span>
              <StockOutlined style={{ marginRight: 8 }} />
              Analysis Results: {symbol}
            </span>
            <Tag color="blue">{timeframe}</Tag>
          </div>
        } 
        style={{ marginTop: 0 }}
        extra={
          <Button 
            type="link" 
            onClick={() => setAnalysisData(null)}
            style={{ padding: 0 }}
          >
            Cerrar
          </Button>
        }
      >
        <Tabs defaultActiveKey="overview">
          <TabPane tab="Resumen" key="overview">
            {/* Puntuación principal y operación sugerida */}
            <Row gutter={[24, 24]} style={{ marginBottom: 24 }}>
              <Col xs={24} lg={12}>
                <Card 
                  style={{ 
                    textAlign: 'center',
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    color: 'white',
                    border: 'none'
                  }}
                >
                  <div style={{ padding: '20px 0' }}>
                    <div style={{ fontSize: '48px', fontWeight: 'bold', marginBottom: 8 }}>
                      {score?.toFixed(1) || '0.0'}
                    </div>
                    <div style={{ fontSize: '18px', opacity: 0.9 }}>
                      Puntuación General / 10
                    </div>
                  </div>
                </Card>
              </Col>
              
              <Col xs={24} lg={12}>
                <Card style={{ textAlign: 'center', height: '100%' }}>
                  <div style={{ padding: '20px 0' }}>
                    <div style={{ fontSize: '18px', marginBottom: 16, color: '#666' }}>
                      Operación Sugerida
                    </div>
                    <Tag 
                      color={getOperationColor(suggested_operation)} 
                      style={{ 
                        fontSize: '24px', 
                        padding: '12px 24px',
                        borderRadius: '8px',
                        fontWeight: 'bold'
                      }}
                    >
                      {getOperationIcon(suggested_operation)}
                      <span style={{ marginLeft: 8 }}>
                        {suggested_operation || 'N/A'}
                      </span>
                    </Tag>
                  </div>
                </Card>
              </Col>
            </Row>
            
            {/* Puntuaciones individuales */}
            <Row gutter={[16, 16]}>
              <Col xs={12} md={8} lg={4}>
                <Card size="small">
                  <Statistic
                    title="Técnico"
                    value={technical_score?.toFixed(1) || 0}
                    suffix="/ 10"
                    valueStyle={{ 
                      color: getScoreColor(technical_score),
                      fontSize: '20px'
                    }}
                    prefix={<LineChartOutlined />}
                  />
                </Card>
              </Col>
              
              <Col xs={12} md={8} lg={4}>
                <Card size="small">
                  <Statistic
                    title="Fundamental"
                    value={fundamental_score?.toFixed(1) || 0}
                    suffix="/ 10"
                    valueStyle={{ 
                      color: getScoreColor(fundamental_score),
                      fontSize: '20px'
                    }}
                    prefix={<InfoCircleOutlined />}
                  />
                </Card>
              </Col>
              
              <Col xs={12} md={8} lg={4}>
                <Card size="small">
                  <Statistic
                    title="Tendencia"
                    value={trend_score?.toFixed(1) || 0}
                    suffix="/ 10"
                    valueStyle={{ 
                      color: getScoreColor(trend_score),
                      fontSize: '20px'
                    }}
                    prefix={trend_score > 5 ? <RiseOutlined /> : <FallOutlined />}
                  />
                </Card>
              </Col>
              
              <Col xs={12} md={8} lg={4}>
                <Card size="small">
                  <Statistic
                    title="Momentum"
                    value={momentum_score?.toFixed(1) || 0}
                    suffix="/ 10"
                    valueStyle={{ 
                      color: getScoreColor(momentum_score),
                      fontSize: '20px'
                    }}
                    prefix={<StockOutlined />}
                  />
                </Card>
              </Col>
              
              <Col xs={12} md={8} lg={4}>
                <Card size="small">
                  <Statistic
                    title="Volatilidad"
                    value={volatility_score?.toFixed(1) || 0}
                    suffix="/ 10"
                    valueStyle={{ 
                      color: getScoreColor(volatility_score),
                      fontSize: '20px'
                    }}
                    prefix={<BarChartOutlined />}
                  />
                </Card>
              </Col>
              
              <Col xs={12} md={8} lg={4}>
                <Card size="small">
                  <Statistic
                    title="Volumen"
                    value={volume_score?.toFixed(1) || 0}
                    suffix="/ 10"
                    valueStyle={{ 
                      color: getScoreColor(volume_score),
                      fontSize: '20px'
                    }}
                    prefix={<BarChartOutlined />}
                  />
                </Card>
              </Col>
            </Row>
            
            {/* Explicación */}
            {explanation && (
              <Card title="Análisis" style={{ marginTop: 16 }}>
                <Paragraph>{explanation}</Paragraph>
              </Card>
            )}
          </TabPane>
          
          <TabPane tab="Análisis Detallado" key="detailed">
            <Row gutter={[16, 16]}>
              {/* Análisis Técnico */}
              <Col xs={24} md={12} lg={8}>
                <Card>
                  <Statistic
                    title="Análisis Técnico"
                    value={technical_score?.toFixed(2) || 0}
                    suffix="/ 10"
                    precision={2}
                    valueStyle={{ color: getScoreColor(technical_score) }}
                    prefix={<LineChartOutlined />}
                  />
                </Card>
              </Col>
              
              {/* Análisis Fundamental */}
              <Col xs={24} md={12} lg={8}>
                <Card>
                  <Statistic
                    title="Análisis Fundamental"
                    value={fundamental_score?.toFixed(2) || 0}
                    suffix="/ 10"
                    precision={2}
                    valueStyle={{ color: getScoreColor(fundamental_score) }}
                    prefix={<InfoCircleOutlined />}
                  />
                </Card>
              </Col>
              
              {/* Tendencia */}
              <Col xs={24} md={12} lg={8}>
                <Card>
                  <Statistic
                    title="Tendencia"
                    value={trend_score?.toFixed(2) || 0}
                    suffix="/ 10"
                    precision={2}
                    valueStyle={{ color: getScoreColor(trend_score) }}
                    prefix={trend_score > 5 ? <RiseOutlined /> : <FallOutlined />}
                  />
                </Card>
              </Col>
              
              {/* Momentum */}
              <Col xs={24} md={12} lg={8}>
                <Card>
                  <Statistic
                    title="Momentum"
                    value={momentum_score?.toFixed(2) || 0}
                    suffix="/ 10"
                    precision={2}
                    valueStyle={{ color: getScoreColor(momentum_score) }}
                    prefix={<StockOutlined />}
                  />
                </Card>
              </Col>
              
              {/* Volatilidad */}
              <Col xs={24} md={12} lg={8}>
                <Card>
                  <Statistic
                    title="Volatilidad"
                    value={volatility_score?.toFixed(2) || 0}
                    suffix="/ 10"
                    precision={2}
                    valueStyle={{ color: getScoreColor(volatility_score) }}
                    prefix={<BarChartOutlined />}
                  />
                </Card>
              </Col>
              
              {/* Volumen */}
              <Col xs={24} md={12} lg={8}>
                <Card>
                  <Statistic
                    title="Volumen"
                    value={volume_score?.toFixed(2) || 0}
                    suffix="/ 10"
                    precision={2}
                    valueStyle={{ color: getScoreColor(volume_score) }}
                    prefix={<BarChartOutlined />}
                  />
                </Card>
              </Col>
            </Row>
          </TabPane>
          
          <TabPane tab="Visualización" key="chart">
            <Row gutter={[16, 16]}>
              <Col span={24}>
                <Card title="Distribución de Puntuaciones">
                  <Row gutter={16}>
                    <Col span={12}>
                      <div style={{ marginBottom: 16 }}>
                        <Text>Técnico: {technical_score?.toFixed(2) || 0}/10</Text>
                        <Progress 
                          percent={(technical_score || 0) * 10} 
                          strokeColor={getScoreColor(technical_score)}
                          showInfo={false}
                        />
                      </div>
                      <div style={{ marginBottom: 16 }}>
                        <Text>Fundamental: {fundamental_score?.toFixed(2) || 0}/10</Text>
                        <Progress 
                          percent={(fundamental_score || 0) * 10} 
                          strokeColor={getScoreColor(fundamental_score)}
                          showInfo={false}
                        />
                      </div>
                      <div style={{ marginBottom: 16 }}>
                        <Text>Tendencia: {trend_score?.toFixed(2) || 0}/10</Text>
                        <Progress 
                          percent={(trend_score || 0) * 10} 
                          strokeColor={getScoreColor(trend_score)}
                          showInfo={false}
                        />
                      </div>
                    </Col>
                    <Col span={12}>
                      <div style={{ marginBottom: 16 }}>
                        <Text>Momentum: {momentum_score?.toFixed(2) || 0}/10</Text>
                        <Progress 
                          percent={(momentum_score || 0) * 10} 
                          strokeColor={getScoreColor(momentum_score)}
                          showInfo={false}
                        />
                      </div>
                      <div style={{ marginBottom: 16 }}>
                        <Text>Volatilidad: {volatility_score?.toFixed(2) || 0}/10</Text>
                        <Progress 
                          percent={(volatility_score || 0) * 10} 
                          strokeColor={getScoreColor(volatility_score)}
                          showInfo={false}
                        />
                      </div>
                      <div style={{ marginBottom: 16 }}>
                        <Text>Volumen: {volume_score?.toFixed(2) || 0}/10</Text>
                        <Progress 
                          percent={(volume_score || 0) * 10} 
                          strokeColor={getScoreColor(volume_score)}
                          showInfo={false}
                        />
                      </div>
                    </Col>
                  </Row>
                </Card>
              </Col>
            </Row>
          </TabPane>
          
          <TabPane tab={<span><ClockCircleOutlined /> Multi-Temporal</span>} key="multitemporal">
            <MultiTemporalAnalysis symbol={symbol} />
          </TabPane>
        </Tabs>
      </Card>
    );
  };

  return (
    <div className="asset-analysis-content">
      {/* Banner informativo - Solo se muestra en modo demo */}
      {isDemoMode && (
        <Alert
          message="Modo de Demostración"
          description="Los datos mostrados son simulados para propósitos de demostración. En producción se conectaría con fuentes de datos reales."
          type="info"
          showIcon
          closable
          style={{ marginBottom: 24 }}
          icon={<InfoCircleOutlined />}
        />
      )}
      
      {/* Banner de modo real - Solo se muestra cuando no está en demo */}
      {!isDemoMode && apiStatus && (
        <Alert
          message="Modo de Producción"
          description="Conectado a fuentes de datos reales. Los análisis y indicadores provienen del API de inBestia."
          type="success"
          showIcon
          closable
          style={{ marginBottom: 24 }}
          icon={<InfoCircleOutlined />}
        />
      )}
      
      {/* Formulario de Búsqueda */}
      <Card title="Análisis de Activos" style={{ marginBottom: 24 }}>
        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          <Paragraph>
            Ingresa el símbolo de cualquier activo para obtener un análisis técnico y fundamental detallado.
          </Paragraph>
          
          <Row gutter={16} align="middle">
            <Col flex="auto">
              <Input
                size="large"
                placeholder="Ingresa símbolo (ej: YPF, AAPL, MSFT)"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onPressEnter={handleSearch}
                prefix={<StockOutlined />}
              />
            </Col>
            <Col>
              <Select
                size="large"
                value={timeframe}
                onChange={setTimeframe}
                style={{ width: 120 }}
              >
                <Option value="1m">1 Minuto</Option>
                <Option value="5m">5 Minutos</Option>
                <Option value="15m">15 Minutos</Option>
                <Option value="1h">1 Hora</Option>
                <Option value="4h">4 Horas</Option>
                <Option value="1d">Diario</Option>
                <Option value="1w">Semanal</Option>
                <Option value="1M">Mensual</Option>
              </Select>
            </Col>
            <Col>
              <Button
                type="primary"
                size="large"
                icon={<SearchOutlined />}
                onClick={handleSearch}
                loading={loading}
                disabled={!searchQuery.trim()}
              >
                Analizar
              </Button>
            </Col>
          </Row>
        </Space>
      </Card>

      {/* Resultados del Análisis - Directamente debajo del formulario */}
      <Spin spinning={loading}>
        {renderAnalysisResults()}
        
        {/* Indicadores Técnicos */}
        {indicatorsData && (
          <div style={{ marginTop: 24 }}>
            <Title level={4} style={{ marginBottom: 16 }}>Indicadores Técnicos</Title>
            
            {/* Card de resumen */}
            {renderAvailableIndicatorsCard()}
            
            {/* Cards individuales de indicadores */}
            {renderIndicatorCards()}
          </div>
        )}
      </Spin>

      {/* 
      Featured Assets - Comentado por ahora
      {data?.featured_assets && !analysisData && (
        <Card title="Activos Destacados" style={{ marginTop: 24 }}>
          <Paragraph type="secondary">
            Selecciona uno de estos activos para ver un análisis rápido:
          </Paragraph>
          <Table
            columns={featuredColumns}
            dataSource={data.featured_assets}
            rowKey="symbol"
            pagination={false}
            size="small"
          />
        </Card>
      )}
      */}
    </div>
  );
};

// Mount the component when the document is ready
document.addEventListener('DOMContentLoaded', () => {
  const container = document.getElementById('asset-analysis-root');
  
  if (container) {
    const root = createRoot(container);
    
    // Get initial data from the container
    let initialData = null;
    try {
      const dataAttribute = container.getAttribute('data-initial-data');
      if (dataAttribute) {
        initialData = JSON.parse(dataAttribute);
      }
    } catch (error) {
      console.error('Error parsing initial data:', error);
    }
    
    // Get the theme from the body class
    const isDarkMode = document.body.classList.contains('dark-theme');
    
    root.render(
      <ConfigProvider
        theme={{
          algorithm: isDarkMode ? theme.darkAlgorithm : theme.defaultAlgorithm,
          token: {
            colorPrimary: '#1677ff',
            borderRadius: 6,
          },
        }}
      >
        <AssetAnalysis initialData={initialData} />
      </ConfigProvider>
    );
  }
});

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
  
  // Función para mostrar todos los indicadores disponibles
  const renderAvailableIndicatorsCard = () => {
    const indicators = indicatorsData?.indicators || indicatorsData;
    const availableIndicators = Object.keys(indicators || {});
    
    if (availableIndicators.length === 0) {
      return null;
    }
    
    return (
      <Card title="📊 Indicadores Disponibles" size="small" style={{ marginBottom: 16 }}>
        <div style={{ marginBottom: 12 }}>
          <Text strong>Indicadores recibidos de la API:</Text>
        </div>
        
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {availableIndicators.map(indicator => {
            const hasImplementation = indicator === 'adx'; // Solo ADX implementado por ahora
            
            return (
              <Tag 
                key={indicator} 
                color={hasImplementation ? 'green' : 'default'}
                style={{ marginBottom: 4 }}
              >
                {indicator.toUpperCase()}
                {hasImplementation && ' ✓'}
              </Tag>
            );
          })}
        </div>
        
        <div style={{ fontSize: '12px', color: '#999', marginTop: 12 }}>
          ✓ = Implementado | Los demás indicadores estarán disponibles próximamente
        </div>
        
        {!availableIndicators.includes('rsi') && (
          <div style={{ 
            marginTop: 12, 
            padding: 8, 
            background: '#fff7e6', 
            border: '1px solid #ffd591',
            borderRadius: 4
          }}>
            <Text strong style={{ color: '#d48806' }}>Nota:</Text>
            <div style={{ fontSize: '12px', color: '#d48806', marginTop: 2 }}>
              El RSI no está incluido en la respuesta de la API. Verifica la configuración del backend.
            </div>
          </div>
        )}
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
            

            
            {renderRSICard()}
            {renderADXCard()}
            {renderAvailableIndicatorsCard()}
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

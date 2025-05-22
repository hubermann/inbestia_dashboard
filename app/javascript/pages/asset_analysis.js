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
  InfoCircleOutlined
} from '@ant-design/icons';

const { Title, Text, Paragraph } = Typography;
const { TabPane } = Tabs;
const { Option } = Select;

const AssetAnalysis = ({ initialData }) => {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(initialData || null);
  const [selectedAsset, setSelectedAsset] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [timeframe, setTimeframe] = useState('1h');
  const [analysisData, setAnalysisData] = useState(null);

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

      const result = await response.json();
      
      if (result.success) {
        setAnalysisData(result);
        message.success(`Analysis completed for ${symbol}`);
      } else {
        message.error(result.error || 'Failed to analyze asset');
      }
    } catch (error) {
      console.error('Error analyzing asset:', error);
      message.error('Failed to analyze asset');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    if (searchQuery.trim()) {
      analyzeAsset(searchQuery.trim().toUpperCase());
    }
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
        </Tabs>
      </Card>
    );
  };

  return (
    <div className="asset-analysis-content">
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

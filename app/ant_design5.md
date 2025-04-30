import React, { useState, useEffect } from 'react';
import { 
  Card, 
  Row, 
  Col, 
  Tabs, 
  Table, 
  Typography, 
  Select, 
  Button, 
  Space, 
  Tag, 
  Tooltip,
  Statistic,
  Divider,
  List,
  Avatar,
  Badge,
  Progress,
  Radio
} from 'antd';
import {
  ArrowUpOutlined,
  ArrowDownOutlined,
  LineChartOutlined,
  DashboardOutlined,
  CompareOutlined,
  StarOutlined,
  StarFilled,
  InfoCircleOutlined,
  AreaChartOutlined,
  RiseOutlined,
  FallOutlined,
  DollarOutlined,
  ReloadOutlined
} from '@ant-design/icons';
import { Radar, Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  RadialLinearScale,
  PointElement,
  LineElement,
  CategoryScale,
  LinearScale,
  Filler,
  Title,
  Tooltip as ChartTooltip,
  Legend,
} from 'chart.js';

// Registrar componentes de Chart.js
ChartJS.register(
  RadialLinearScale,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler,
  Title,
  ChartTooltip,
  Legend
);

const { Title, Text, Paragraph } = Typography;
const { TabPane } = Tabs;
const { Option } = Select;

// Datos de ejemplo para los activos
const assets = [
  {
    id: 1,
    symbol: 'AAPL',
    name: 'Apple Inc.',
    price: 173.42,
    change: 2.35,
    changePercent: 1.37,
    score: 87.4,
    momentum: 82,
    trend: 91,
    volatility: 75,
    liquidity: 95,
    fundamentals: 89,
    favored: true
  },
  {
    id: 2,
    symbol: 'MSFT',
    name: 'Microsoft Corporation',
    price: 345.67,
    change: -1.28,
    changePercent: -0.37,
    score: 85.2,
    momentum: 78,
    trend: 88,
    volatility: 82,
    liquidity: 92,
    fundamentals: 86,
    favored: false
  },
  {
    id: 3,
    symbol: 'GOOG',
    name: 'Alphabet Inc.',
    price: 132.89,
    change: 0.67,
    changePercent: 0.51,
    score: 82.7,
    momentum: 75,
    trend: 83,
    volatility: 79,
    liquidity: 90,
    fundamentals: 87,
    favored: false
  },
  {
    id: 4,
    symbol: 'AMZN',
    name: 'Amazon.com Inc.',
    price: 142.56,
    change: 3.12,
    changePercent: 2.24,
    score: 84.5,
    momentum: 89,
    trend: 85,
    volatility: 77,
    liquidity: 89,
    fundamentals: 82,
    favored: true
  },
  {
    id: 5,
    symbol: 'META',
    name: 'Meta Platforms Inc.',
    price: 325.78,
    change: -0.98,
    changePercent: -0.30,
    score: 78.9,
    momentum: 72,
    trend: 76,
    volatility: 81,
    liquidity: 87,
    fundamentals: 79,
    favored: false
  },
  {
    id: 6,
    symbol: 'TSLA',
    name: 'Tesla Inc.',
    price: 178.32,
    change: 4.65,
    changePercent: 2.68,
    score: 81.2,
    momentum: 86,
    trend: 79,
    volatility: 92,
    liquidity: 85,
    fundamentals: 75,
    favored: true
  }
];

// Generar datos históricos de puntuación para un activo
const generateScoreHistory = (baseScore, days = 30) => {
  const dates = Array.from({ length: days }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (days - i));
    return date.toISOString().split('T')[0];
  });

  let score = baseScore - 10 + Math.random() * 5;
  const scores = [];

  for (let i = 0; i < days; i++) {
    // Añadir algo de variabilidad pero con tendencia general
    const change = (Math.random() - 0.5) * 3;
    score += change;
    
    // Mantener score en rango razonable
    if (score > 95) score = 95;
    if (score < 60) score = 60;
    
    scores.push(score);
  }

  return {
    labels: dates,
    datasets: [
      {
        label: 'Puntuación inBestia',
        data: scores,
        borderColor: 'rgba(75, 192, 192, 1)',
        backgroundColor: 'rgba(75, 192, 192, 0.2)',
        tension: 0.3,
        fill: true,
      },
    ],
  };
};

// Componente para el panel de Vista Rápida
const QuickView = () => {
  const [sortOrder, setSortOrder] = useState('score');
  
  // Ordenar activos según el criterio seleccionado
  const sortedAssets = [...assets].sort((a, b) => {
    if (sortOrder === 'score') return b.score - a.score;
    if (sortOrder === 'momentum') return b.momentum - a.momentum;
    if (sortOrder === 'change') return b.changePercent - a.changePercent;
    return 0;
  });

  return (
    <div>
      <Space style={{ marginBottom: 20 }}>
        <Radio.Group 
          value={sortOrder} 
          onChange={(e) => setSortOrder(e.target.value)}
          buttonStyle="solid"
        >
          <Radio.Button value="score">Puntuación</Radio.Button>
          <Radio.Button value="momentum">Momentum</Radio.Button>
          <Radio.Button value="change">% Cambio</Radio.Button>
        </Radio.Group>
        <Button type="primary" icon={<ReloadOutlined />}>Actualizar</Button>
      </Space>

      <List
        grid={{ gutter: 16, xs: 1, sm: 2, md: 2, lg: 3, xl: 3, xxl: 3 }}
        dataSource={sortedAssets}
        renderItem={(item) => (
          <List.Item>
            <Card 
              title={
                <Space>
                  {item.favored && <StarFilled style={{ color: '#faad14' }} />}
                  <span>{item.symbol}</span>
                  <Tag color="blue">{item.name}</Tag>
                </Space>
              }
              extra={
                <Tooltip title="Añadir a favoritos">
                  {item.favored ? 
                    <Button icon={<StarFilled />} type="text" style={{ color: '#faad14' }} /> : 
                    <Button icon={<StarOutlined />} type="text" />
                  }
                </Tooltip>
              }
            >
              <Space direction="vertical" style={{ width: '100%' }}>
                <Row>
                  <Col span={12}>
                    <Statistic 
                      title="Precio" 
                      value={item.price} 
                      precision={2}
                      prefix={<DollarOutlined />} 
                    />
                  </Col>
                  <Col span={12}>
                    <Statistic 
                      title="Cambio %" 
                      value={item.changePercent} 
                      precision={2}
                      valueStyle={{ color: item.changePercent >= 0 ? '#3f8600' : '#cf1322' }}
                      prefix={item.changePercent >= 0 ? <ArrowUpOutlined /> : <ArrowDownOutlined />}
                      suffix="%" 
                    />
                  </Col>
                </Row>
                <Divider style={{ margin: '12px 0' }} />
                <Row>
                  <Col span={24}>
                    <Title level={4} style={{ margin: 0 }}>Puntuación inBestia</Title>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      <Progress 
                        percent={item.score} 
                        status={item.score >= 80 ? 'success' : item.score >= 70 ? 'normal' : 'exception'} 
                        size="small"
                        style={{ flex: 1, marginRight: 12 }}
                      />
                      <Text strong style={{ fontSize: 18 }}>{item.score}</Text>
                    </div>
                  </Col>
                </Row>
                <Space split={<Divider type="vertical" />} style={{ marginTop: 12 }}>
                  <Statistic title="Mom." value={item.momentum} suffix="/100" valueStyle={{ fontSize: '14px' }} />
                  <Statistic title="Tend." value={item.trend} suffix="/100" valueStyle={{ fontSize: '14px' }} />
                  <Statistic title="Vol." value={item.volatility} suffix="/100" valueStyle={{ fontSize: '14px' }} />
                </Space>
              </Space>
            </Card>
          </List.Item>
        )}
      />
    </div>
  );
};

// Componente para la comparación de activos
const AssetComparison = () => {
  const [selectedAssets, setSelectedAssets] = useState(['AAPL', 'MSFT']);
  
  // Filtrar activos seleccionados
  const filteredAssets = assets.filter(asset => selectedAssets.includes(asset.symbol));
  
  // Configurar datos para el gráfico de radar
  const radarData = {
    labels: ['Momentum', 'Tendencia', 'Volatilidad', 'Liquidez', 'Fundamentales'],
    datasets: filteredAssets.map((asset, index) => {
      // Rotar colores
      const colors = [
        { border: 'rgba(255, 99, 132, 1)', background: 'rgba(255, 99, 132, 0.2)' },
        { border: 'rgba(54, 162, 235, 1)', background: 'rgba(54, 162, 235, 0.2)' },
        { border: 'rgba(255, 206, 86, 1)', background: 'rgba(255, 206, 86, 0.2)' },
        { border: 'rgba(75, 192, 192, 1)', background: 'rgba(75, 192, 192, 0.2)' },
      ];
      
      const colorIndex = index % colors.length;
      
      return {
        label: asset.symbol,
        data: [asset.momentum, asset.trend, asset.volatility, asset.liquidity, asset.fundamentals],
        borderColor: colors[colorIndex].border,
        backgroundColor: colors[colorIndex].background,
        borderWidth: 2,
      };
    }),
  };

  // Tabla comparativa de métricas
  const columns = [
    {
      title: 'Métrica',
      dataIndex: 'metric',
      key: 'metric',
    },
    ...filteredAssets.map(asset => ({
      title: asset.symbol,
      dataIndex: asset.symbol,
      key: asset.symbol,
    })),
  ];

  const tableData = [
    {
      key: '1',
      metric: 'Puntuación inBestia',
      ...Object.fromEntries(filteredAssets.map(asset => [asset.symbol, asset.score])),
    },
    {
      key: '2',
      metric: 'Precio Actual',
      ...Object.fromEntries(filteredAssets.map(asset => [asset.symbol, `${asset.price}`])),
    },
    {
      key: '3',
      metric: 'Cambio %',
      ...Object.fromEntries(filteredAssets.map(asset => [
        asset.symbol, 
        <Text style={{ color: asset.changePercent >= 0 ? '#3f8600' : '#cf1322' }}>
          {asset.changePercent >= 0 ? '+' : ''}{asset.changePercent}%
        </Text>
      ])),
    },
    {
      key: '4',
      metric: 'Momentum',
      ...Object.fromEntries(filteredAssets.map(asset => [asset.symbol, asset.momentum])),
    },
    {
      key: '5',
      metric: 'Tendencia',
      ...Object.fromEntries(filteredAssets.map(asset => [asset.symbol, asset.trend])),
    },
    {
      key: '6',
      metric: 'Volatilidad',
      ...Object.fromEntries(filteredAssets.map(asset => [asset.symbol, asset.volatility])),
    },
    {
      key: '7',
      metric: 'Liquidez',
      ...Object.fromEntries(filteredAssets.map(asset => [asset.symbol, asset.liquidity])),
    },
    {
      key: '8',
      metric: 'Fundamentales',
      ...Object.fromEntries(filteredAssets.map(asset => [asset.symbol, asset.fundamentals])),
    },
  ];

  return (
    <div>
      <Space style={{ marginBottom: 20 }}>
        <Select
          mode="multiple"
          style={{ width: 300 }}
          placeholder="Seleccionar activos para comparar"
          value={selectedAssets}
          onChange={setSelectedAssets}
          optionLabelProp="label"
          maxTagCount={5}
        >
          {assets.map(asset => (
            <Option key={asset.symbol} value={asset.symbol} label={asset.symbol}>
              <Space>
                <span>{asset.symbol}</span>
                <Tag>{asset.name}</Tag>
              </Space>
            </Option>
          ))}
        </Select>
        <Button type="primary" icon={<CompareOutlined />}>Comparar</Button>
      </Space>

      <Row gutter={[16, 16]}>
        <Col span={12}>
          <Card title="Comparativa de Métricas">
            <Radar 
              data={radarData} 
              options={{
                scales: {
                  r: {
                    angleLines: {
                      display: true
                    },
                    suggestedMin: 50,
                    suggestedMax: 100
                  }
                },
                plugins: {
                  legend: {
                    position: 'top',
                  },
                },
              }} 
            />
          </Card>
        </Col>
        <Col span={12}>
          <Card title="Datos Comparativos">
            <Table 
              columns={columns} 
              dataSource={tableData} 
              pagination={false}
              size="small"
              bordered
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

// Componente para la evolución temporal de la puntuación
const ScoreEvolution = () => {
  const [selectedAsset, setSelectedAsset] = useState('AAPL');
  const [chartData, setChartData] = useState(null);
  
  // Actualizar datos del gráfico cuando cambia el activo seleccionado
  useEffect(() => {
    const asset = assets.find(a => a.symbol === selectedAsset);
    if (asset) {
      setChartData(generateScoreHistory(asset.score));
    }
  }, [selectedAsset]);

  if (!chartData) return null;

  return (
    <div>
      <Space style={{ marginBottom: 20 }}>
        <Select
          style={{ width: 200 }}
          placeholder="Seleccionar activo"
          value={selectedAsset}
          onChange={setSelectedAsset}
        >
          {assets.map(asset => (
            <Option key={asset.symbol} value={asset.symbol}>
              <Space>
                <span>{asset.symbol}</span>
                <Tag>{asset.name}</Tag>
              </Space>
            </Option>
          ))}
        </Select>
        <Button type="primary" icon={<LineChartOutlined />}>Analizar</Button>
      </Space>

      <Row gutter={[16, 16]}>
        <Col span={18}>
          <Card title={`Evolución de Puntuación: ${selectedAsset}`}>
            <Line 
              data={chartData} 
              options={{
                responsive: true,
                scales: {
                  y: {
                    suggestedMin: 60,
                    suggestedMax: 100,
                  },
                },
                plugins: {
                  legend: {
                    display: false,
                  },
                  tooltip: {
                    callbacks: {
                      title: function(tooltipItems) {
                        return 'Fecha: ' + tooltipItems[0].label;
                      },
                      label: function(context) {
                        return 'Puntuación: ' + context.raw.toFixed(1);
                      }
                    }
                  }
                },
              }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card 
            title="Estadísticas" 
            extra={<Tooltip title="Actualizar"><Button type="text" icon={<ReloadOutlined />} /></Tooltip>}
          >
            {assets.find(a => a.symbol === selectedAsset) && (
              <Space direction="vertical" style={{ width: '100%' }}>
                <Statistic 
                  title="Puntuación Actual" 
                  value={assets.find(a => a.symbol === selectedAsset).score.toFixed(1)} 
                  valueStyle={{ color: '#1890ff' }}
                />
                <Divider style={{ margin: '12px 0' }} />
                <Statistic 
                  title="Cambio en 30 días" 
                  value={5.2} 
                  precision={1}
                  valueStyle={{ color: '#3f8600' }}
                  prefix={<RiseOutlined />}
                  suffix="pts" 
                />
                <Divider style={{ margin: '12px 0' }} />
                <Statistic 
                  title="Tendencia" 
                  value="Alcista" 
                  valueStyle={{ color: '#3f8600' }}
                />
                <Divider style={{ margin: '12px 0' }} />
                <Paragraph>
                  <Text strong>Análisis:</Text> Este activo ha mostrado una tendencia alcista constante en los últimos 30 días, con mejoras significativas en los componentes de momentum y fundamentales.
                </Paragraph>
              </Space>
            )}
          </Card>
        </Col>
      </Row>
    </div>
  );
};

// Componente para el desglose de indicadores
const ScoreBreakdown = () => {
  const [selectedAsset, setSelectedAsset] = useState('AAPL');
  const asset = assets.find(a => a.symbol === selectedAsset);
  
  // Configurar datos para el gráfico de radar
  const radarData = {
    labels: ['Momentum', 'Tendencia', 'Volatilidad', 'Liquidez', 'Fundamentales'],
    datasets: [
      {
        label: selectedAsset,
        data: asset ? [asset.momentum, asset.trend, asset.volatility, asset.liquidity, asset.fundamentals] : [],
        borderColor: 'rgba(54, 162, 235, 1)',
        backgroundColor: 'rgba(54, 162, 235, 0.2)',
        borderWidth: 2,
      },
    ],
  };
  
  // Datos de componentes
  const components = [
    { name: 'Momentum', value: asset?.momentum || 0, description: 'Mide la fuerza y velocidad del movimiento de precios.' },
    { name: 'Tendencia', value: asset?.trend || 0, description: 'Evalúa la dirección predominante del precio a largo plazo.' },
    { name: 'Volatilidad', value: asset?.volatility || 0, description: 'Mide la magnitud de las fluctuaciones de precios.' },
    { name: 'Liquidez', value: asset?.liquidity || 0, description: 'Evalúa la facilidad para comprar o vender sin afectar el precio.' },
    { name: 'Fundamentales', value: asset?.fundamentals || 0, description: 'Analiza los datos financieros y operativos de la empresa.' },
  ];

  return (
    <div>
      <Space style={{ marginBottom: 20 }}>
        <Select
          style={{ width: 200 }}
          placeholder="Seleccionar activo"
          value={selectedAsset}
          onChange={setSelectedAsset}
        >
          {assets.map(asset => (
            <Option key={asset.symbol} value={asset.symbol}>
              <Space>
                <span>{asset.symbol}</span>
                <Tag>{asset.name}</Tag>
              </Space>
            </Option>
          ))}
        </Select>
        <Button type="primary" icon={<DashboardOutlined />}>Analizar</Button>
      </Space>

      <Row gutter={[16, 16]}>
        <Col span={12}>
          <Card title={`Componentes de Puntuación: ${selectedAsset}`}>
            <Radar 
              data={radarData} 
              options={{
                scales: {
                  r: {
                    angleLines: {
                      display: true
                    },
                    suggestedMin: 50,
                    suggestedMax: 100
                  }
                },
                plugins: {
                  legend: {
                    display: false,
                  },
                },
              }} 
            />
          </Card>
        </Col>
        <Col span={12}>
          <Card title="Desglose de Componentes">
            <List
              itemLayout="horizontal"
              dataSource={components}
              renderItem={item => (
                <List.Item>
                  <List.Item.Meta
                    avatar={<Avatar style={{ backgroundColor: getComponentColor(item.value) }}>{item.value}</Avatar>}
                    title={<Space><Text strong>{item.name}</Text><Text>{item.value}/100</Text></Space>}
                    description={item.description}
                  />
                  <Progress 
                    percent={item.value} 
                    size="small" 
                    showInfo={false}
                    strokeColor={getComponentColor(item.value)}
                    style={{ width: 100 }}
                  />
                </List.Item>
              )}
            />
            <Divider />
            <Space style={{ width: '100%', justifyContent: 'space-between' }}>
              <Statistic 
                title="Puntuación Total" 
                value={asset?.score.toFixed(1) || 0} 
                valueStyle={{ color: '#1890ff', fontSize: 24 }}
              />
              <Space>
                <Tooltip title="La puntuación inBestia es un indicador propietario que combina análisis técnico y fundamental para evaluar el potencial de un activo">
                  <Button icon={<InfoCircleOutlined />}>Metodología</Button>
                </Tooltip>
              </Space>
            </Space>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

// Función auxiliar para determinar color según valor
function getComponentColor(value) {
  if (value >= 85) return '#52c41a'; // Verde - excelente
  if (value >= 70) return '#1890ff'; // Azul - bueno
  if (value >= 60) return '#faad14'; // Amarillo - medio
  return '#f5222d'; // Rojo - pobre
}

// Componente principal para el análisis financiero
const FinancialAnalysis = () => {
  return (
    <div>
      <Title level={2}>Análisis Financiero</Title>
      
      <Tabs defaultActiveKey="quick-view">
        <TabPane 
          tab={
            <span>
              <StarOutlined />
              Vista Rápida
            </span>
          } 
          key="quick-view"
        >
          <QuickView />
        </TabPane>
        <TabPane 
          tab={
            <span>
              <CompareOutlined />
              Comparativa de Activos
            </span>
          } 
          key="comparison"
        >
          <AssetComparison />
        </TabPane>
        <TabPane 
          tab={
            <span>
              <LineChartOutlined />
              Evolución Temporal
            </span>
          } 
          key="evolution"
        >
          <ScoreEvolution />
        </TabPane>
        <TabPane 
          tab={
            <span>
              <DashboardOutlined />
              Desglose de Indicadores
            </span>
          } 
          key="breakdown"
        >
          <ScoreBreakdown />
        </TabPane>
      </Tabs>
    </div>
  );
};

export default FinancialAnalysis;
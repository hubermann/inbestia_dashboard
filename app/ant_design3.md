import React, { useState, useEffect } from 'react';
import { 
  Card, 
  Row, 
  Col, 
  Tabs, 
  Table, 
  Typography, 
  Select, 
  DatePicker, 
  Button, 
  Space, 
  Tag, 
  Tooltip,
  Statistic,
  Divider,
  Alert
} from 'antd';
import {
  LineChartOutlined,
  BarChartOutlined,
  HeatMapOutlined,
  WarningOutlined,
  CheckCircleOutlined,
  SyncOutlined,
  InfoCircleOutlined,
  FileSearchOutlined
} from '@ant-design/icons';
import { Line, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip as ChartTooltip,
  Legend,
} from 'chart.js';

// Registrar componentes de Chart.js
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  ChartTooltip,
  Legend
);

const { Title, Text } = Typography;
const { TabPane } = Tabs;
const { RangePicker } = DatePicker;
const { Option } = Select;

// Datos de ejemplo - en producción, estos vendrían de tu API
const symbols = ['AAPL', 'MSFT', 'GOOG', 'AMZN', 'META', 'TSLA'];
const providers = ['Alpha Vantage', 'Yahoo Finance', 'Polygon.io'];
const timeframes = ['1m', '5m', '15m', '1h', '4h', '1d'];

// Datos simulados para la comparación de proveedores
const generateComparisonData = () => {
  const dates = Array.from({ length: 30 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (30 - i));
    return date.toISOString().split('T')[0];
  });

  // Generar datos con ligeras variaciones para cada proveedor
  const alphaPrices = dates.map(() => Math.random() * 10 + 140);
  const yahooPrices = alphaPrices.map(price => price + (Math.random() * 2 - 1));
  const polygonPrices = alphaPrices.map(price => price + (Math.random() * 1.5 - 0.75));

  // Añadir algunos outliers
  yahooPrices[5] = yahooPrices[5] + 8;
  polygonPrices[12] = polygonPrices[12] - 7;
  
  // Datos reconciliados (promedio con exclusión de outliers)
  const reconciled = alphaPrices.map((price, i) => {
    const prices = [price, yahooPrices[i], polygonPrices[i]].sort();
    // Excluir valores extremos si hay una diferencia significativa
    if (prices[2] - prices[0] > 5) {
      return (prices[0] + prices[1]) / 2;
    }
    return (price + yahooPrices[i] + polygonPrices[i]) / 3;
  });

  return {
    labels: dates,
    datasets: [
      {
        label: 'Alpha Vantage',
        data: alphaPrices,
        borderColor: 'rgba(75, 192, 192, 1)',
        backgroundColor: 'rgba(75, 192, 192, 0.2)',
        tension: 0.1,
      },
      {
        label: 'Yahoo Finance',
        data: yahooPrices,
        borderColor: 'rgba(153, 102, 255, 1)',
        backgroundColor: 'rgba(153, 102, 255, 0.2)',
        tension: 0.1,
      },
      {
        label: 'Polygon.io',
        data: polygonPrices,
        borderColor: 'rgba(255, 159, 64, 1)',
        backgroundColor: 'rgba(255, 159, 64, 0.2)',
        tension: 0.1,
      },
      {
        label: 'Reconciliado',
        data: reconciled,
        borderColor: 'rgba(255, 99, 132, 1)',
        backgroundColor: 'rgba(255, 99, 132, 0.2)',
        borderWidth: 3,
        tension: 0.1,
      },
    ],
  };
};

// Datos de outliers detectados
const outlierData = [
  {
    key: '1',
    date: '2023-04-15',
    symbol: 'AAPL',
    timeframe: '1d',
    provider: 'Yahoo Finance',
    value: 178.32,
    avgValue: 165.47,
    deviation: '+7.8%',
    action: 'excluded',
  },
  {
    key: '2',
    date: '2023-04-12',
    symbol: 'MSFT',
    timeframe: '1h',
    provider: 'Polygon.io',
    value: 312.78,
    avgValue: 287.21,
    deviation: '+8.9%',
    action: 'excluded',
  },
  {
    key: '3',
    date: '2023-04-10',
    symbol: 'GOOG',
    timeframe: '15m',
    provider: 'Alpha Vantage',
    value: 108.53,
    avgValue: 112.67,
    deviation: '-3.7%',
    action: 'included',
  },
  {
    key: '4',
    date: '2023-04-09',
    symbol: 'AMZN',
    timeframe: '1d',
    provider: 'Polygon.io',
    value: 95.23,
    avgValue: 102.45,
    deviation: '-7.0%',
    action: 'excluded',
  },
  {
    key: '5',
    date: '2023-04-05',
    symbol: 'TSLA',
    timeframe: '4h',
    provider: 'Yahoo Finance',
    value: 187.55,
    avgValue: 179.82,
    deviation: '+4.3%',
    action: 'included',
  },
];

// Datos para el mapa de calor de cobertura
const generateCoverageData = () => {
  const data = [];
  symbols.forEach(symbol => {
    timeframes.forEach(timeframe => {
      providers.forEach(provider => {
        data.push({
          key: `${symbol}-${timeframe}-${provider}`,
          symbol,
          timeframe,
          provider,
          coverage: Math.round(Math.random() * 100),
          quality: Math.round(Math.random() * 100),
        });
      });
    });
  });
  return data;
};

// Componente para la comparación de proveedores
const ProviderComparison = () => {
  const [chartData, setChartData] = useState(generateComparisonData());
  const [selectedSymbol, setSelectedSymbol] = useState('AAPL');
  const [selectedTimeframe, setSelectedTimeframe] = useState('1d');
  
  // Simular carga de datos al cambiar símbolo o timeframe
  useEffect(() => {
    setChartData(generateComparisonData());
  }, [selectedSymbol, selectedTimeframe]);

  return (
    <div>
      <Space style={{ marginBottom: 20 }}>
        <Select 
          defaultValue={selectedSymbol} 
          style={{ width: 120 }} 
          onChange={setSelectedSymbol}
        >
          {symbols.map(symbol => (
            <Option key={symbol} value={symbol}>{symbol}</Option>
          ))}
        </Select>
        <Select 
          defaultValue={selectedTimeframe} 
          style={{ width: 120 }} 
          onChange={setSelectedTimeframe}
        >
          {timeframes.map(timeframe => (
            <Option key={timeframe} value={timeframe}>{timeframe}</Option>
          ))}
        </Select>
        <RangePicker />
        <Button type="primary" icon={<SyncOutlined />}>Actualizar</Button>
      </Space>
      
      <Row gutter={[16, 16]}>
        <Col span={18}>
          <Card title="Comparativa de Precios por Proveedor">
            <Line 
              data={chartData} 
              options={{
                responsive: true,
                plugins: {
                  legend: {
                    position: 'top',
                  },
                  tooltip: {
                    mode: 'index',
                    intersect: false,
                  },
                },
                scales: {
                  y: {
                    beginAtZero: false,
                  },
                },
              }} 
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card title="Estadísticas de Reconciliación">
            <Statistic 
              title="Discrepancia Promedio" 
              value={2.8} 
              suffix="%" 
              precision={1}
              valueStyle={{ color: '#cf1322' }}
            />
            <Divider />
            <Statistic 
              title="Outliers Detectados" 
              value={5} 
              valueStyle={{ color: '#faad14' }}
            />
            <Divider />
            <Statistic 
              title="Mejora de Calidad" 
              value={67.3} 
              suffix="%" 
              precision={1}
              valueStyle={{ color: '#3f8600' }}
            />
          </Card>
        </Col>
        <Col span={24}>
          <Alert
            message="Información sobre reconciliación"
            description="Los datos mostrados incluyen los valores originales de cada proveedor y el valor reconciliado final. Los outliers detectados son excluidos del cálculo final según la estrategia de reconciliación configurada."
            type="info"
            showIcon
            icon={<InfoCircleOutlined />}
          />
        </Col>
      </Row>
    </div>
  );
};

// Componente para la detección de outliers
const OutlierDetection = () => {
  const columns = [
    {
      title: 'Fecha',
      dataIndex: 'date',
      key: 'date',
    },
    {
      title: 'Símbolo',
      dataIndex: 'symbol',
      key: 'symbol',
    },
    {
      title: 'Timeframe',
      dataIndex: 'timeframe',
      key: 'timeframe',
    },
    {
      title: 'Proveedor',
      dataIndex: 'provider',
      key: 'provider',
      render: (provider) => {
        let color;
        if (provider === 'Alpha Vantage') color = 'green';
        else if (provider === 'Yahoo Finance') color = 'purple';
        else color = 'orange';
        
        return <Tag color={color}>{provider}</Tag>;
      },
    },
    {
      title: 'Valor',
      dataIndex: 'value',
      key: 'value',
    },
    {
      title: 'Valor Promedio',
      dataIndex: 'avgValue',
      key: 'avgValue',
    },
    {
      title: 'Desviación',
      dataIndex: 'deviation',
      key: 'deviation',
      render: (deviation) => {
        const isNegative = deviation.startsWith('-');
        return (
          <Text style={{ color: isNegative ? '#cf1322' : '#3f8600' }}>
            {deviation}
          </Text>
        );
      },
    },
    {
      title: 'Acción',
      dataIndex: 'action',
      key: 'action',
      render: (action) => {
        if (action === 'excluded') {
          return (
            <Tag icon={<WarningOutlined />} color="error">
              Excluido
            </Tag>
          );
        }
        return (
          <Tag icon={<CheckCircleOutlined />} color="success">
            Incluido
          </Tag>
        );
      },
    },
    {
      title: 'Acciones',
      key: 'actions',
      render: (_, record) => (
        <Space size="small">
          <Tooltip title="Ver detalles">
            <Button icon={<FileSearchOutlined />} size="small" />
          </Tooltip>
          <Tooltip title={record.action === 'excluded' ? 'Incluir valor' : 'Excluir valor'}>
            <Button 
              icon={record.action === 'excluded' ? <CheckCircleOutlined /> : <WarningOutlined />} 
              size="small"
              type={record.action === 'excluded' ? 'primary' : 'danger'}
            />
          </Tooltip>
        </Space>
      ),
    },
  ];

  // Estadísticas de outliers
  const outliersByProvider = {
    'Alpha Vantage': 8,
    'Yahoo Finance': 14,
    'Polygon.io': 11,
  };

  const barData = {
    labels: Object.keys(outliersByProvider),
    datasets: [
      {
        label: 'Outliers detectados',
        data: Object.values(outliersByProvider),
        backgroundColor: [
          'rgba(75, 192, 192, 0.6)',
          'rgba(153, 102, 255, 0.6)',
          'rgba(255, 159, 64, 0.6)',
        ],
        borderColor: [
          'rgba(75, 192, 192, 1)',
          'rgba(153, 102, 255, 1)',
          'rgba(255, 159, 64, 1)',
        ],
        borderWidth: 1,
      },
    ],
  };

  return (
    <div>
      <Space style={{ marginBottom: 20 }}>
        <Select defaultValue="all" style={{ width: 120 }}>
          <Option value="all">Todos los símbolos</Option>
          {symbols.map(symbol => (
            <Option key={symbol} value={symbol}>{symbol}</Option>
          ))}
        </Select>
        <Select defaultValue="all" style={{ width: 120 }}>
          <Option value="all">Todos los timeframes</Option>
          {timeframes.map(timeframe => (
            <Option key={timeframe} value={timeframe}>{timeframe}</Option>
          ))}
        </Select>
        <Select defaultValue="all" style={{ width: 150 }}>
          <Option value="all">Todos los proveedores</Option>
          {providers.map(provider => (
            <Option key={provider} value={provider}>{provider}</Option>
          ))}
        </Select>
        <RangePicker />
        <Button type="primary" icon={<SyncOutlined />}>Actualizar</Button>
      </Space>

      <Row gutter={[16, 16]}>
        <Col span={18}>
          <Card title="Outliers Detectados">
            <Table 
              dataSource={outlierData} 
              columns={columns} 
              pagination={{ pageSize: 5 }} 
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card title="Outliers por Proveedor">
            <Bar 
              data={barData}
              options={{
                responsive: true,
                plugins: {
                  legend: {
                    display: false,
                  },
                },
                scales: {
                  y: {
                    beginAtZero: true,
                  },
                },
              }}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

// Componente para el mapa de calor de cobertura
const DataCoverage = () => {
  const coverageData = generateCoverageData();
  
  const columns = [
    {
      title: 'Símbolo',
      dataIndex: 'symbol',
      key: 'symbol',
      filters: symbols.map(symbol => ({ text: symbol, value: symbol })),
      onFilter: (value, record) => record.symbol === value,
    },
    {
      title: 'Timeframe',
      dataIndex: 'timeframe',
      key: 'timeframe',
      filters: timeframes.map(timeframe => ({ text: timeframe, value: timeframe })),
      onFilter: (value, record) => record.timeframe === value,
    },
    {
      title: 'Proveedor',
      dataIndex: 'provider',
      key: 'provider',
      filters: providers.map(provider => ({ text: provider, value: provider })),
      onFilter: (value, record) => record.provider === value,
      render: (provider) => {
        let color;
        if (provider === 'Alpha Vantage') color = 'green';
        else if (provider === 'Yahoo Finance') color = 'purple';
        else color = 'orange';
        
        return <Tag color={color}>{provider}</Tag>;
      },
    },
    {
      title: 'Cobertura',
      dataIndex: 'coverage',
      key: 'coverage',
      sorter: (a, b) => a.coverage - b.coverage,
      render: (coverage) => {
        let color = 'green';
        if (coverage < 50) color = 'red';
        else if (coverage < 80) color = 'orange';
        
        return (
          <Space>
            <Text style={{ width: 45 }}>{coverage}%</Text>
            <Progress 
              percent={coverage} 
              size="small" 
              strokeColor={color}
              showInfo={false}
              style={{ width: 100 }}
            />
          </Space>
        );
      },
    },
    {
      title: 'Calidad',
      dataIndex: 'quality',
      key: 'quality',
      sorter: (a, b) => a.quality - b.quality,
      render: (quality) => {
        let color = 'green';
        if (quality < 50) color = 'red';
        else if (quality < 80) color = 'orange';
        
        return (
          <Space>
            <Text style={{ width: 45 }}>{quality}%</Text>
            <Progress 
              percent={quality} 
              size="small" 
              strokeColor={color}
              showInfo={false}
              style={{ width: 100 }}
            />
          </Space>
        );
      },
    },
  ];

  return (
    <div>
      <Space style={{ marginBottom: 20 }}>
        <RangePicker />
        <Button type="primary" icon={<SyncOutlined />}>Actualizar</Button>
      </Space>
      
      <Row>
        <Col span={24}>
          <Card title="Mapa de Cobertura de Datos">
            <Alert
              message="Información de cobertura"
              description="La cobertura indica el porcentaje de datos disponibles para la combinación de símbolo/timeframe/proveedor. La calidad representa la confiabilidad de los datos basada en la consistencia y ausencia de outliers."
              type="info"
              showIcon
              style={{ marginBottom: 16 }}
            />
            <Table 
              dataSource={coverageData} 
              columns={columns} 
              pagination={{ pageSize: 10 }}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

// Componente principal para el análisis de calidad de datos
const DataQualityAnalysis = () => {
  return (
    <div>
      <Title level={2}>Análisis de Calidad de Datos</Title>
      
      <Tabs defaultActiveKey="comparison">
        <TabPane 
          tab={
            <span>
              <LineChartOutlined />
              Comparativa de Proveedores
            </span>
          } 
          key="comparison"
        >
          <ProviderComparison />
        </TabPane>
        <TabPane 
          tab={
            <span>
              <WarningOutlined />
              Detección de Outliers
            </span>
          } 
          key="outliers"
        >
          <OutlierDetection />
        </TabPane>
        <TabPane 
          tab={
            <span>
              <HeatMapOutlined />
              Cobertura de Datos
            </span>
          } 
          key="coverage"
        >
          <DataCoverage />
        </TabPane>
      </Tabs>
    </div>
  );
};

export default DataQualityAnalysis;
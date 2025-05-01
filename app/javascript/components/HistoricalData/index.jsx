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
  Table, 
  DatePicker,
  Spin,
  Empty,
  Alert,
  Statistic,
  Space,
  Tooltip,
  Radio,
  Divider
} from 'antd';
import {
  SearchOutlined,
  HistoryOutlined,
  DownloadOutlined,
  BarChartOutlined,
  LineChartOutlined,
  StockOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
  ExportOutlined
} from '@ant-design/icons';

const { Title, Text } = Typography;
const { Option } = Select;
const { RangePicker } = DatePicker;

const HistoricalData = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [historicalData, setHistoricalData] = useState(null);
  const [error, setError] = useState(null);
  const [viewMode, setViewMode] = useState('table');

  // Función para manejar la búsqueda de datos históricos
  const handleSearch = async (values) => {
    setLoading(true);
    setError(null);
    
    try {
      // En producción, este sería un llamado a la API real
      // const response = await fetch('/api/v1/historical', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(values)
      // });
      
      // Simular respuesta de API
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Datos simulados para datos históricos
      const baseDate = new Date();
      const mockData = {
        symbol: values.symbol,
        timeframe: values.timeframe,
        data: Array.from({ length: 30 }, (_, i) => {
          const date = new Date(baseDate);
          date.setDate(date.getDate() - (29 - i)); // Últimos 30 días
          
          // Generar valores OHLCV realistas
          const basePrice = 100 + Math.random() * 50;
          const volatility = 0.02;
          
          const open = basePrice * (1 + (Math.random() - 0.5) * volatility);
          const high = open * (1 + Math.random() * volatility);
          const low = open * (1 - Math.random() * volatility);
          const close = low + Math.random() * (high - low);
          const volume = Math.floor(100000 + Math.random() * 900000);
          
          return {
            timestamp: date.getTime(),
            date: date.toISOString().split('T')[0],
            open: parseFloat(open.toFixed(2)),
            high: parseFloat(high.toFixed(2)),
            low: parseFloat(low.toFixed(2)),
            close: parseFloat(close.toFixed(2)),
            volume
          };
        })
      };
      
      // Calcular estadísticas
      const firstPrice = mockData.data[0].close;
      const lastPrice = mockData.data[mockData.data.length - 1].close;
      const priceChange = lastPrice - firstPrice;
      const percentChange = (priceChange / firstPrice) * 100;
      
      const high = Math.max(...mockData.data.map(d => d.high));
      const low = Math.min(...mockData.data.map(d => d.low));
      const avgVolume = mockData.data.reduce((sum, d) => sum + d.volume, 0) / mockData.data.length;
      
      mockData.stats = {
        firstPrice,
        lastPrice,
        priceChange,
        percentChange,
        high,
        low,
        avgVolume
      };
      
      setHistoricalData(mockData);
    } catch (err) {
      console.error('Error fetching historical data:', err);
      setError('Ocurrió un error al obtener los datos históricos. Por favor intenta nuevamente.');
    } finally {
      setLoading(false);
    }
  };

  // Columnas para la tabla de datos OHLCV
  const columns = [
    {
      title: 'Fecha',
      dataIndex: 'date',
      key: 'date',
      sorter: (a, b) => new Date(a.date) - new Date(b.date),
    },
    {
      title: 'Apertura',
      dataIndex: 'open',
      key: 'open',
      render: (value) => value.toFixed(2),
      sorter: (a, b) => a.open - b.open,
    },
    {
      title: 'Máximo',
      dataIndex: 'high',
      key: 'high',
      render: (value) => value.toFixed(2),
      sorter: (a, b) => a.high - b.high,
    },
    {
      title: 'Mínimo',
      dataIndex: 'low',
      key: 'low',
      render: (value) => value.toFixed(2),
      sorter: (a, b) => a.low - b.low,
    },
    {
      title: 'Cierre',
      dataIndex: 'close',
      key: 'close',
      render: (value) => value.toFixed(2),
      sorter: (a, b) => a.close - b.close,
    },
    {
      title: 'Volumen',
      dataIndex: 'volume',
      key: 'volume',
      render: (value) => value.toLocaleString(),
      sorter: (a, b) => a.volume - b.volume,
    },
  ];

  // Calcular variación diaria
  if (historicalData) {
    const dataWithChange = historicalData.data.map((row, index, arr) => {
      if (index === 0) {
        return { ...row, change: 0, changePercent: 0 };
      }
      
      const prevClose = arr[index - 1].close;
      const change = row.close - prevClose;
      const changePercent = (change / prevClose) * 100;
      
      return { ...row, change, changePercent };
    });
    
    columns.push({
      title: 'Variación',
      dataIndex: 'change',
      key: 'change',
      render: (value, record) => (
        <span style={{ color: value >= 0 ? 'green' : 'red' }}>
          {value >= 0 ? '+' : ''}{value.toFixed(2)} ({record.changePercent.toFixed(2)}%)
        </span>
      ),
      sorter: (a, b) => a.change - b.change,
    });
    
    historicalData.data = dataWithChange;
  }

  const handleExport = () => {
    alert('Funcionalidad de exportación (por implementar)');
  };

  return (
    <div>
      <Title level={2}>Datos Históricos</Title>
      
      {/* Formulario de búsqueda */}
      <Card style={{ marginBottom: '24px' }}>
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSearch}
          initialValues={{
            timeframe: 'daily',
            limit: 30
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
            <Col xs={24} sm={12} md={8} lg={8} xl={8}>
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
            <Col xs={24} sm={12} md={8} lg={8} xl={8}>
              <Form.Item
                label="Límite de registros"
                name="limit"
                rules={[{ required: true, message: 'Por favor ingresa un límite' }]}
              >
                <Select size="large">
                  <Option value={30}>30 registros</Option>
                  <Option value={60}>60 registros</Option>
                  <Option value={90}>90 registros</Option>
                  <Option value={180}>180 registros</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>
          <Row>
            <Col span={24} style={{ textAlign: 'right' }}>
              <Button 
                type="primary" 
                htmlType="submit" 
                size="large"
                icon={<SearchOutlined />}
                loading={loading}
              >
                Buscar
              </Button>
            </Col>
          </Row>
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
          <p>Cargando datos históricos...</p>
        </div>
      )}
      
      {!loading && !error && !historicalData && (
        <Empty 
          description="Ingresa un símbolo para comenzar la búsqueda" 
          image={Empty.PRESENTED_IMAGE_SIMPLE}
        />
      )}
      
      {!loading && historicalData && (
        <div>
          <Card 
            title={`Datos Históricos de ${historicalData.symbol} (${historicalData.timeframe})`}
            style={{ marginBottom: '24px' }}
            extra={
              <Space>
                <Radio.Group 
                  value={viewMode} 
                  onChange={(e) => setViewMode(e.target.value)}
                  buttonStyle="solid"
                >
                  <Tooltip title="Vista de tabla">
                    <Radio.Button value="table"><BarChartOutlined /></Radio.Button>
                  </Tooltip>
                  <Tooltip title="Vista de gráfico">
                    <Radio.Button value="chart"><LineChartOutlined /></Radio.Button>
                  </Tooltip>
                </Radio.Group>
                <Button 
                  icon={<DownloadOutlined />}
                  onClick={handleExport}
                >
                  Exportar
                </Button>
              </Space>
            }
          >
            {/* Resumen de estadísticas */}
            <Row gutter={16} style={{ marginBottom: '24px' }}>
              <Col span={6} xs={12} sm={12} md={6} lg={6} xl={6}>
                <Statistic
                  title="Último precio"
                  value={historicalData.stats.lastPrice}
                  precision={2}
                  valueStyle={{ fontSize: '18px' }}
                />
              </Col>
              <Col span={6} xs={12} sm={12} md={6} lg={6} xl={6}>
                <Statistic
                  title="Variación"
                  value={historicalData.stats.percentChange}
                  precision={2}
                  prefix={historicalData.stats.percentChange >= 0 ? <ArrowUpOutlined /> : <ArrowDownOutlined />}
                  suffix="%"
                  valueStyle={{ 
                    color: historicalData.stats.percentChange >= 0 ? 'green' : 'red',
                    fontSize: '18px'
                  }}
                />
              </Col>
              <Col span={6} xs={12} sm={12} md={6} lg={6} xl={6}>
                <Statistic
                  title="Máximo"
                  value={historicalData.stats.high}
                  precision={2}
                  valueStyle={{ color: 'green', fontSize: '18px' }}
                />
              </Col>
              <Col span={6} xs={12} sm={12} md={6} lg={6} xl={6}>
                <Statistic
                  title="Mínimo"
                  value={historicalData.stats.low}
                  precision={2}
                  valueStyle={{ color: 'red', fontSize: '18px' }}
                />
              </Col>
            </Row>
            
            <Divider />
            
            {/* Vista seleccionada (tabla o gráfico) */}
            {viewMode === 'table' ? (
              <Table
                dataSource={historicalData.data}
                columns={columns}
                rowKey="timestamp"
                pagination={{ pageSize: 10 }}
                size="small"
                scroll={{ x: 'max-content' }}
              />
            ) : (
              <div style={{ textAlign: 'center', padding: '50px 0' }}>
                <LineChartOutlined style={{ fontSize: '48px', color: '#bfbfbf' }} />
                <p>Gráfico del activo (por implementar)</p>
              </div>
            )}
          </Card>
        </div>
      )}
    </div>
  );
};

export default HistoricalData;
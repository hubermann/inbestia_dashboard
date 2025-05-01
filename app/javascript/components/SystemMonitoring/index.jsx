import React, { useState, useEffect } from 'react';
import { 
  Card, 
  Row, 
  Col, 
  Tabs, 
  Typography, 
  Table, 
  Badge, 
  Progress,
  Spin,
  Statistic,
  Alert,
  Tag,
  Space,
  Button,
  List,
  Timeline,
  Tooltip,
  Divider
} from 'antd';
import {
  MonitorOutlined,
  ApiOutlined,
  DatabaseOutlined,
  BarChartOutlined,
  CloudSyncOutlined,
  ReloadOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  WarningOutlined,
  InfoCircleOutlined,
  SyncOutlined
} from '@ant-design/icons';

const { Title, Text, Paragraph } = Typography;
const { TabPane } = Tabs;

const SystemMonitoring = () => {
  const [loading, setLoading] = useState(true);
  const [systemMetrics, setSystemMetrics] = useState(null);
  const [providersStatus, setProvidersStatus] = useState(null);
  const [dataQualityMetrics, setDataQualityMetrics] = useState(null);
  const [reconciliationMetrics, setReconciliationMetrics] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  // Función para cargar todos los datos
  const fetchData = async () => {
    setLoading(true);
    setError(null);
    
    try {
      // En producción, estos serían llamados a la API real
      // const systemResponse = await fetch('/api/v1/metrics/system');
      // const providersResponse = await fetch('/api/v1/providers/status');
      // const dataQualityResponse = await fetch('/api/v1/metrics/data_quality');
      // const reconciliationResponse = await fetch('/api/v1/metrics/reconciliation');
      
      // Simular respuesta de API
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Datos simulados para métricas del sistema
      setSystemMetrics({
        cpu_usage: 42.5,
        memory_usage: 68.2,
        database_connections: 18,
        cache_hit_ratio: 87.3,
        active_requests: 24
      });
      
      // Datos simulados para estado de proveedores
      setProvidersStatus([
        { name: 'Alpha Vantage', type_code: 'alpha', available: true, active: true, rate_limit_remaining: 450, rate_limit_reset: Date.now() + 3600000, response_time_ms: 320 },
        { name: 'Yahoo Finance', type_code: 'yahoo', available: true, active: true, rate_limit_remaining: 198, rate_limit_reset: Date.now() + 1800000, response_time_ms: 540 },
        { name: 'Finnhub', type_code: 'finnhub', available: true, active: true, rate_limit_remaining: 28, rate_limit_reset: Date.now() + 900000, response_time_ms: 680 },
        { name: 'Polygon.io', type_code: 'polygon', available: false, active: false, rate_limit_remaining: 0, rate_limit_reset: null, response_time_ms: null }
      ]);
      
      // Datos simulados para calidad de datos
      setDataQualityMetrics({
        providers: [
          { name: 'Alpha Vantage', type_code: 'alpha', metrics: { completeness: 92.5, consistency: 89.8, accuracy: 95.2, timeliness: 97.1 } },
          { name: 'Yahoo Finance', type_code: 'yahoo', metrics: { completeness: 95.8, consistency: 91.2, accuracy: 93.5, timeliness: 98.3 } },
          { name: 'Finnhub', type_code: 'finnhub', metrics: { completeness: 88.3, consistency: 86.5, accuracy: 90.1, timeliness: 94.7 } },
          { name: 'Polygon.io', type_code: 'polygon', metrics: { completeness: 98.2, consistency: 96.8, accuracy: 97.5, timeliness: 99.2 } }
        ],
        symbols_coverage: [
          { symbol: 'AAPL', coverage: { alpha: 98.2, yahoo: 99.8, finnhub: 95.3, polygon: 100.0 } },
          { symbol: 'MSFT', coverage: { alpha: 97.5, yahoo: 99.5, finnhub: 94.8, polygon: 99.8 } },
          { symbol: 'GOOGL', coverage: { alpha: 96.8, yahoo: 98.9, finnhub: 93.2, polygon: 99.5 } },
          { symbol: 'AMZN', coverage: { alpha: 95.9, yahoo: 98.2, finnhub: 92.5, polygon: 99.0 } },
          { symbol: 'META', coverage: { alpha: 94.5, yahoo: 97.8, finnhub: 90.8, polygon: 98.5 } }
        ]
      });
      
      // Datos simulados para métricas de reconciliación
      setReconciliationMetrics([
        { symbol: 'AAPL', timeframe: 'daily', total_records: 253, inconsistencies: 5, completed_at: '2025-04-30T09:15:32Z' },
        { symbol: 'MSFT', timeframe: 'daily', total_records: 253, inconsistencies: 8, completed_at: '2025-04-30T09:22:18Z' },
        { symbol: 'GOOGL', timeframe: 'daily', total_records: 253, inconsistencies: 12, completed_at: '2025-04-30T09:28:45Z' },
        { symbol: 'AMZN', timeframe: 'daily', total_records: 253, inconsistencies: 7, completed_at: '2025-04-30T09:35:10Z' },
        { symbol: 'META', timeframe: 'daily', total_records: 253, inconsistencies: 15, completed_at: '2025-04-30T09:42:37Z' }
      ]);
      
      setLoading(false);
    } catch (err) {
      console.error('Error fetching monitoring data:', err);
      setError('Ocurrió un error al cargar los datos de monitoreo. Por favor intenta nuevamente.');
      setLoading(false);
    }
  };

  // Columnas para la tabla de proveedores
  const providerColumns = [
    {
      title: 'Proveedor',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: 'Estado',
      dataIndex: 'available',
      key: 'available',
      render: (available, record) => (
        <Badge
          status={available ? (record.active ? 'success' : 'warning') : 'error'}
          text={available ? (record.active ? 'Disponible' : 'Disponible (Inactivo)') : 'No disponible'}
        />
      ),
      filters: [
        { text: 'Disponible', value: true },
        { text: 'No disponible', value: false },
      ],
      onFilter: (value, record) => record.available === value,
    },
    {
      title: 'Límite API',
      dataIndex: 'rate_limit_remaining',
      key: 'rate_limit_remaining',
      render: (limit, record) => {
        if (limit === null || !record.available) return 'N/A';
        
        let color = 'green';
        if (limit < 50) color = 'red';
        else if (limit < 100) color = 'orange';
        
        return (
          <Tooltip title={`Se reinicia en ${formatTimeRemaining(record.rate_limit_reset)}`}>
            <span style={{ color }}>{limit}</span>
          </Tooltip>
        );
      },
      sorter: (a, b) => {
        if (a.rate_limit_remaining === null && b.rate_limit_remaining === null) return 0;
        if (a.rate_limit_remaining === null) return -1;
        if (b.rate_limit_remaining === null) return 1;
        return a.rate_limit_remaining - b.rate_limit_remaining;
      },
    },
    {
      title: 'Tiempo de respuesta',
      dataIndex: 'response_time_ms',
      key: 'response_time_ms',
      render: (time) => {
        if (time === null) return 'N/A';
        
        let color = 'green';
        if (time > 500) color = 'orange';
        if (time > 800) color = 'red';
        
        return <span style={{ color }}>{time} ms</span>;
      },
      sorter: (a, b) => {
        if (a.response_time_ms === null && b.response_time_ms === null) return 0;
        if (a.response_time_ms === null) return -1;
        if (b.response_time_ms === null) return 1;
        return a.response_time_ms - b.response_time_ms;
      },
    },
  ];

  // Columnas para la tabla de calidad por proveedor
  const qualityColumns = [
    {
      title: 'Proveedor',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: 'Completitud',
      dataIndex: ['metrics', 'completeness'],
      key: 'completeness',
      render: (value) => renderQualityMetric(value),
      sorter: (a, b) => a.metrics.completeness - b.metrics.completeness,
    },
    {
      title: 'Consistencia',
      dataIndex: ['metrics', 'consistency'],
      key: 'consistency',
      render: (value) => renderQualityMetric(value),
      sorter: (a, b) => a.metrics.consistency - b.metrics.consistency,
    },
    {
      title: 'Precisión',
      dataIndex: ['metrics', 'accuracy'],
      key: 'accuracy',
      render: (value) => renderQualityMetric(value),
      sorter: (a, b) => a.metrics.accuracy - b.metrics.accuracy,
    },
    {
      title: 'Oportunidad',
      dataIndex: ['metrics', 'timeliness'],
      key: 'timeliness',
      render: (value) => renderQualityMetric(value),
      sorter: (a, b) => a.metrics.timeliness - b.metrics.timeliness,
    },
  ];

  // Columnas para la tabla de cobertura por símbolo
  const coverageColumns = [
    {
      title: 'Símbolo',
      dataIndex: 'symbol',
      key: 'symbol',
    },
    {
      title: 'Alpha Vantage',
      dataIndex: ['coverage', 'alpha'],
      key: 'alpha',
      render: (value) => renderQualityMetric(value),
      sorter: (a, b) => a.coverage.alpha - b.coverage.alpha,
    },
    {
      title: 'Yahoo Finance',
      dataIndex: ['coverage', 'yahoo'],
      key: 'yahoo',
      render: (value) => renderQualityMetric(value),
      sorter: (a, b) => a.coverage.yahoo - b.coverage.yahoo,
    },
    {
      title: 'Finnhub',
      dataIndex: ['coverage', 'finnhub'],
      key: 'finnhub',
      render: (value) => renderQualityMetric(value),
      sorter: (a, b) => a.coverage.finnhub - b.coverage.finnhub,
    },
    {
      title: 'Polygon.io',
      dataIndex: ['coverage', 'polygon'],
      key: 'polygon',
      render: (value) => renderQualityMetric(value),
      sorter: (a, b) => a.coverage.polygon - b.coverage.polygon,
    },
  ];

  // Columnas para la tabla de reconciliación
  const reconciliationColumns = [
    {
      title: 'Símbolo',
      dataIndex: 'symbol',
      key: 'symbol',
    },
    {
      title: 'Timeframe',
      dataIndex: 'timeframe',
      key: 'timeframe',
      render: (timeframe) => timeframe.charAt(0).toUpperCase() + timeframe.slice(1),
    },
    {
      title: 'Registros Totales',
      dataIndex: 'total_records',
      key: 'total_records',
      sorter: (a, b) => a.total_records - b.total_records,
    },
    {
      title: 'Inconsistencias',
      dataIndex: 'inconsistencies',
      key: 'inconsistencies',
      render: (inconsistencies, record) => {
        const percentage = (inconsistencies / record.total_records) * 100;
        let color = 'green';
        if (percentage > 2) color = 'orange';
        if (percentage > 5) color = 'red';
        
        return (
          <Space>
            <span style={{ color }}>{inconsistencies}</span>
            <span style={{ color: 'gray' }}>({percentage.toFixed(1)}%)</span>
          </Space>
        );
      },
      sorter: (a, b) => a.inconsistencies - b.inconsistencies,
    },
    {
      title: 'Completado',
      dataIndex: 'completed_at',
      key: 'completed_at',
      render: (timestamp) => {
        const date = new Date(timestamp);
        return date.toLocaleString();
      },
      sorter: (a, b) => new Date(a.completed_at) - new Date(b.completed_at),
    },
  ];

  // Renderizar métricas de calidad con colores
  const renderQualityMetric = (value) => {
    let color = 'green';
    if (value < 90) color = 'orange';
    if (value < 80) color = 'red';
    
    return (
      <div>
        <Progress
          percent={value}
          size="small"
          strokeColor={color}
          format={() => `${value.toFixed(1)}%`}
        />
      </div>
    );
  };

  // Formatear tiempo restante
  const formatTimeRemaining = (timestamp) => {
    if (!timestamp) return 'N/A';
    
    const now = Date.now();
    const diff = timestamp - now;
    
    if (diff <= 0) return 'Ahora';
    
    const minutes = Math.floor(diff / 60000);
    if (minutes < 60) return `${minutes} minutos`;
    
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    
    return `${hours}h ${remainingMinutes}m`;
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <Spin size="large" />
        <p>Cargando datos de monitoreo...</p>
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
        action={
          <Button size="small" type="primary" onClick={fetchData}>
            Reintentar
          </Button>
        }
      />
    );
  }

  return (
    <div>
      <Title level={2}>Monitoreo del Sistema</Title>
      
      <Tabs defaultActiveKey="metrics">
        <TabPane 
          tab={
            <span>
              <MonitorOutlined /> Métricas del Sistema
            </span>
          } 
          key="metrics"
        >
          <Card style={{ marginBottom: '24px' }}>
            <Row gutter={16}>
              <Col span={8} xs={24} sm={12} md={8} lg={8} xl={8}>
                <Statistic
                  title="CPU"
                  value={systemMetrics.cpu_usage}
                  precision={1}
                  valueStyle={{
                    color: systemMetrics.cpu_usage > 80 ? '#cf1322' : 
                         systemMetrics.cpu_usage > 60 ? '#faad14' : '#3f8600'
                  }}
                  suffix="%"
                  prefix={<DatabaseOutlined />}
                />
                <Progress
                  percent={systemMetrics.cpu_usage}
                  status={
                    systemMetrics.cpu_usage > 80 ? 'exception' : 
                    systemMetrics.cpu_usage > 60 ? 'normal' : 'success'
                  }
                  showInfo={false}
                  style={{ marginTop: '8px' }}
                />
              </Col>
              <Col span={8} xs={24} sm={12} md={8} lg={8} xl={8}>
                <Statistic
                  title="Memoria"
                  value={systemMetrics.memory_usage}
                  precision={1}
                  valueStyle={{
                    color: systemMetrics.memory_usage > 80 ? '#cf1322' : 
                         systemMetrics.memory_usage > 60 ? '#faad14' : '#3f8600'
                  }}
                  suffix="%"
                  prefix={<DatabaseOutlined />}
                />
                <Progress
                  percent={systemMetrics.memory_usage}
                  status={
                    systemMetrics.memory_usage > 80 ? 'exception' : 
                    systemMetrics.memory_usage > 60 ? 'normal' : 'success'
                  }
                  showInfo={false}
                  style={{ marginTop: '8px' }}
                />
              </Col>
              <Col span={8} xs={24} sm={12} md={8} lg={8} xl={8}>
                <Statistic
                  title="Ratio de Caché"
                  value={systemMetrics.cache_hit_ratio}
                  precision={1}
                  valueStyle={{ color: '#3f8600' }}
                  suffix="%"
                  prefix={<DatabaseOutlined />}
                />
                <Progress
                  percent={systemMetrics.cache_hit_ratio}
                  status="success"
                  showInfo={false}
                  style={{ marginTop: '8px' }}
                />
              </Col>
            </Row>
            <Divider />
            <Row gutter={16}>
              <Col span={12} xs={24} sm={12}>
                <Statistic
                  title="Conexiones a Base de Datos"
                  value={systemMetrics.database_connections}
                  prefix={<DatabaseOutlined />}
                />
              </Col>
              <Col span={12} xs={24} sm={12}>
                <Statistic
                  title="Peticiones Activas"
                  value={systemMetrics.active_requests}
                  prefix={<ApiOutlined />}
                />
              </Col>
            </Row>
          </Card>
          
          <Card title="Logs del Sistema">
            <Timeline>
              <Timeline.Item color="green">
                <p><Text strong>[INFO]</Text> Reconciliación de datos completada para AAPL (daily)</p>
                <p><Text type="secondary">2025-04-30 09:42:37</Text></p>
              </Timeline.Item>
              <Timeline.Item color="orange">
                <p><Text strong>[WARN]</Text> Yahoo Finance API cerca del límite de peticiones (198 restantes)</p>
                <p><Text type="secondary">2025-04-30 09:35:10</Text></p>
              </Timeline.Item>
              <Timeline.Item color="red">
                <p><Text strong>[ERROR]</Text> No se pudo conectar a Polygon.io API</p>
                <p><Text type="secondary">2025-04-30 09:28:45</Text></p>
              </Timeline.Item>
              <Timeline.Item color="green">
                <p><Text strong>[INFO]</Text> Sistema iniciado correctamente</p>
                <p><Text type="secondary">2025-04-30 09:00:00</Text></p>
              </Timeline.Item>
            </Timeline>
          </Card>
        </TabPane>
        
        <TabPane 
          tab={
            <span>
              <ApiOutlined /> Estado de Proveedores
            </span>
          } 
          key="providers"
        >
          <Card
            title="Estado de Proveedores de Datos"
            extra={
              <Button icon={<ReloadOutlined />} onClick={fetchData}>
                Actualizar
              </Button>
            }
          >
            <Table
              dataSource={providersStatus}
              columns={providerColumns}
              rowKey="type_code"
              pagination={false}
            />
          </Card>
        </TabPane>
        
        <TabPane 
          tab={
            <span>
              <BarChartOutlined /> Calidad de Datos
            </span>
          } 
          key="quality"
        >
          <Card 
            title="Métricas de Calidad por Proveedor"
            style={{ marginBottom: '24px' }}
          >
            <Table
              dataSource={dataQualityMetrics.providers}
              columns={qualityColumns}
              rowKey="type_code"
              pagination={false}
            />
          </Card>
          
          <Card title="Cobertura por Símbolo">
            <Table
              dataSource={dataQualityMetrics.symbols_coverage}
              columns={coverageColumns}
              rowKey="symbol"
              pagination={false}
            />
          </Card>
        </TabPane>
        
        <TabPane 
          tab={
            <span>
              <CloudSyncOutlined /> Reconciliación
            </span>
          } 
          key="reconciliation"
        >
          <Card 
            title="Métricas de Reconciliación"
            extra={
              <Space>
                <Tag color="green">
                  <CheckCircleOutlined /> Completada
                </Tag>
                <Button 
                  type="primary" 
                  icon={<SyncOutlined />}
                  disabled
                >
                  Iniciar Reconciliación
                </Button>
              </Space>
            }
          >
            <Table
              dataSource={reconciliationMetrics}
              columns={reconciliationColumns}
              rowKey={(record) => `${record.symbol}-${record.timeframe}`}
              pagination={false}
            />
          </Card>
        </TabPane>
      </Tabs>
    </div>
  );
};

export default SystemMonitoring;
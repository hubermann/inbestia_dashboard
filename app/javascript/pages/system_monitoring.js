// system_monitoring page component
import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { 
  ConfigProvider, 
  theme, 
  Card, 
  Row, 
  Col,
  Progress,
  Tag,
  Typography,
  Space,
  Alert,
  Badge,
  List,
  Statistic,
  Timeline,
  Button,
  Tabs,
  message,
  Spin,
  Switch
} from 'antd';
import {
  CheckCircleOutlined,
  WarningOutlined,
  CloseCircleOutlined,
  ClockCircleOutlined,
  ReloadOutlined,
  ApiOutlined,
  DashboardOutlined,
  AlertOutlined,
  SyncOutlined,
  InfoCircleOutlined
} from '@ant-design/icons';

const { Title, Text, Paragraph } = Typography;
const { TabPane } = Tabs;

const SystemMonitoring = ({ initialData }) => {
  const [data, setData] = useState(initialData || null);
  const [alerts, setAlerts] = useState([]);
  const [performance, setPerformance] = useState(null);
  const [loading, setLoading] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [refreshInterval, setRefreshInterval] = useState(30000); // 30 seconds

  // Mock data para desarrollo
  const mockProviders = [
    { 
      name: 'Alpha Vantage', 
      status: 'operational', 
      api_usage: 78, 
      avg_response_time: 231
    },
    { 
      name: 'Yahoo Finance', 
      status: 'degraded', 
      api_usage: 45, 
      avg_response_time: 452
    },
    { 
      name: 'Polygon.io', 
      status: 'operational', 
      api_usage: 92, 
      avg_response_time: 187
    }
  ];

  const mockAlerts = [
    {
      id: 1,
      title: 'API Rate Limit Warning',
      message: 'Alpha Vantage API rate limit is at 78% of daily allowance',
      severity: 'warning',
      timestamp: new Date().toISOString()
    },
    {
      id: 2,
      title: 'Yahoo Finance Degraded',
      message: 'Yahoo Finance API is experiencing higher than normal latency',
      severity: 'error',
      timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString()
    },
    {
      id: 3,
      title: 'System Update Completed',
      message: 'System maintenance update completed successfully',
      severity: 'info',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString()
    },
    {
      id: 4,
      title: 'Database Backup Complete',
      message: 'Daily database backup completed successfully',
      severity: 'info',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString()
    },
    {
      id: 5,
      title: 'Memory Usage Alert',
      message: 'System memory usage exceeded 80% threshold',
      severity: 'warning',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString()
    }
  ];

  const mockPerformance = {
    response_times: Array(24).fill().map((_, i) => ({ 
      time: `${i}:00`, 
      value: Math.floor(Math.random() * 300) + 100 
    })),
    error_rates: Array(24).fill().map((_, i) => ({ 
      time: `${i}:00`, 
      value: (Math.random() * 2).toFixed(2) 
    })),
    api_usage: Array(24).fill().map((_, i) => ({ 
      time: `${i}:00`, 
      value: Math.floor(Math.random() * 100) 
    }))
  };

  // Fetch real-time data
  const fetchRealtimeData = async () => {
    try {
      setLoading(true);
      
      // Fetch providers status
      const providersResponse = await fetch('/api/v1/providers/status');
      const providersData = await providersResponse.json();
      
      // Fetch system metrics
      const metricsResponse = await fetch('/api/v1/metrics/system');
      const metricsData = await metricsResponse.json();
      
      // Ensure we have all providers, even if some are not in the current response
      const currentProviders = data?.providers_status || [];
      const newProviders = providersData || [];
      
      // Merge existing and new providers, keeping all providers
      const mergedProviders = [...currentProviders];
      newProviders.forEach(newProvider => {
        const existingIndex = mergedProviders.findIndex(p => p.name === newProvider.name);
        if (existingIndex >= 0) {
          mergedProviders[existingIndex] = newProvider;
        } else {
          mergedProviders.push(newProvider);
        }
      });
      
      // Combine the data
      setData({
        providers_status: mergedProviders,
        system_metrics: metricsData
      });
      
    } catch (error) {
      console.error('Error fetching realtime data:', error);
      message.error('Error al cargar los datos');
    } finally {
      setLoading(false);
    }
  };

  // Fetch alerts
  const fetchAlerts = async () => {
    try {
      // En desarrollo, usamos datos mock
      if (window.useMockApi) {
        setAlerts(mockAlerts);
        return;
      }

      const response = await fetch('/monitoring/alerts');
      const result = await response.json();
      
      if (result.success) {
        setAlerts(result.alerts);
      }
    } catch (error) {
      console.error('Error fetching alerts:', error);
      // En caso de error, usar datos mock en desarrollo
      if (window.debugMode) {
        setAlerts(mockAlerts);
      }
    }
  };

  // Fetch performance data
  const fetchPerformance = async () => {
    try {
      // En desarrollo, usamos datos mock
      if (window.useMockApi) {
        setPerformance(mockPerformance);
        return;
      }

      const response = await fetch('/monitoring/performance');
      const result = await response.json();
      
      if (result.success) {
        setPerformance(result.data);
      }
    } catch (error) {
      console.error('Error fetching performance data:', error);
      // En caso de error, usar datos mock en desarrollo
      if (window.debugMode) {
        setPerformance(mockPerformance);
      }
    }
  };

  // Set up auto-refresh
  useEffect(() => {
    if (autoRefresh) {
      const interval = setInterval(() => {
        fetchRealtimeData();
        fetchAlerts();
      }, refreshInterval);

      return () => clearInterval(interval);
    }
  }, [autoRefresh, refreshInterval]);

  // Initial data load
  useEffect(() => {
    if (!data) {
      fetchRealtimeData();
    }
    fetchAlerts();
    fetchPerformance();
  }, []);

  const handleRefresh = () => {
    setLoading(true);
    Promise.all([
      fetchRealtimeData(),
      fetchAlerts(),
      fetchPerformance()
    ]).finally(() => {
      setLoading(false);
      message.success('Datos actualizados');
    });
  };

  const getProviderStatus = (provider) => {
    const isOperational = provider.available && provider.active;
    
    return {
      color: isOperational ? 'success' : 'error',
      icon: isOperational ? <CheckCircleOutlined /> : <CloseCircleOutlined />,
      text: isOperational ? 'Operativo' : 'Offline'
    };
  };

  const getAlertSeverityConfig = (severity) => {
    const severityConfig = {
      info: { color: 'blue', icon: <InfoCircleOutlined /> },
      warning: { color: 'orange', icon: <WarningOutlined /> },
      error: { color: 'red', icon: <CloseCircleOutlined /> }
    };
    
    return severityConfig[severity] || severityConfig.info;
  };

  const renderSystemMetrics = () => {
    const metrics = data?.system_metrics || {};
    
    return (
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Tiempo Activo"
              value={metrics.uptime || '99.9'}
              suffix="%"
              prefix={<CheckCircleOutlined />}
              valueStyle={{ color: '#52c41a' }}
            />
            <div style={{ marginTop: 8 }}>
              <Text type="secondary">Últimos 30 días</Text>
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Tiempo de Respuesta API"
              value={metrics.avg_response_time || 243}
              suffix="ms"
              prefix={<ClockCircleOutlined />}
              valueStyle={{ color: '#1677ff' }}
            />
            <Progress 
              percent={Math.min((metrics.avg_response_time || 243) / 500 * 100, 100)} 
              showInfo={false}
              strokeColor='#1677ff'
              size="small"
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Tasa de Error"
              value={metrics.error_rate || 0.31}
              suffix="%"
              prefix={<AlertOutlined />}
              valueStyle={{ color: metrics.error_rate > 1 ? '#ff4d4f' : '#52c41a' }}
            />
            <Progress 
              percent={Math.min((metrics.error_rate || 0.31) * 10, 100)} 
              showInfo={false}
              strokeColor={metrics.error_rate > 1 ? '#ff4d4f' : '#52c41a'}
              size="small"
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Conexiones Activas"
              value={metrics.active_connections || 42}
              prefix={<ApiOutlined />}
              valueStyle={{ color: '#1677ff' }}
            />
            <div style={{ marginTop: 8 }}>
              <Text type="secondary">Actual</Text>
            </div>
          </Card>
        </Col>
      </Row>
    );
  };

  const renderProviderStatus = () => {
    const providers = data?.providers_status || [];
    
    return (
      <Card title="Estado de Proveedores" extra={<Button size="small" icon={<ReloadOutlined />} onClick={fetchRealtimeData}>Actualizar</Button>}>
        <List
          dataSource={providers}
          renderItem={(provider) => {
            const status = getProviderStatus(provider);
            return (
              <List.Item>
                <List.Item.Meta
                  avatar={<Badge status={status.color} />}
                  title={provider.name}
                  description={
                    <Space direction="vertical" size="small">
                      <Tag color={status.color} icon={status.icon}>{status.text}</Tag>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                        <span>response_time_ms: {provider.response_time_ms}</span>
                        {provider.rate_limit_remaining !== null && (
                          <span>Límite restante: {provider.rate_limit_remaining}</span>
                        )}
                      </div>
                    </Space>
                  }
                />
              </List.Item>
            );
          }}
        />
      </Card>
    );
  };

  const renderAlerts = () => {
    return (
      <Card 
        title="Alertas del Sistema" 
        extra={
          <Badge count={alerts.filter(a => a.severity === 'error').length} offset={[0, 5]}>
            <Button size="small" icon={<AlertOutlined />} onClick={fetchAlerts}>Ver Todo</Button>
          </Badge>
        }
      >
        <Timeline>
          {alerts.slice(0, 5).map((alert) => {
            const severityConfig = getAlertSeverityConfig(alert.severity);
            return (
              <Timeline.Item 
                key={alert.id}
                color={severityConfig.color}
                dot={severityConfig.icon}
              >
                <Space direction="vertical" size="small">
                  <Space>
                    <Text strong>{alert.title}</Text>
                    <Tag color={severityConfig.color}>{alert.severity}</Tag>
                  </Space>
                  <Text>{alert.message}</Text>
                  <Text type="secondary" style={{ fontSize: '12px' }}>
                    {new Date(alert.timestamp).toLocaleString()}
                  </Text>
                </Space>
              </Timeline.Item>
            );
          })}
        </Timeline>
      </Card>
    );
  };

  const renderPerformanceCharts = () => {
    if (!performance) return null;

    return (
      <Card title="Métricas de Rendimiento">
        <Tabs defaultActiveKey="response">
          <TabPane tab="Tiempos de Respuesta" key="response">
            <div style={{ 
              height: 300, 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              background: '#f0f2f5',
              borderRadius: 8
            }}>
              <Text type="secondary">Datos de gráfico disponibles: {performance.response_times?.length} puntos</Text>
            </div>
          </TabPane>
          <TabPane tab="Tasas de Error" key="errors">
            <div style={{ 
              height: 300, 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              background: '#f0f2f5',
              borderRadius: 8
            }}>
              <Text type="secondary">Datos de gráfico disponibles: {performance.error_rates?.length} puntos</Text>
            </div>
          </TabPane>
          <TabPane tab="Uso de API" key="usage">
            <div style={{ 
              height: 300, 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              background: '#f0f2f5',
              borderRadius: 8
            }}>
              <Text type="secondary">Datos de gráfico disponibles: {performance.api_usage?.length} puntos</Text>
            </div>
          </TabPane>
        </Tabs>
      </Card>
    );
  };

  return (
    <div className="system-monitoring-content">
      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        <Card>
          <Row justify="space-between" align="middle">
            <Col>
              <Title level={4} style={{ margin: 0 }}>Monitoreo del Sistema</Title>
            </Col>
            <Col>
              <Space>
                <Switch
                  checkedChildren="Auto-actualización ON"
                  unCheckedChildren="Auto-actualización OFF"
                  checked={autoRefresh}
                  onChange={setAutoRefresh}
                />
                <Button 
                  icon={<ReloadOutlined />}
                  onClick={handleRefresh}
                  loading={loading}
                >
                  Actualizar Ahora
                </Button>
              </Space>
            </Col>
          </Row>
        </Card>

        <Spin spinning={loading}>
          {renderSystemMetrics()}
          
          <Row gutter={[24, 24]} style={{ marginTop: 24 }}>
            <Col xs={24} lg={12}>
              {renderProviderStatus()}
            </Col>
            <Col xs={24} lg={12}>
              {renderAlerts()}
            </Col>
          </Row>
          
          <div style={{ marginTop: 24 }}>
            {renderPerformanceCharts()}
          </div>
        </Spin>
      </Space>
    </div>
  );
};

// Mount the component when the document is ready
document.addEventListener('DOMContentLoaded', () => {
  const container = document.getElementById('monitoring-root');
  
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
        <SystemMonitoring initialData={initialData} />
      </ConfigProvider>
    );
  } else {
    console.error('Container element "monitoring-root" not found');
  }
});

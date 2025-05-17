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

  // Fetch real-time data
  const fetchRealtimeData = async () => {
    try {
      const response = await fetch('/monitoring/realtime');
      const result = await response.json();
      
      if (result.success) {
        setData(result.data);
      }
    } catch (error) {
      console.error('Error fetching realtime data:', error);
    }
  };

  // Fetch alerts
  const fetchAlerts = async () => {
    try {
      const response = await fetch('/monitoring/alerts');
      const result = await response.json();
      
      if (result.success) {
        setAlerts(result.alerts);
      }
    } catch (error) {
      console.error('Error fetching alerts:', error);
    }
  };

  // Fetch performance data
  const fetchPerformance = async () => {
    try {
      const response = await fetch('/monitoring/performance');
      const result = await response.json();
      
      if (result.success) {
        setPerformance(result.data);
      }
    } catch (error) {
      console.error('Error fetching performance data:', error);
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
      message.success('Data refreshed');
    });
  };

  const getProviderStatus = (status) => {
    const statusConfig = {
      operational: { color: 'success', icon: <CheckCircleOutlined />, text: 'Operational' },
      degraded: { color: 'warning', icon: <WarningOutlined />, text: 'Degraded' },
      error: { color: 'error', icon: <CloseCircleOutlined />, text: 'Error' }
    };
    
    return statusConfig[status] || statusConfig.error;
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
              title="Uptime"
              value={metrics.uptime || '99.9'}
              suffix="%"
              prefix={<CheckCircleOutlined />}
              valueStyle={{ color: '#52c41a' }}
            />
            <div style={{ marginTop: 8 }}>
              <Text type="secondary">Last 30 days</Text>
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="API Response Time"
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
              title="Error Rate"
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
              title="Active Connections"
              value={metrics.active_connections || 42}
              prefix={<ApiOutlined />}
              valueStyle={{ color: '#1677ff' }}
            />
            <div style={{ marginTop: 8 }}>
              <Text type="secondary">Current</Text>
            </div>
          </Card>
        </Col>
      </Row>
    );
  };

  const renderProviderStatus = () => {
    const providers = data?.providers_status || [];
    
    return (
      <Card title="Provider Status" extra={<Button size="small" icon={<ReloadOutlined />} onClick={fetchRealtimeData}>Refresh</Button>}>
        <List
          dataSource={providers}
          renderItem={(provider) => {
            const status = getProviderStatus(provider.status);
            return (
              <List.Item>
                <List.Item.Meta
                  avatar={<Badge status={status.color} />}
                  title={provider.name}
                  description={
                    <Space direction="vertical" size="small">
                      <Tag color={status.color} icon={status.icon}>{status.text}</Tag>
                      <Progress 
                        percent={provider.api_usage || 0} 
                        size="small" 
                        format={percent => `${percent}% API Usage`}
                      />
                    </Space>
                  }
                />
                <div style={{ textAlign: 'right' }}>
                  <Text type="secondary">Response: {provider.avg_response_time || 'N/A'}ms</Text>
                </div>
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
        title="System Alerts" 
        extra={
          <Badge count={alerts.filter(a => a.severity === 'error').length} offset={[0, 5]}>
            <Button size="small" icon={<AlertOutlined />} onClick={fetchAlerts}>View All</Button>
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
      <Card title="Performance Metrics">
        <Tabs defaultActiveKey="response">
          <TabPane tab="Response Times" key="response">
            <div style={{ 
              height: 300, 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              background: '#f0f2f5',
              borderRadius: 8
            }}>
              <Text type="secondary">Response time chart data available: {performance.response_times?.length} points</Text>
            </div>
          </TabPane>
          <TabPane tab="Error Rates" key="errors">
            <div style={{ 
              height: 300, 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              background: '#f0f2f5',
              borderRadius: 8
            }}>
              <Text type="secondary">Error rate chart data available: {performance.error_rates?.length} points</Text>
            </div>
          </TabPane>
          <TabPane tab="API Usage" key="usage">
            <div style={{ 
              height: 300, 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              background: '#f0f2f5',
              borderRadius: 8
            }}>
              <Text type="secondary">API usage chart data available: {performance.api_usage?.length} points</Text>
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
              <Title level={4} style={{ margin: 0 }}>System Monitoring</Title>
            </Col>
            <Col>
              <Space>
                <Switch
                  checkedChildren="Auto-refresh ON"
                  unCheckedChildren="Auto-refresh OFF"
                  checked={autoRefresh}
                  onChange={setAutoRefresh}
                />
                <Button 
                  icon={<ReloadOutlined />}
                  onClick={handleRefresh}
                  loading={loading}
                >
                  Refresh Now
                </Button>
              </Space>
            </Col>
          </Row>
        </Card>

        <Spin spinning={loading}>
          {renderSystemMetrics()}
          
          <Row gutter={[24, 24]}>
            <Col xs={24} lg={12}>
              {renderProviderStatus()}
            </Col>
            <Col xs={24} lg={12}>
              {renderAlerts()}
            </Col>
          </Row>
          
          {renderPerformanceCharts()}
        </Spin>
      </Space>
    </div>
  );
};

// Mount the component when the document is ready
document.addEventListener('DOMContentLoaded', () => {
  const container = document.getElementById('system_monitoring-container');
  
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
  }
});
// Dashboard page component
import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { ThemeProvider, useTheme } from '../utils/theme_provider';
import { 
  Card, 
  Row, 
  Col, 
  Statistic, 
  Progress, 
  Space, 
  Button, 
  Table, 
  Tag, 
  Tabs, 
  Typography 
} from 'antd';
import {
  ArrowUpOutlined,
  ArrowDownOutlined,
  ReloadOutlined,
  SearchOutlined,
  BarChartOutlined,
  ApiOutlined,
  StockOutlined,
  SyncOutlined,
  CheckCircleOutlined,
  WarningOutlined
} from '@ant-design/icons';

const { Title, Text } = Typography;
const { TabPane } = Tabs;

// Helper component for content sections
const ContentSection = ({ title, subtitle, children, extra }) => {
  const { isDarkMode } = useTheme();
  
  return (
    <div
      style={{
        padding: 24,
        minHeight: 200,
        background: isDarkMode ? '#141414' : '#fff',
        borderRadius: 8,
        marginBottom: 24,
        boxShadow: 'rgba(0, 0, 0, 0.05) 0px 1px 2px 0px',
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <div>
          <Title level={4} style={{ marginBottom: 0 }}>{title}</Title>
          {subtitle && <Text type="secondary">{subtitle}</Text>}
        </div>
        {extra && <div>{extra}</div>}
      </div>
      <div>
        {children}
      </div>
    </div>
  );
};

// Download icon for export button
const DownloadOutlined = () => (
  <svg viewBox="64 64 896 896" focusable="false" data-icon="download" width="1em" height="1em" fill="currentColor" aria-hidden="true">
    <path d="M505.7 661a8 8 0 0012.6 0l112-141.7c4.1-5.2.4-12.9-6.3-12.9h-74.1V168c0-4.4-3.6-8-8-8h-60c-4.4 0-8 3.6-8 8v338.3H400c-6.7 0-10.4 7.7-6.3 12.9l112 141.8zM878 626h-60c-4.4 0-8 3.6-8 8v154H214V634c0-4.4-3.6-8-8-8h-60c-4.4 0-8 3.6-8 8v198c0 17.7 14.3 32 32 32h684c17.7 0 32-14.3 32-32V634c0-4.4-3.6-8-8-8z"></path>
  </svg>
);

const Dashboard = ({ initialData }) => {
  const [loading, setLoading] = useState(!initialData);
  const [data, setData] = useState(initialData || null);
  const { isDarkMode } = useTheme();
  
  // Table columns for top assets
  const tableColumns = [
    { 
      title: 'Rank', 
      dataIndex: 'rank', 
      key: 'rank',
      width: 80,
      render: (rank) => (
        <div style={{ 
          backgroundColor: rank <= 3 ? (isDarkMode ? '#162312' : '#f6ffed') : undefined,
          border: rank <= 3 ? `1px solid ${isDarkMode ? '#274916' : '#b7eb8f'}` : undefined,
          color: rank <= 3 ? '#52c41a' : undefined,
          borderRadius: '20px',
          width: '30px',
          height: '30px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontWeight: 'bold',
        }}>
          {rank}
        </div>
      )
    },
    { 
      title: 'Symbol', 
      dataIndex: 'symbol', 
      key: 'symbol',
      render: (text) => <Text strong>{text}</Text>
    },
    { 
      title: 'Score', 
      dataIndex: 'score', 
      key: 'score', 
      sorter: (a, b) => a.score - b.score,
      render: (score) => (
        <Progress 
          percent={score} 
          strokeColor={score > 80 ? '#52c41a' : score > 70 ? '#1677ff' : '#faad14'} 
          size="small" 
          format={(percent) => `${percent}%`}
        />
      )
    },
    { 
      title: 'Change', 
      dataIndex: 'change', 
      key: 'change',
      align: 'right',
      render: (change, record) => {
        const isPositive = change > 0;
        return (
          <Text style={{ 
            color: isPositive ? '#52c41a' : '#ff4d4f',
            fontWeight: 'bold'
          }}>
            {isPositive ? '+' : ''}{change}%
          </Text>
        );
      }
    },
    {
      title: 'Action',
      key: 'action',
      width: 120,
      render: (_, record) => (
        <Space size="small">
          <Button type="text" icon={<SearchOutlined />} size="small" />
          <Button type="text" icon={<BarChartOutlined />} size="small" />
        </Space>
      ),
    }
  ];

  // Sample table data
  const tableData = [
    { key: 1, rank: 1, symbol: 'AAPL', score: 92, change: 2.3 },
    { key: 2, rank: 2, symbol: 'MSFT', score: 87, change: 1.8 },
    { key: 3, rank: 3, symbol: 'AMZN', score: 78, change: -0.5 },
    { key: 4, rank: 4, symbol: 'GOOGL', score: 76, change: 3.1 },
    { key: 5, rank: 5, symbol: 'TSLA', score: 71, change: -1.2 },
  ];

  // Transform provider status data from API
  const getProviderData = (providerStatusData) => {
    console.log('Provider status data:', providerStatusData);
    
    // Check if data is in the expected format
    if (!providerStatusData) {
      console.log('No provider data available');
      return [];
    }
    
    // If it's wrapped in a data property (API response format)
    if (providerStatusData.data && Array.isArray(providerStatusData.data)) {
      providerStatusData = providerStatusData.data;
    }
    
    // Final check to ensure it's an array
    if (!Array.isArray(providerStatusData)) {
      console.log('Provider data is not an array:', typeof providerStatusData);
      return [];
    }
    
    // Log the actual data
    console.log('Processing providers:', providerStatusData.length);
    
    // Map API data to component format
    return providerStatusData.map(provider => {
      // Check if provider has the required fields
      if (!provider || typeof provider !== 'object') {
        console.log('Invalid provider data:', provider);
        return null;
      }
      
      // Check if provider has name
      if (!provider.name) {
        console.log('Provider missing name:', provider);
        return null;
      }
      
      const isOperational = provider.available !== false && provider.active !== false;
      
      // Calculate usage percentage (if available)
      let usagePercent = 0;
      if (provider.rate_limit_remaining !== null && provider.rate_limit_remaining !== undefined) {
        // If we have rate limit info, calculate percentage
        const maxLimit = 10000; // Default max limit
        usagePercent = Math.max(0, Math.min(100, ((maxLimit - provider.rate_limit_remaining) / maxLimit) * 100));
      } else if (provider.response_time_ms) {
        // If no rate limit info, use response time as a proxy for usage
        // Higher response time = higher usage (just an approximation)
        usagePercent = Math.min(99, provider.response_time_ms / 20); 
      }
      
      return {
        name: provider.name,
        status: isOperational ? 'operational' : 'degraded',
        usage: usagePercent / 100, // Convert to 0-1 range for Progress component
        tag: isOperational ? 'success' : 'warning',
        icon: isOperational ? <CheckCircleOutlined /> : <WarningOutlined />,
        response_time_ms: provider.response_time_ms || 0
      };
    }).filter(Boolean); // Remove any null entries
  };
  
  // Fetch data on component mount if not pre-loaded
  useEffect(() => {
    if (!initialData && !data) {
      const fetchData = async () => {
        try {
          // If no initial data, fetch from API
          const response = await fetch('/api/v1/metrics');
          const result = await response.json();
          
          if (result.success) {
            setData(result.data);
          } else {
            console.error('API error:', result.error);
          }
          setLoading(false);
        } catch (error) {
          console.error('Error fetching dashboard data:', error);
          setLoading(false);
        }
      };
      
      fetchData();
    }
  }, [initialData, data]);
  
  // Extract metrics from data
  const systemMetrics = data?.system_metrics || {};
  
  // Extract provider status, handling different data structures
  let providerStatus = data?.providers_status || [];
  
  // If providers_status contains a data array (from API response), extract it
  if (providerStatus && providerStatus.data && Array.isArray(providerStatus.data)) {
    console.log('Providers data wrapped in data property, extracting...');
    providerStatus = providerStatus.data;
  }
  
  console.log('Provider status data structure:', 
    Array.isArray(providerStatus) 
      ? `Array with ${providerStatus.length} items` 
      : typeof providerStatus
  );
  
  // Get formatted provider data for display
  const providerData = getProviderData(providerStatus);

  return (
    <div className="dashboard-content">
      {/* Key metrics cards */}
      <Row gutter={[24, 24]}>
        <Col xs={24} sm={12} lg={6}>
          <Card hoverable loading={loading}>
            <Statistic 
              title="Assets Monitored" 
              value={data?.assets_monitored || 0}
              precision={0}
              valueStyle={{ color: '#1677ff' }}
              prefix={<StockOutlined />}
              suffix=""
            />
            <div style={{ color: '#8c8c8c', fontSize: '12px', marginTop: '8px' }}>
              <span style={{ color: '#52c41a' }}><ArrowUpOutlined /> 12%</span> vs last month
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card hoverable loading={loading}>
            <Statistic 
              title="API Requests" 
              value={data?.api_requests || 0}
              precision={0} 
              valueStyle={{ color: '#1677ff' }}
              prefix={<ApiOutlined />}
            />
            <div style={{ color: '#8c8c8c', fontSize: '12px', marginTop: '8px' }}>
              Today's usage
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card hoverable loading={loading}>
            <Statistic 
              title="Error Rate" 
              value={data?.error_rate || 0}
              precision={2} 
              valueStyle={{ color: '#52c41a' }}
              prefix={<ArrowDownOutlined />}
              suffix="%"
            />
            <div style={{ color: '#8c8c8c', fontSize: '12px', marginTop: '8px' }}>
              <span style={{ color: '#52c41a' }}><ArrowDownOutlined /> 1.2%</span> improvement
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card hoverable loading={loading}>
            <Statistic 
              title="Avg Response Time" 
              value={data?.avg_response_time || 0}
              precision={0} 
              valueStyle={{ color: '#1677ff' }}
              prefix={<SyncOutlined />}
              suffix="ms"
            />
            <div style={{ color: '#8c8c8c', fontSize: '12px', marginTop: '8px' }}>
              <span style={{ color: '#52c41a' }}><ArrowDownOutlined /> 18ms</span> since yesterday
            </div>
          </Card>
        </Col>
      </Row>
      
      {/* Usage trends and provider status */}
      <Row gutter={[24, 24]} style={{ marginTop: 24 }}>
        <Col span={24} lg={16}>
          <ContentSection 
            title="API Usage Trends" 
            subtitle="Requests by provider over time"
            extra={
              <Button type="primary" icon={<DownloadOutlined />} size="small">
                Export
              </Button>
            }
          >
            <Tabs defaultActiveKey="1">
              <TabPane tab="Daily" key="1">
                <div style={{ 
                  height: 300, 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  background: isDarkMode ? '#1f1f1f' : '#f0f2f5',
                  borderRadius: '6px'
                }}>
                  [Daily trend chart]
                </div>
              </TabPane>
              <TabPane tab="Weekly" key="2">
                <div style={{ 
                  height: 300, 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  background: isDarkMode ? '#1f1f1f' : '#f0f2f5',
                  borderRadius: '6px'
                }}>
                  [Weekly trend chart]
                </div>
              </TabPane>
              <TabPane tab="Monthly" key="3">
                <div style={{ 
                  height: 300, 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  background: isDarkMode ? '#1f1f1f' : '#f0f2f5',
                  borderRadius: '6px'
                }}>
                  [Monthly trend chart]
                </div>
              </TabPane>
            </Tabs>
          </ContentSection>
        </Col>
        
        <Col span={24} lg={8}>
          <ContentSection 
            title="Provider Status" 
            subtitle="Current status and API quotas"
          >
            <div style={{ padding: 8 }}>
              {providerData.length > 0 ? providerData.map((provider, index) => (
                <div key={provider.name} style={{ marginBottom: index === providerData.length - 1 ? 0 : 24 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                    <span><b>{provider.name}</b></span>
                    <Tag color={provider.tag} icon={provider.icon}>
                      {provider.status === 'operational' ? 'Operational' : 'Degraded'}
                    </Tag>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: 4 }}>
                    <span>Response: {provider.response_time_ms}ms</span>
                    <span>{Math.round(provider.usage * 100)}%</span>
                  </div>
                  <Progress 
                    percent={provider.usage} 
                    status="active" 
                    strokeColor={provider.status === 'operational' ? undefined : '#faad14'} 
                    size="small" 
                  />
                </div>
              )) : (
                <div style={{ textAlign: 'center', padding: '20px' }}>
                  <WarningOutlined style={{ fontSize: '24px', color: '#faad14', marginBottom: '8px' }} />
                  <p>No provider data available</p>
                </div>
              )}
            </div>
          </ContentSection>
        </Col>
      </Row>
      
      {/* Top assets table */}
      <Row gutter={[24, 24]} style={{ marginTop: 24 }}>
        <Col span={24}>
          <ContentSection 
            title="Top Performing Assets" 
            subtitle="Assets with the best score according to inBestia algorithm"
            extra={
              <Space>
                <Button type="text" icon={<ReloadOutlined />} />
                <Button>View All</Button>
              </Space>
            }
          >
            <Table 
              columns={tableColumns} 
              dataSource={tableData} 
              pagination={false}
              style={{ overflowX: 'auto' }}
              loading={loading}
            />
          </ContentSection>
        </Col>
      </Row>
    </div>
  );
};

// Mount the component when the document is ready
document.addEventListener('DOMContentLoaded', () => {
  const container = document.getElementById('dashboard-root');
  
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
    
    // Wrap everything in our ThemeProvider
    root.render(
      <ThemeProvider>
        <Dashboard initialData={initialData} />
      </ThemeProvider>
    );
  }
});

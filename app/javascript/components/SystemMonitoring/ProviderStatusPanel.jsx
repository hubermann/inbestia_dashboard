import React from 'react';
import { 
  Card, 
  Row, 
  Col, 
  Typography, 
  Statistic, 
  Badge, 
  Progress, 
  Table, 
  Tag, 
  Tooltip,
  Space
} from 'antd';
import { 
  CheckCircleOutlined, 
  ExclamationCircleOutlined, 
  CloseCircleOutlined,
  ClockCircleOutlined
} from '@ant-design/icons';

const { Title, Text } = Typography;

const ProviderStatusPanel = ({ data, compact = false }) => {
  if (!data || data.length === 0) {
    return <Text>No provider data available.</Text>;
  }
  
  // Determine provider status based on available and active flags
  const getProviderStatus = (provider) => {
    if (!provider.available) {
      return 'error';
    }
    if (!provider.active) {
      return 'warning';
    }
    if (provider.response_time_ms > 1000) {
      return 'processing';
    }
    return 'success';
  };
  
  // Get status icon based on status
  const getStatusIcon = (status) => {
    switch (status) {
      case 'success':
        return <CheckCircleOutlined style={{ color: '#52c41a' }} />;
      case 'warning':
        return <ExclamationCircleOutlined style={{ color: '#faad14' }} />;
      case 'error':
        return <CloseCircleOutlined style={{ color: '#f5222d' }} />;
      case 'processing':
        return <ClockCircleOutlined style={{ color: '#1890ff' }} />;
      default:
        return null;
    }
  };
  
  // Get status text based on provider status
  const getStatusText = (provider) => {
    if (!provider.available) {
      return 'Unavailable';
    }
    if (!provider.active) {
      return 'Inactive';
    }
    if (provider.response_time_ms > 1000) {
      return 'Slow';
    }
    return 'Operational';
  };
  
  // Format time until rate limit reset
  const formatRateLimitReset = (resetTime) => {
    if (!resetTime) return 'N/A';
    
    const now = Date.now();
    const resetTimestamp = new Date(resetTime).getTime();
    const diff = resetTimestamp - now;
    
    if (diff <= 0) return 'Now';
    
    const minutes = Math.floor(diff / 60000);
    if (minutes < 60) return `${minutes}m`;
    
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    
    return `${hours}h ${remainingMinutes}m`;
  };
  
  // Calculate usage percent from rate limits
  const calculateRateLimitPercent = (provider) => {
    if (!provider.rate_limit_remaining) {
      return 50; // Default value if not available
    }
    
    // Assume a default max limit of 500 if not provided
    const maxLimit = 500;
    const remaining = provider.rate_limit_remaining;
    
    // Calculate used percentage (inverse of remaining)
    return Math.max(0, Math.min(100, ((maxLimit - remaining) / maxLimit) * 100));
  };
  
  // Get progress bar status based on usage percentage
  const getRateLimitStatus = (percent) => {
    if (percent > 80) {
      return 'exception';
    }
    if (percent > 60) {
      return 'warning';
    }
    return 'success';
  };
  
  // Render compact version (for summary)
  if (compact) {
    return (
      <div className="provider-status-compact">
        <Title level={4}>Provider Status</Title>
        <Row gutter={[8, 8]}>
          {data.map((provider) => {
            const status = getProviderStatus(provider);
            return (
              <Col key={provider.name} span={12}>
                <Tooltip title={`${getStatusText(provider)} - ${provider.response_time_ms}ms`}>
                  <Tag 
                    icon={getStatusIcon(status)} 
                    color={status === 'success' ? 'success' : 
                           status === 'warning' ? 'warning' : 
                           status === 'error' ? 'error' : 
                           'processing'}
                    style={{ width: '100%', textAlign: 'left', padding: '5px 8px' }}
                  >
                    {provider.name}
                  </Tag>
                </Tooltip>
              </Col>
            );
          })}
        </Row>
      </div>
    );
  }
  
  // Render full panel with cards and table
  return (
    <div className="provider-status-detailed">
      {/* Provider cards */}
      <Row gutter={[16, 16]}>
        {data.map((provider) => (
          <Col xs={24} sm={12} md={8} lg={6} key={provider.name}>
            <Card 
              title={provider.name}
              extra={
                <Badge 
                  status={getProviderStatus(provider)} 
                  text={getStatusText(provider)} 
                />
              }
            >
              <Statistic 
                title="Response Time" 
                value={provider.response_time_ms} 
                suffix="ms" 
                precision={0}
                valueStyle={{ 
                  color: provider.response_time_ms > 1000 ? '#f5222d' : 
                         provider.response_time_ms > 500 ? '#faad14' : 
                         '#52c41a' 
                }}
              />
              
              <div style={{ marginTop: 15 }}>
                <Text>API Usage</Text>
                <Tooltip title={provider.rate_limit_remaining ? 
                  `${provider.rate_limit_remaining} requests remaining (resets in ${formatRateLimitReset(provider.rate_limit_reset)})` :
                  'Rate limit information not available'
                }>
                  <Progress 
                    percent={calculateRateLimitPercent(provider)} 
                    status={getRateLimitStatus(calculateRateLimitPercent(provider))}
                    size="small"
                  />
                </Tooltip>
              </div>
              
              <Row style={{ marginTop: 15 }}>
                <Col span={12}>
                  <Text type={provider.available ? 'success' : 'danger'}>
                    {provider.available ? 'Available' : 'Unavailable'}
                  </Text>
                </Col>
                <Col span={12}>
                  <Text type={provider.active ? 'success' : 'secondary'}>
                    {provider.active ? 'Active' : 'Inactive'}
                  </Text>
                </Col>
              </Row>
            </Card>
          </Col>
        ))}
      </Row>
      
      {/* Detailed table */}
      <Card title="Detailed Provider Information" style={{ marginTop: 20 }}>
        <Table 
          dataSource={data} 
          rowKey="name"
          pagination={false}
          columns={[
            {
              title: 'Provider',
              dataIndex: 'name',
              key: 'name',
            },
            {
              title: 'Type',
              dataIndex: 'type_code',
              key: 'type_code',
              render: (text) => <Tag>{text}</Tag>,
            },
            {
              title: 'Status',
              key: 'status',
              render: (_, provider) => (
                <Badge 
                  status={getProviderStatus(provider)} 
                  text={getStatusText(provider)} 
                />
              ),
              filters: [
                { text: 'Operational', value: 'success' },
                { text: 'Slow', value: 'processing' },
                { text: 'Inactive', value: 'warning' },
                { text: 'Unavailable', value: 'error' },
              ],
              onFilter: (value, record) => getProviderStatus(record) === value,
            },
            {
              title: 'Response Time',
              dataIndex: 'response_time_ms',
              key: 'response_time',
              render: (ms) => ms ? `${ms} ms` : 'N/A',
              sorter: (a, b) => {
                if (a.response_time_ms === null && b.response_time_ms === null) return 0;
                if (a.response_time_ms === null) return 1;
                if (b.response_time_ms === null) return -1;
                return a.response_time_ms - b.response_time_ms;
              },
            },
            {
              title: 'Rate Limit',
              dataIndex: 'rate_limit_remaining',
              key: 'rate_limit',
              render: (remaining, record) => {
                if (remaining === null || !record.available) return 'N/A';
                
                return (
                  <Space>
                    <span>{remaining}</span>
                    <Tooltip title={`Resets in ${formatRateLimitReset(record.rate_limit_reset)}`}>
                      <Tag color="blue">
                        {formatRateLimitReset(record.rate_limit_reset)}
                      </Tag>
                    </Tooltip>
                  </Space>
                );
              },
            },
            {
              title: 'Available',
              dataIndex: 'available',
              key: 'available',
              render: (available) => (
                <Tag color={available ? 'success' : 'error'}>
                  {available ? 'Yes' : 'No'}
                </Tag>
              ),
              filters: [
                { text: 'Available', value: true },
                { text: 'Unavailable', value: false },
              ],
              onFilter: (value, record) => record.available === value,
            },
            {
              title: 'Active',
              dataIndex: 'active',
              key: 'active',
              render: (active) => (
                <Tag color={active ? 'success' : 'default'}>
                  {active ? 'Yes' : 'No'}
                </Tag>
              ),
              filters: [
                { text: 'Active', value: true },
                { text: 'Inactive', value: false },
              ],
              onFilter: (value, record) => record.active === value,
            },
          ]}
        />
      </Card>
    </div>
  );
};

export default ProviderStatusPanel;
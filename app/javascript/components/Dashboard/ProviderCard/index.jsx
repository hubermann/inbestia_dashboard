import React from 'react';
import { Card, Typography, Space, Progress, Badge, Statistic, Divider } from 'antd';
import { CheckCircleFilled, WarningFilled, CloseCircleFilled } from '@ant-design/icons';

const { Title, Text } = Typography;

const ProviderCard = ({ 
  providerName, 
  providerLogo, 
  status, 
  apiUsage, 
  apiLimit, 
  avgLatency, 
  successRate 
}) => {
  // Helper function to determine status icon and color
  const getStatusIcon = (status) => {
    if (status === 'online') {
      return <Badge status="success" text="Online" />;
    } else if (status === 'degraded') {
      return <Badge status="warning" text="Degraded" />;
    } else {
      return <Badge status="error" text="Offline" />;
    }
  };

  // Calculate API usage percentage
  const apiUsagePercent = Math.round((apiUsage / apiLimit) * 100);
  
  // Determine API usage status color
  const getApiUsageColor = (percent) => {
    if (percent < 60) return 'success';
    if (percent < 85) return 'warning';
    return 'exception';
  };

  // Determine success rate status color
  const getSuccessRateColor = (rate) => {
    if (rate >= 95) return 'success';
    if (rate >= 80) return 'warning';
    return 'exception';
  };

  return (
    <Card 
      title={
        <Space>
          {providerLogo && <img src={providerLogo} alt={providerName} style={{ height: 24 }} />}
          <Title level={4} style={{ margin: 0 }}>{providerName}</Title>
        </Space>
      }
      className="provider-card"
      headStyle={{ backgroundColor: '#f9fafb', borderBottom: '1px solid #f0f0f0' }}
      bodyStyle={{ padding: '16px' }}
    >
      <Space direction="vertical" style={{ width: '100%' }}>
        <div className="status-row">
          <Text strong>Status:</Text>
          {getStatusIcon(status)}
        </div>
        
        <Divider style={{ margin: '12px 0' }} />
        
        <Text strong>API Usage</Text>
        <Progress 
          percent={apiUsagePercent} 
          status={getApiUsageColor(apiUsagePercent)}
          format={() => `${apiUsage}/${apiLimit}`}
          size="small"
        />
        
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '12px' }}>
          <Statistic 
            title="Avg. Latency" 
            value={avgLatency} 
            suffix="ms" 
            valueStyle={{ fontSize: '16px' }}
          />
          <Statistic 
            title="Success Rate" 
            value={successRate} 
            suffix="%" 
            valueStyle={{ 
              fontSize: '16px',
              color: getSuccessRateColor(successRate) === 'success' ? '#3f8600' : 
                     getSuccessRateColor(successRate) === 'warning' ? '#faad14' : '#cf1322'
            }}
          />
        </div>
      </Space>
    </Card>
  );
};

export default ProviderCard;
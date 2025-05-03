import React, { useEffect, useState } from 'react';
import { 
  Card, 
  Typography, 
  List, 
  Alert, 
  Badge, 
  Tag, 
  Space,
  Timeline,
  Tooltip,
  Radio,
  Empty
} from 'antd';
import { 
  CheckCircleOutlined, 
  ExclamationCircleOutlined, 
  WarningOutlined,
  InfoCircleOutlined,
  ClockCircleOutlined
} from '@ant-design/icons';

const { Title, Text, Paragraph } = Typography;

const AlertsPanel = ({ providersData, systemMetrics, reconciliationData, qualityData }) => {
  const [alerts, setAlerts] = useState([]);
  const [events, setEvents] = useState([]);
  const [viewMode, setViewMode] = useState('alerts');
  
  useEffect(() => {
    // Generate alerts and events based on the current system state
    const newAlerts = [];
    const newEvents = [];
    
    // Add timestamp for all alerts
    const now = new Date();
    
    // Check providers status
    if (providersData && providersData.length > 0) {
      providersData.forEach(provider => {
        // If provider is unavailable
        if (!provider.available) {
          newAlerts.push({
            id: `provider-${provider.name}-unavailable`,
            title: `${provider.name} provider is unavailable`,
            description: 'Provider is currently not responding to requests.',
            type: 'error',
            source: 'Provider',
            timestamp: now,
            icon: <ExclamationCircleOutlined />
          });
          
          newEvents.push({
            id: `provider-${provider.name}-unavailable-event`,
            title: `${provider.name} provider is unavailable`,
            description: 'Provider is currently not responding to requests.',
            type: 'error',
            source: 'Provider',
            timestamp: now,
            icon: <ExclamationCircleOutlined />
          });
        }
        // If provider is inactive
        else if (!provider.active) {
          newAlerts.push({
            id: `provider-${provider.name}-inactive`,
            title: `${provider.name} provider is inactive`,
            description: 'Provider is available but not actively being used.',
            type: 'warning',
            source: 'Provider',
            timestamp: now,
            icon: <WarningOutlined />
          });
          
          newEvents.push({
            id: `provider-${provider.name}-inactive-event`,
            title: `${provider.name} provider is inactive`,
            description: 'Provider is available but not actively being used.',
            type: 'warning',
            source: 'Provider',
            timestamp: now,
            icon: <WarningOutlined />
          });
        }
        // If provider has high response time
        else if (provider.response_time_ms > 1000) {
          newAlerts.push({
            id: `provider-${provider.name}-slow`,
            title: `${provider.name} provider is slow`,
            description: `Response time is ${provider.response_time_ms}ms, which is above the 1000ms threshold.`,
            type: 'warning',
            source: 'Provider',
            timestamp: now,
            icon: <ClockCircleOutlined />
          });
          
          newEvents.push({
            id: `provider-${provider.name}-slow-event`,
            title: `${provider.name} provider is responding slowly`,
            description: `Response time is ${provider.response_time_ms}ms.`,
            type: 'warning',
            source: 'Provider',
            timestamp: now,
            icon: <ClockCircleOutlined />
          });
        }
        
        // Check rate limits
        if (provider.rate_limit_remaining !== null && provider.rate_limit_remaining < 50) {
          newAlerts.push({
            id: `provider-${provider.name}-rate-limit`,
            title: `${provider.name} API rate limit is low`,
            description: `Only ${provider.rate_limit_remaining} requests remaining.`,
            type: 'warning',
            source: 'Provider',
            timestamp: now,
            icon: <WarningOutlined />
          });
          
          newEvents.push({
            id: `provider-${provider.name}-rate-limit-event`,
            title: `${provider.name} API rate limit is low`,
            description: `Only ${provider.rate_limit_remaining} requests remaining.`,
            type: 'warning',
            source: 'Provider',
            timestamp: now,
            icon: <WarningOutlined />
          });
        }
      });
    }
    
    // Check system metrics
    if (systemMetrics) {
      // CPU usage high
      if (systemMetrics.cpu_usage > 80) {
        newAlerts.push({
          id: 'system-cpu-critical',
          title: 'CPU usage is critical',
          description: `Current CPU usage is ${systemMetrics.cpu_usage}%, which is above the 80% threshold.`,
          type: 'error',
          source: 'System',
          timestamp: now,
          icon: <ExclamationCircleOutlined />
        });
        
        newEvents.push({
          id: 'system-cpu-critical-event',
          title: 'CPU usage reached critical level',
          description: `CPU usage: ${systemMetrics.cpu_usage}%`,
          type: 'error',
          source: 'System',
          timestamp: now,
          icon: <ExclamationCircleOutlined />
        });
      } 
      else if (systemMetrics.cpu_usage > 60) {
        newAlerts.push({
          id: 'system-cpu-high',
          title: 'CPU usage is high',
          description: `Current CPU usage is ${systemMetrics.cpu_usage}%, which is above the 60% threshold.`,
          type: 'warning',
          source: 'System',
          timestamp: now,
          icon: <WarningOutlined />
        });
        
        newEvents.push({
          id: 'system-cpu-high-event',
          title: 'CPU usage is high',
          description: `CPU usage: ${systemMetrics.cpu_usage}%`,
          type: 'warning',
          source: 'System',
          timestamp: now,
          icon: <WarningOutlined />
        });
      }
      
      // Memory usage high
      if (systemMetrics.memory_usage > 85) {
        newAlerts.push({
          id: 'system-memory-critical',
          title: 'Memory usage is critical',
          description: `Current memory usage is ${systemMetrics.memory_usage}%, which is above the 85% threshold.`,
          type: 'error',
          source: 'System',
          timestamp: now,
          icon: <ExclamationCircleOutlined />
        });
        
        newEvents.push({
          id: 'system-memory-critical-event',
          title: 'Memory usage reached critical level',
          description: `Memory usage: ${systemMetrics.memory_usage}%`,
          type: 'error',
          source: 'System',
          timestamp: now,
          icon: <ExclamationCircleOutlined />
        });
      } 
      else if (systemMetrics.memory_usage > 70) {
        newAlerts.push({
          id: 'system-memory-high',
          title: 'Memory usage is high',
          description: `Current memory usage is ${systemMetrics.memory_usage}%, which is above the 70% threshold.`,
          type: 'warning',
          source: 'System',
          timestamp: now,
          icon: <WarningOutlined />
        });
        
        newEvents.push({
          id: 'system-memory-high-event',
          title: 'Memory usage is high',
          description: `Memory usage: ${systemMetrics.memory_usage}%`,
          type: 'warning',
          source: 'System',
          timestamp: now,
          icon: <WarningOutlined />
        });
      }
      
      // Cache hit ratio low
      if (systemMetrics.cache_hit_ratio < 0.4) {
        newAlerts.push({
          id: 'system-cache-critical',
          title: 'Cache hit ratio is critically low',
          description: `Current cache hit ratio is ${(systemMetrics.cache_hit_ratio * 100).toFixed(1)}%, which is below the 40% threshold.`,
          type: 'error',
          source: 'System',
          timestamp: now,
          icon: <ExclamationCircleOutlined />
        });
        
        newEvents.push({
          id: 'system-cache-critical-event',
          title: 'Cache hit ratio is critically low',
          description: `Cache hit ratio: ${(systemMetrics.cache_hit_ratio * 100).toFixed(1)}%`,
          type: 'error',
          source: 'System',
          timestamp: now,
          icon: <ExclamationCircleOutlined />
        });
      } 
      else if (systemMetrics.cache_hit_ratio < 0.7) {
        newAlerts.push({
          id: 'system-cache-low',
          title: 'Cache hit ratio is low',
          description: `Current cache hit ratio is ${(systemMetrics.cache_hit_ratio * 100).toFixed(1)}%, which is below the 70% threshold.`,
          type: 'warning',
          source: 'System',
          timestamp: now,
          icon: <WarningOutlined />
        });
        
        newEvents.push({
          id: 'system-cache-low-event',
          title: 'Cache hit ratio is low',
          description: `Cache hit ratio: ${(systemMetrics.cache_hit_ratio * 100).toFixed(1)}%`,
          type: 'warning',
          source: 'System',
          timestamp: now,
          icon: <WarningOutlined />
        });
      }
    }
    
    // Check reconciliation metrics
    if (reconciliationData && reconciliationData.length > 0) {
      // Look for symbols with high inconsistency percentages
      reconciliationData.forEach(record => {
        const inconsistencyPercent = (record.inconsistencies / record.total_records) * 100;
        
        if (inconsistencyPercent > 1) {
          newAlerts.push({
            id: `reconciliation-${record.symbol}-critical`,
            title: `High inconsistencies in ${record.symbol} (${record.timeframe})`,
            description: `${record.inconsistencies} inconsistencies found (${inconsistencyPercent.toFixed(2)}%).`,
            type: 'error',
            source: 'Reconciliation',
            timestamp: new Date(record.completed_at),
            icon: <ExclamationCircleOutlined />
          });
          
          newEvents.push({
            id: `reconciliation-${record.symbol}-critical-event`,
            title: `High inconsistencies in ${record.symbol}`,
            description: `${record.inconsistencies} inconsistencies (${inconsistencyPercent.toFixed(2)}%) in ${record.timeframe} timeframe.`,
            type: 'error',
            source: 'Reconciliation',
            timestamp: new Date(record.completed_at),
            icon: <ExclamationCircleOutlined />
          });
        } 
        else if (inconsistencyPercent > 0.5) {
          newAlerts.push({
            id: `reconciliation-${record.symbol}-warning`,
            title: `Inconsistencies in ${record.symbol} (${record.timeframe})`,
            description: `${record.inconsistencies} inconsistencies found (${inconsistencyPercent.toFixed(2)}%).`,
            type: 'warning',
            source: 'Reconciliation',
            timestamp: new Date(record.completed_at),
            icon: <WarningOutlined />
          });
          
          newEvents.push({
            id: `reconciliation-${record.symbol}-warning-event`,
            title: `Inconsistencies in ${record.symbol}`,
            description: `${record.inconsistencies} inconsistencies (${inconsistencyPercent.toFixed(2)}%) in ${record.timeframe} timeframe.`,
            type: 'warning',
            source: 'Reconciliation',
            timestamp: new Date(record.completed_at),
            icon: <WarningOutlined />
          });
        }
      });
      
      // Add successful reconciliation events
      const latestReconciliation = reconciliationData.reduce((latest, item) => {
        const itemDate = new Date(item.completed_at);
        return latest > itemDate ? latest : itemDate;
      }, new Date(0));
      
      newEvents.push({
        id: 'reconciliation-completed-event',
        title: 'Reconciliation completed',
        description: `Reconciled ${reconciliationData.length} symbols.`,
        type: 'success',
        source: 'Reconciliation',
        timestamp: latestReconciliation,
        icon: <CheckCircleOutlined />
      });
    }
    
    // Check data quality metrics
    if (qualityData && qualityData.providers && qualityData.providers.length > 0) {
      qualityData.providers.forEach(provider => {
        // Calculate overall quality
        const overallQuality = (
          provider.metrics.completeness * 0.25 + 
          provider.metrics.consistency * 0.25 + 
          provider.metrics.accuracy * 0.3 + 
          provider.metrics.timeliness * 0.2
        );
        
        if (overallQuality < 0.8) {
          newAlerts.push({
            id: `quality-${provider.name}-critical`,
            title: `${provider.name} data quality is critical`,
            description: `Overall quality is ${(overallQuality * 100).toFixed(1)}%, which is below the 80% threshold.`,
            type: 'error',
            source: 'Data Quality',
            timestamp: now,
            icon: <ExclamationCircleOutlined />
          });
          
          newEvents.push({
            id: `quality-${provider.name}-critical-event`,
            title: `${provider.name} data quality is critical`,
            description: `Overall quality: ${(overallQuality * 100).toFixed(1)}%`,
            type: 'error',
            source: 'Data Quality',
            timestamp: now,
            icon: <ExclamationCircleOutlined />
          });
        } 
        else if (overallQuality < 0.9) {
          newAlerts.push({
            id: `quality-${provider.name}-warning`,
            title: `${provider.name} data quality is low`,
            description: `Overall quality is ${(overallQuality * 100).toFixed(1)}%, which is below the 90% threshold.`,
            type: 'warning',
            source: 'Data Quality',
            timestamp: now,
            icon: <WarningOutlined />
          });
          
          newEvents.push({
            id: `quality-${provider.name}-warning-event`,
            title: `${provider.name} data quality is low`,
            description: `Overall quality: ${(overallQuality * 100).toFixed(1)}%`,
            type: 'warning',
            source: 'Data Quality',
            timestamp: now,
            icon: <WarningOutlined />
          });
        }
      });
    }
    
    // Add some informational events if there are no issues
    if (newAlerts.length === 0) {
      newEvents.push({
        id: 'system-healthy-event',
        title: 'System is healthy',
        description: 'All components are functioning normally.',
        type: 'success',
        source: 'System',
        timestamp: now,
        icon: <CheckCircleOutlined />
      });
    }
    
    // Sort events by timestamp (newest first)
    newEvents.sort((a, b) => b.timestamp - a.timestamp);
    
    // Update state
    setAlerts(newAlerts);
    setEvents(newEvents);
  }, [providersData, systemMetrics, reconciliationData, qualityData]);
  
  // Handle view mode change
  const handleViewModeChange = (e) => {
    setViewMode(e.target.value);
  };
  
  // Format timestamp
  const formatTimestamp = (timestamp) => {
    return new Date(timestamp).toLocaleString();
  };
  
  // Get alert/event type color
  const getTypeColor = (type) => {
    switch (type) {
      case 'error':
        return 'error';
      case 'warning':
        return 'warning';
      case 'info':
        return 'processing';
      case 'success':
        return 'success';
      default:
        return 'default';
    }
  };
  
  // Get alert/event type icon
  const getTypeIcon = (type) => {
    switch (type) {
      case 'error':
        return <ExclamationCircleOutlined />;
      case 'warning':
        return <WarningOutlined />;
      case 'info':
        return <InfoCircleOutlined />;
      case 'success':
        return <CheckCircleOutlined />;
      default:
        return null;
    }
  };
  
  // Render alerts view
  const renderAlerts = () => {
    if (alerts.length === 0) {
      return (
        <Empty 
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description="No alerts at this time. All systems operational."
        />
      );
    }
    
    return (
      <List
        itemLayout="horizontal"
        dataSource={alerts}
        renderItem={alert => (
          <List.Item>
            <Alert
              message={alert.title}
              description={
                <div>
                  <div>{alert.description}</div>
                  <div style={{ marginTop: '8px' }}>
                    <Space>
                      <Tag color="blue">{alert.source}</Tag>
                      <Text type="secondary">{formatTimestamp(alert.timestamp)}</Text>
                    </Space>
                  </div>
                </div>
              }
              type={alert.type}
              showIcon
            />
          </List.Item>
        )}
      />
    );
  };
  
  // Render events timeline
  const renderEventsTimeline = () => {
    if (events.length === 0) {
      return (
        <Empty 
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description="No events recorded."
        />
      );
    }
    
    return (
      <Timeline mode="left">
        {events.map(event => (
          <Timeline.Item 
            key={event.id}
            color={getTypeColor(event.type)}
            dot={event.icon || getTypeIcon(event.type)}
          >
            <div>
              <Text strong>{event.title}</Text>
              <div>{event.description}</div>
              <div style={{ marginTop: '4px' }}>
                <Space>
                  <Tag color="blue">{event.source}</Tag>
                  <Text type="secondary">{formatTimestamp(event.timestamp)}</Text>
                </Space>
              </div>
            </div>
          </Timeline.Item>
        ))}
      </Timeline>
    );
  };
  
  return (
    <div className="alerts-panel">
      <Card 
        title="System Alerts & Events" 
        extra={
          <Radio.Group value={viewMode} onChange={handleViewModeChange}>
            <Radio.Button value="alerts">
              Alerts 
              {alerts.length > 0 && (
                <Badge 
                  count={alerts.length} 
                  style={{ marginLeft: '8px', backgroundColor: '#ff4d4f' }} 
                />
              )}
            </Radio.Button>
            <Radio.Button value="events">
              Event History
              <Badge 
                count={events.length} 
                style={{ marginLeft: '8px', backgroundColor: '#1890ff' }} 
              />
            </Radio.Button>
          </Radio.Group>
        }
      >
        <div style={{ marginBottom: '16px' }}>
          <Paragraph>
            {viewMode === 'alerts' 
              ? 'Current system alerts requiring attention.' 
              : 'Timeline of recent system events and status changes.'}
          </Paragraph>
          
          {/* Alert summary */}
          {viewMode === 'alerts' && alerts.length > 0 && (
            <div style={{ marginBottom: '16px' }}>
              <Space>
                <Tooltip title="Critical alerts">
                  <Badge 
                    count={alerts.filter(a => a.type === 'error').length} 
                    style={{ backgroundColor: '#ff4d4f' }}
                  />
                </Tooltip>
                <Tooltip title="Warning alerts">
                  <Badge 
                    count={alerts.filter(a => a.type === 'warning').length} 
                    style={{ backgroundColor: '#faad14' }}
                  />
                </Tooltip>
                <Tooltip title="Info alerts">
                  <Badge 
                    count={alerts.filter(a => a.type === 'info').length} 
                    style={{ backgroundColor: '#1890ff' }}
                  />
                </Tooltip>
              </Space>
            </div>
          )}
        </div>
        
        {/* Render content based on view mode */}
        {viewMode === 'alerts' ? renderAlerts() : renderEventsTimeline()}
      </Card>
    </div>
  );
};

export default AlertsPanel;
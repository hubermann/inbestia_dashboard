import React from 'react';
import { 
  Card, 
  Row, 
  Col, 
  Typography, 
  Statistic, 
  Progress, 
  Tooltip,
  Divider
} from 'antd';
import { 
  DashboardOutlined, 
  DatabaseOutlined, 
  ThunderboltOutlined,
  AreaChartOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined
} from '@ant-design/icons';

const { Title, Text } = Typography;

const SystemMetricsPanel = ({ data, compact = false }) => {
  if (!data) {
    return <Text>No system metrics available.</Text>;
  }
  
  // Get color based on threshold values
  const getColorByThreshold = (value, lowThreshold, highThreshold) => {
    if (value >= highThreshold) {
      return '#f5222d'; // red
    } else if (value >= lowThreshold) {
      return '#faad14'; // yellow/orange
    } else {
      return '#52c41a'; // green
    }
  };
  
  // Get trend icon based on value and threshold
  const getTrendIcon = (value, threshold, isHigherBetter = false) => {
    const isHigh = value >= threshold;
    
    if ((isHigh && !isHigherBetter) || (!isHigh && isHigherBetter)) {
      return <ArrowUpOutlined style={{ color: '#f5222d' }} />;
    } else {
      return <ArrowDownOutlined style={{ color: '#52c41a' }} />;
    }
  };
  
  // Thresholds for different metrics
  const thresholds = {
    cpu: { low: 60, high: 80 },
    memory: { low: 70, high: 85 },
    db_connections: { low: 15, high: 25 },
    cache_hit_ratio: { low: 0.7, high: 0.4 }, // Note: For cache, higher is better
  };
  
  // Calculate cache hit ratio as percentage - ensure it's correctly formatted
  const cacheHitPercent = data.cache_hit_ratio ? parseFloat((data.cache_hit_ratio * 100).toFixed(1)) : 0;
  
  // Render compact version (for summary)
  if (compact) {
    return (
      <div className="system-metrics-compact">
        <Title level={4}>System Resources</Title>
        <Row gutter={[16, 8]}>
          <Col span={12}>
            <Tooltip title={`CPU Usage: ${data.cpu_usage}%`}>
              <Progress 
                type="dashboard"
                width={80}
                percent={Math.round(data.cpu_usage)}
                format={percent => `${percent}%`}
                strokeColor={getColorByThreshold(
                  data.cpu_usage, 
                  thresholds.cpu.low, 
                  thresholds.cpu.high
                )}
              />
            </Tooltip>
            <div style={{ textAlign: 'center', marginTop: 5 }}>
              <Text>CPU</Text>
            </div>
          </Col>
          <Col span={12}>
            <Tooltip title={`Memory Usage: ${data.memory_usage}%`}>
              <Progress 
                type="dashboard"
                width={80}
                percent={Math.round(data.memory_usage)}
                format={percent => `${percent}%`}
                strokeColor={getColorByThreshold(
                  data.memory_usage, 
                  thresholds.memory.low, 
                  thresholds.memory.high
                )}
              />
            </Tooltip>
            <div style={{ textAlign: 'center', marginTop: 5 }}>
              <Text>Memory</Text>
            </div>
          </Col>
        </Row>
      </div>
    );
  }
  
  // Render full panel
  return (
    <div className="system-metrics-detailed">
      <Row gutter={[16, 16]}>
        <Col xs={24} md={12}>
          <Card title="System Resources">
            <Row gutter={[24, 24]}>
              <Col xs={24} sm={12}>
                <Statistic 
                  title="CPU Usage"
                  value={data.cpu_usage}
                  suffix="%"
                  precision={1}
                  valueStyle={{ 
                    color: getColorByThreshold(
                      data.cpu_usage, 
                      thresholds.cpu.low, 
                      thresholds.cpu.high
                    )
                  }}
                  prefix={<DashboardOutlined />}
                />
                <Tooltip title={`${data.cpu_usage}% CPU usage`}>
                  <Progress 
                    percent={data.cpu_usage} 
                    status={
                      data.cpu_usage >= thresholds.cpu.high ? 'exception' : 
                      data.cpu_usage >= thresholds.cpu.low ? 'warning' : 
                      'success'
                    }
                    strokeColor={getColorByThreshold(
                      data.cpu_usage, 
                      thresholds.cpu.low, 
                      thresholds.cpu.high
                    )}
                  />
                </Tooltip>
              </Col>
              <Col xs={24} sm={12}>
                <Statistic 
                  title="Memory Usage"
                  value={data.memory_usage}
                  suffix="%"
                  precision={1}
                  valueStyle={{ 
                    color: getColorByThreshold(
                      data.memory_usage, 
                      thresholds.memory.low, 
                      thresholds.memory.high
                    )
                  }}
                  prefix={<DatabaseOutlined />}
                />
                <Tooltip title={`${data.memory_usage}% memory usage`}>
                  <Progress 
                    percent={data.memory_usage} 
                    status={
                      data.memory_usage >= thresholds.memory.high ? 'exception' : 
                      data.memory_usage >= thresholds.memory.low ? 'warning' : 
                      'success'
                    }
                    strokeColor={getColorByThreshold(
                      data.memory_usage, 
                      thresholds.memory.low, 
                      thresholds.memory.high
                    )}
                  />
                </Tooltip>
              </Col>
            </Row>
          </Card>
        </Col>
        
        <Col xs={24} md={12}>
          <Card title="Performance">
            <Row gutter={[24, 24]}>
              <Col xs={24} sm={12}>
                <Statistic 
                  title="Database Connections" 
                  value={data.database_connections} 
                  prefix={<DatabaseOutlined />}
                  valueStyle={{ 
                    color: getColorByThreshold(
                      data.database_connections, 
                      thresholds.db_connections.low, 
                      thresholds.db_connections.high
                    )
                  }}
                />
                <Tooltip title={`${data.database_connections} active database connections`}>
                  <Progress 
                    percent={(data.database_connections / 30) * 100} // Assuming max of 30 connections
                    status={
                      data.database_connections >= thresholds.db_connections.high ? 'exception' : 
                      data.database_connections >= thresholds.db_connections.low ? 'warning' : 
                      'success'
                    }
                    strokeColor={getColorByThreshold(
                      data.database_connections, 
                      thresholds.db_connections.low, 
                      thresholds.db_connections.high
                    )}
                  />
                </Tooltip>
              </Col>
              <Col xs={24} sm={12}>
                <Statistic 
                  title="Cache Hit Ratio" 
                  value={cacheHitPercent} 
                  suffix="%" 
                  prefix={<ThunderboltOutlined />}
                  valueStyle={{ 
                    color: data.cache_hit_ratio >= thresholds.cache_hit_ratio.low ? '#52c41a' : 
                           data.cache_hit_ratio >= thresholds.cache_hit_ratio.high ? '#faad14' : 
                           '#f5222d'
                  }}
                />
                <Tooltip title={`Cache hit ratio: ${cacheHitPercent}%`}>
                  <Progress 
                    percent={data.cache_hit_ratio * 100} 
                    status={
                      data.cache_hit_ratio >= thresholds.cache_hit_ratio.low ? 'success' : 
                      data.cache_hit_ratio >= thresholds.cache_hit_ratio.high ? 'warning' : 
                      'exception'
                    }
                    strokeColor={
                      data.cache_hit_ratio >= thresholds.cache_hit_ratio.low ? '#52c41a' : 
                      data.cache_hit_ratio >= thresholds.cache_hit_ratio.high ? '#faad14' : 
                      '#f5222d'
                    }
                  />
                </Tooltip>
              </Col>
            </Row>
            
            <Divider />
            
            <Row gutter={[24, 0]}>
              <Col xs={24} sm={12}>
                <Statistic 
                  title="Active Requests" 
                  value={data.active_requests} 
                  prefix={<AreaChartOutlined />}
                  valueStyle={{ 
                    color: data.active_requests >= 20 ? '#f5222d' : 
                           data.active_requests >= 10 ? '#faad14' : 
                           '#52c41a'
                  }}
                />
              </Col>
              <Col xs={24} sm={12}>
                <Statistic 
                  title="Overall Efficiency" 
                  value={calculateEfficiency(data)} 
                  suffix="%" 
                  precision={0}
                  valueStyle={{ 
                    color: calculateEfficiency(data) >= 80 ? '#52c41a' : 
                           calculateEfficiency(data) >= 60 ? '#faad14' : 
                           '#f5222d'
                  }}
                />
              </Col>
            </Row>
          </Card>
        </Col>
      </Row>
      
      {/* Performance metrics card */}
      <Card title="Performance Analysis" style={{ marginTop: 16 }}>
        <Row gutter={[16, 16]}>
          <Col xs={24} md={8}>
            <Card>
              <Statistic
                title="CPU Usage"
                value={data.cpu_usage}
                precision={1}
                valueStyle={{ color: data.cpu_usage >= 70 ? '#cf1322' : '#3f8600' }}
                prefix={getTrendIcon(data.cpu_usage, 70)}
                suffix="%"
              />
              <div style={{ marginTop: 10 }}>
                <Text type={data.cpu_usage >= 70 ? 'danger' : 'success'}>
                  {data.cpu_usage >= 70 ? 'High CPU usage' : 'Normal CPU levels'}
                </Text>
              </div>
            </Card>
          </Col>
          <Col xs={24} md={8}>
            <Card>
              <Statistic
                title="Memory Usage"
                value={data.memory_usage}
                precision={1}
                valueStyle={{ color: data.memory_usage >= 80 ? '#cf1322' : '#3f8600' }}
                prefix={getTrendIcon(data.memory_usage, 80)}
                suffix="%"
              />
              <div style={{ marginTop: 10 }}>
                <Text type={data.memory_usage >= 80 ? 'danger' : 'success'}>
                  {data.memory_usage >= 80 ? 'Critical memory levels' : 'Normal memory levels'}
                </Text>
              </div>
            </Card>
          </Col>
          <Col xs={24} md={8}>
            <Card>
              <Statistic
                title="Cache Hit Ratio"
                value={cacheHitPercent}
                precision={1}
                valueStyle={{ color: data.cache_hit_ratio < 0.6 ? '#cf1322' : '#3f8600' }}
                prefix={getTrendIcon(data.cache_hit_ratio, 0.6, true)}
                suffix="%"
              />
              <div style={{ marginTop: 10 }}>
                <Text type={data.cache_hit_ratio < 0.6 ? 'danger' : 'success'}>
                  {data.cache_hit_ratio < 0.6 ? 'Low cache hit ratio' : 'Good cache performance'}
                </Text>
              </div>
            </Card>
          </Col>
        </Row>
      </Card>
    </div>
  );
};

// Calculate overall efficiency metric
const calculateEfficiency = (data) => {
  // Simple formula to calculate "efficiency" score
  const cpuScore = 100 - data.cpu_usage; // Lower CPU usage is better
  const memoryScore = 100 - data.memory_usage; // Lower memory usage is better
  const cacheScore = data.cache_hit_ratio * 100; // Higher cache hit ratio is better
  
  // Weighted average
  return Math.round((cpuScore * 0.4) + (memoryScore * 0.3) + (cacheScore * 0.3));
};

export default SystemMetricsPanel;
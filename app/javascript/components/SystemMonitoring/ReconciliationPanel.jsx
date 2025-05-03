import React, { useState } from 'react';
import { 
  Card, 
  Row, 
  Col, 
  Typography, 
  Table, 
  Tag, 
  Badge, 
  Progress, 
  Tooltip,
  Statistic,
  Select,
  Empty,
  Alert,
  Space,
  Button
} from 'antd';
import { 
  CheckCircleOutlined, 
  WarningOutlined, 
  ClockCircleOutlined,
  SyncOutlined,
  AreaChartOutlined
} from '@ant-design/icons';

const { Title, Text, Paragraph } = Typography;
const { Option } = Select;

const ReconciliationPanel = ({ data }) => {
  const [selectedSymbol, setSelectedSymbol] = useState(null);
  const [selectedTimeframe, setSelectedTimeframe] = useState(null);
  
  // If no data available
  if (!data || data.length === 0) {
    return (
      <Empty
        image={Empty.PRESENTED_IMAGE_SIMPLE}
        description="No reconciliation data available."
      />
    );
  }
  
  // Format date
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString();
  };
  
  // Calculate inconsistency percentage
  const calculateInconsistencyPercent = (inconsistencies, totalRecords) => {
    if (totalRecords === 0) return 0;
    return (inconsistencies / totalRecords) * 100;
  };
  
  // Get status based on inconsistency percentage
  const getInconsistencyStatus = (percent) => {
    if (percent === 0) {
      return 'success';
    } else if (percent < 0.5) {
      return 'processing';
    } else if (percent < 1) {
      return 'warning';
    } else {
      return 'error';
    }
  };
  
  // Calculate overall statistics
  const calculateStats = () => {
    // Total records
    const totalRecords = data.reduce((sum, item) => sum + item.total_records, 0);
    
    // Total inconsistencies
    const totalInconsistencies = data.reduce((sum, item) => sum + item.inconsistencies, 0);
    
    // Inconsistency percentage
    const inconsistencyPercent = calculateInconsistencyPercent(totalInconsistencies, totalRecords);
    
    // Problem symbols (more than 0.5% inconsistencies)
    const problemSymbols = data.filter(item => {
      const percent = calculateInconsistencyPercent(item.inconsistencies, item.total_records);
      return percent > 0.5;
    }).length;
    
    // Perfect symbols (0 inconsistencies)
    const perfectSymbols = data.filter(item => item.inconsistencies === 0).length;
    
    return {
      totalRecords,
      totalInconsistencies,
      inconsistencyPercent,
      problemSymbols,
      perfectSymbols
    };
  };
  
  // Extract unique symbols and timeframes for filters
  const uniqueSymbols = [...new Set(data.map(item => item.symbol))];
  const uniqueTimeframes = [...new Set(data.map(item => item.timeframe))];
  
  // Get overall statistics
  const stats = calculateStats();
  
  // Table columns
  const columns = [
    {
      title: 'Symbol',
      dataIndex: 'symbol',
      key: 'symbol',
      render: (text) => <Tag>{text}</Tag>,
      filters: uniqueSymbols.map(symbol => ({ text: symbol, value: symbol })),
      onFilter: (value, record) => record.symbol === value,
    },
    {
      title: 'Timeframe',
      dataIndex: 'timeframe',
      key: 'timeframe',
      render: (text) => <Tag color="blue">{text}</Tag>,
      filters: uniqueTimeframes.map(tf => ({ text: tf, value: tf })),
      onFilter: (value, record) => record.timeframe === value,
    },
    {
      title: 'Records',
      dataIndex: 'total_records',
      key: 'total_records',
      sorter: (a, b) => a.total_records - b.total_records,
    },
    {
      title: 'Inconsistencies',
      dataIndex: 'inconsistencies',
      key: 'inconsistencies',
      render: (text, record) => {
        const percent = calculateInconsistencyPercent(text, record.total_records);
        const status = getInconsistencyStatus(percent);
        
        return (
          <>
            <Badge 
              status={status} 
              text={text}
            />
            {text > 0 && (
              <span style={{ marginLeft: 8 }}>
                ({percent.toFixed(2)}%)
              </span>
            )}
          </>
        );
      },
      sorter: (a, b) => a.inconsistencies - b.inconsistencies,
    },
    {
      title: 'Quality',
      key: 'quality',
      render: (_, record) => {
        const percent = 100 - calculateInconsistencyPercent(record.inconsistencies, record.total_records);
        const status = getInconsistencyStatus(100 - percent);
        
        return (
          <Tooltip title={`${percent.toFixed(2)}% records without inconsistencies`}>
            <Progress 
              percent={percent} 
              size="small"
              status={status === 'error' ? 'exception' : status}
              format={() => `${percent.toFixed(1)}%`}
            />
          </Tooltip>
        );
      },
      sorter: (a, b) => {
        const percentA = calculateInconsistencyPercent(a.inconsistencies, a.total_records);
        const percentB = calculateInconsistencyPercent(b.inconsistencies, b.total_records);
        return percentA - percentB;
      },
    },
    {
      title: 'Completed',
      dataIndex: 'completed_at',
      key: 'completed_at',
      render: (text) => formatDate(text),
      sorter: (a, b) => new Date(a.completed_at) - new Date(b.completed_at),
    },
  ];
  
  // Filter data based on selected filters
  const filteredData = data.filter(item => {
    if (selectedSymbol && item.symbol !== selectedSymbol) {
      return false;
    }
    if (selectedTimeframe && item.timeframe !== selectedTimeframe) {
      return false;
    }
    return true;
  });
  
  return (
    <div className="reconciliation-panel">
      {/* Statistics summary */}
      <Row gutter={[16, 16]}>
        <Col xs={24} md={6}>
          <Card>
            <Statistic 
              title="Total Records"
              value={stats.totalRecords}
              prefix={<AreaChartOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} md={6}>
          <Card>
            <Statistic 
              title="Inconsistencies"
              value={stats.totalInconsistencies}
              valueStyle={{ color: stats.totalInconsistencies > 0 ? '#faad14' : '#52c41a' }}
              prefix={stats.totalInconsistencies > 0 ? <WarningOutlined /> : <CheckCircleOutlined />}
              suffix={stats.totalInconsistencies > 0 ? `(${stats.inconsistencyPercent.toFixed(2)}%)` : ''}
            />
          </Card>
        </Col>
        <Col xs={24} md={6}>
          <Card>
            <Statistic 
              title="Perfect Symbols"
              value={stats.perfectSymbols}
              valueStyle={{ color: '#52c41a' }}
              prefix={<CheckCircleOutlined />}
              suffix={`of ${uniqueSymbols.length}`}
            />
          </Card>
        </Col>
        <Col xs={24} md={6}>
          <Card>
            <Statistic 
              title="Problem Symbols"
              value={stats.problemSymbols}
              valueStyle={{ color: stats.problemSymbols > 0 ? '#faad14' : '#52c41a' }}
              prefix={stats.problemSymbols > 0 ? <WarningOutlined /> : <CheckCircleOutlined />}
              suffix={`of ${uniqueSymbols.length}`}
            />
          </Card>
        </Col>
      </Row>
      
      {/* Alerts */}
      {stats.problemSymbols > 0 && (
        <Alert
          message="Data inconsistencies detected"
          description={`${stats.problemSymbols} symbols have more than 0.5% inconsistencies. Review these data points for potential issues.`}
          type="warning"
          showIcon
          style={{ marginTop: 16, marginBottom: 16 }}
        />
      )}
      
      {/* Filters */}
      <Card title="Filters" style={{ marginTop: 16 }}>
        <Row gutter={[16, 16]}>
          <Col xs={24} md={8}>
            <Text>Symbol:</Text>
            <Select 
              style={{ width: 200, marginLeft: 8 }}
              placeholder="All symbols"
              allowClear
              value={selectedSymbol}
              onChange={setSelectedSymbol}
            >
              {uniqueSymbols.map(symbol => (
                <Option key={symbol} value={symbol}>{symbol}</Option>
              ))}
            </Select>
          </Col>
          <Col xs={24} md={8}>
            <Text>Timeframe:</Text>
            <Select 
              style={{ width: 200, marginLeft: 8 }}
              placeholder="All timeframes"
              allowClear
              value={selectedTimeframe}
              onChange={setSelectedTimeframe}
            >
              {uniqueTimeframes.map(timeframe => (
                <Option key={timeframe} value={timeframe}>{timeframe}</Option>
              ))}
            </Select>
          </Col>
          <Col xs={24} md={8} style={{ textAlign: 'right' }}>
            <Button 
              type="primary" 
              icon={<SyncOutlined />}
              onClick={() => {
                setSelectedSymbol(null);
                setSelectedTimeframe(null);
              }}
            >
              Reset Filters
            </Button>
          </Col>
        </Row>
      </Card>
      
      {/* Reconciliation data table */}
      <Card 
        title="Reconciliation Metrics" 
        style={{ marginTop: 16 }}
        extra={
          <Space>
            <Tag color="blue">
              <ClockCircleOutlined /> Last reconciliation: {
                data.length > 0 ? formatDate(
                  data.reduce((latest, item) => {
                    const itemDate = new Date(item.completed_at);
                    return latest > itemDate ? latest : itemDate;
                  }, new Date(0))
                ) : 'N/A'
              }
            </Tag>
          </Space>
        }
      >
        <Table
          dataSource={filteredData}
          columns={columns}
          rowKey={(record) => `${record.symbol}-${record.timeframe}`}
          pagination={{ pageSize: 10 }}
        />
      </Card>
    </div>
  );
};

export default ReconciliationPanel;
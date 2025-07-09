// historical_data page component
import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { 
  ConfigProvider, 
  theme, 
  Card, 
  Row, 
  Col,
  Select,
  Button,
  Table,
  Typography,
  Space,
  Statistic,
  Spin,
  message,
  DatePicker,
  Radio,
  Divider,
  Tag
} from 'antd';
import {
  SearchOutlined,
  DownloadOutlined,
  LineChartOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
  InfoCircleOutlined,
  BarChartOutlined
} from '@ant-design/icons';
import TimeframeService, { DEFAULT_TIMEFRAME } from '../config/timeframes';

const { Title, Text, Paragraph } = Typography;
const { Option } = Select;
const { RangePicker } = DatePicker;

const HistoricalData = ({ initialData }) => {
  const [data, setData] = useState(initialData || null);
  const [loading, setLoading] = useState(false);
  const [selectedSymbol, setSelectedSymbol] = useState('');
  const [timeframe, setTimeframe] = useState(DEFAULT_TIMEFRAME);
  const [period, setPeriod] = useState('30d');
  const [historicalData, setHistoricalData] = useState(null);
  const [chartType, setChartType] = useState('candlestick');

  const fetchHistoricalData = async () => {
    if (!selectedSymbol) {
      message.warning('Please select a symbol');
      return;
    }

    setLoading(true);
    
    try {
      const response = await fetch('/api/v1/historical_data/fetch', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': document.querySelector('[name="csrf-token"]').content
        },
        body: JSON.stringify({
          symbol: selectedSymbol,
          timeframe: timeframe,
          period: period
        })
      });

      const result = await response.json();
      
      if (result.success) {
        setHistoricalData(result);
        message.success(`Historical data loaded for ${result.symbol}`);
      } else {
        message.error(result.error || 'Failed to fetch historical data');
      }
    } catch (error) {
      console.error('Error fetching historical data:', error);
      message.error('Failed to fetch historical data');
    } finally {
      setLoading(false);
    }
  };

  const downloadData = () => {
    if (!historicalData?.data) return;
    
    const csvContent = [
      ['Date', 'Open', 'High', 'Low', 'Close', 'Volume'].join(','),
      ...historicalData.data.map(row => 
        [row.date, row.open, row.high, row.low, row.close, row.volume].join(',')
      )
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${selectedSymbol}_${timeframe}_${period}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    
    message.success('Data downloaded successfully');
  };

  const tableColumns = [
    {
      title: 'Date',
      dataIndex: 'date',
      key: 'date',
      render: (date) => new Date(date).toLocaleDateString()
    },
    {
      title: 'Open',
      dataIndex: 'open',
      key: 'open',
      render: (value) => `$${value.toFixed(2)}`
    },
    {
      title: 'High',
      dataIndex: 'high',
      key: 'high',
      render: (value) => `$${value.toFixed(2)}`
    },
    {
      title: 'Low',
      dataIndex: 'low',
      key: 'low',
      render: (value) => `$${value.toFixed(2)}`
    },
    {
      title: 'Close',
      dataIndex: 'close',
      key: 'close',
      render: (value) => `$${value.toFixed(2)}`
    },
    {
      title: 'Volume',
      dataIndex: 'volume',
      key: 'volume',
      render: (value) => value.toLocaleString()
    }
  ];

  const renderSummaryStats = () => {
    if (!historicalData?.summary) return null;
    
    const { summary } = historicalData;
    const isPositive = summary.price_change_pct >= 0;
    
    return (
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Current Price"
              value={summary.current_price}
              precision={2}
              prefix="$"
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Price Change"
              value={summary.price_change_pct}
              precision={2}
              suffix="%"
              prefix={isPositive ? <ArrowUpOutlined /> : <ArrowDownOutlined />}
              valueStyle={{ color: isPositive ? '#52c41a' : '#ff4d4f' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="High/Low"
              value={`${summary.high} / ${summary.low}`}
              prefix="$"
              formatter={(value) => value}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Avg Volume"
              value={summary.avg_volume}
              formatter={(value) => value.toLocaleString()}
            />
          </Card>
        </Col>
      </Row>
    );
  };

  return (
    <div className="historical-data-content">
      <Card>
        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          <div>
            <Title level={4}>Historical Data</Title>
            <Paragraph>
              View and download historical price data for any stock symbol.
            </Paragraph>
          </div>
          
          <Row gutter={[16, 16]} align="middle">
            <Col flex="auto">
              <Select
                size="large"
                placeholder="Select a symbol"
                value={selectedSymbol}
                onChange={setSelectedSymbol}
                style={{ width: '100%' }}
                showSearch
                filterOption={(input, option) =>
                  option.children.toLowerCase().indexOf(input.toLowerCase()) >= 0
                }
              >
                {data?.available_symbols?.map(item => (
                  <Option key={item.symbol} value={item.symbol}>
                    {item.symbol} - {item.name}
                  </Option>
                ))}
              </Select>
            </Col>
            <Col>
              <Select
                size="large"
                value={timeframe}
                onChange={setTimeframe}
                style={{ width: 120 }}
              >
                {data?.timeframes?.map(tf => (
                  <Option key={tf.value} value={tf.value}>{tf.label}</Option>
                ))}
              </Select>
            </Col>
            <Col>
              <Radio.Group
                value={period}
                onChange={(e) => setPeriod(e.target.value)}
                size="large"
              >
                <Radio.Button value="1d">1 Day</Radio.Button>
                <Radio.Button value="1w">1 Week</Radio.Button>
                <Radio.Button value="30d">30 Days</Radio.Button>
                <Radio.Button value="90d">90 Days</Radio.Button>
                <Radio.Button value="1y">1 Year</Radio.Button>
              </Radio.Group>
            </Col>
            <Col>
              <Button
                type="primary"
                size="large"
                icon={<SearchOutlined />}
                onClick={fetchHistoricalData}
                loading={loading}
              >
                Load Data
              </Button>
            </Col>
          </Row>
        </Space>
      </Card>

      {historicalData && (
        <>
          <Card style={{ marginTop: 24 }}>
            <Row justify="space-between" align="middle" style={{ marginBottom: 24 }}>
              <Col>
                <Title level={4} style={{ margin: 0 }}>
                  {historicalData.symbol} - {historicalData.period} Historical Data
                </Title>
              </Col>
              <Col>
                <Space>
                  <Radio.Group 
                    value={chartType} 
                    onChange={(e) => setChartType(e.target.value)}
                  >
                    <Radio.Button value="candlestick">
                      <LineChartOutlined /> Candlestick
                    </Radio.Button>
                    <Radio.Button value="line">
                      <LineChartOutlined /> Line
                    </Radio.Button>
                    <Radio.Button value="bar">
                      <BarChartOutlined /> Bar
                    </Radio.Button>
                  </Radio.Group>
                  <Button 
                    icon={<DownloadOutlined />}
                    onClick={downloadData}
                  >
                    Export CSV
                  </Button>
                </Space>
              </Col>
            </Row>
            
            {renderSummaryStats()}
          </Card>

          <Row gutter={[24, 24]} style={{ marginTop: 24 }}>
            <Col xs={24} lg={16}>
              <Card title={`${chartType.charAt(0).toUpperCase() + chartType.slice(1)} Chart`}>
                <div style={{ 
                  height: 400, 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  background: '#f0f2f5',
                  borderRadius: 8
                }}>
                  <Text type="secondary">
                    {chartType} chart with {historicalData.data?.length} data points
                  </Text>
                </div>
              </Card>
            </Col>
            
            <Col xs={24} lg={8}>
              <Card title="Data Table" bodyStyle={{ padding: 0 }}>
                <Table
                  columns={tableColumns}
                  dataSource={historicalData.data?.slice(0, 10)}
                  rowKey="date"
                  pagination={false}
                  size="small"
                />
                {historicalData.data?.length > 10 && (
                  <div style={{ textAlign: 'center', padding: '8px' }}>
                    <Text type="secondary">
                      Showing 10 of {historicalData.data.length} records
                    </Text>
                  </div>
                )}
              </Card>
            </Col>
          </Row>
        </>
      )}
    </div>
  );
};

// Mount the component when the document is ready
document.addEventListener('DOMContentLoaded', () => {
  const container = document.getElementById('historical_data-container');
  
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
        <HistoricalData initialData={initialData} />
      </ConfigProvider>
    );
  }
});
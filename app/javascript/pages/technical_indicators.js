// technical_indicators page component
import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { 
  ConfigProvider, 
  theme, 
  Card, 
  Row, 
  Col,
  Input,
  Button,
  Select,
  Checkbox,
  Tabs,
  Space,
  Typography,
  Spin,
  Alert,
  Tag,
  List,
  Radio,
  message,
  Divider
} from 'antd';
import {
  SearchOutlined,
  LineChartOutlined,
  AreaChartOutlined,
  SettingOutlined,
  ReloadOutlined,
  InfoCircleOutlined
} from '@ant-design/icons';
import TimeframeService, { DEFAULT_TIMEFRAME } from '../config/timeframes';

const { Title, Text, Paragraph } = Typography;
const { TabPane } = Tabs;
const { Option } = Select;

const TechnicalIndicators = ({ initialData }) => {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(initialData || null);
  const [selectedSymbol, setSelectedSymbol] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [timeframe, setTimeframe] = useState(DEFAULT_TIMEFRAME);
  const [selectedIndicators, setSelectedIndicators] = useState(['sma', 'ema', 'rsi', 'macd']);
  const [indicatorData, setIndicatorData] = useState(null);
  const [indicatorCategory, setIndicatorCategory] = useState('all');

  // Group indicators by category
  const groupedIndicators = data?.indicators?.reduce((acc, indicator) => {
    if (!acc[indicator.category]) {
      acc[indicator.category] = [];
    }
    acc[indicator.category].push(indicator);
    return acc;
  }, {}) || {};

  const handleCalculate = async () => {
    const symbol = searchQuery.trim() || selectedSymbol;
    if (!symbol) {
      message.warning('Please enter or select a symbol');
      return;
    }

    setLoading(true);
    
    try {
      const response = await fetch('/api/v1/technical_indicators/calculate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': document.querySelector('[name="csrf-token"]').content
        },
        body: JSON.stringify({
          symbol: symbol.toUpperCase(),
          timeframe: timeframe,
          indicators: selectedIndicators
        })
      });

      const result = await response.json();
      
      if (result.success) {
        setIndicatorData(result);
        setSelectedSymbol(result.symbol);
        message.success(`Indicators calculated for ${result.symbol}`);
      } else {
        message.error(result.error || 'Failed to calculate indicators');
      }
    } catch (error) {
      console.error('Error calculating indicators:', error);
      message.error('Failed to calculate indicators');
    } finally {
      setLoading(false);
    }
  };

  const handleSymbolClick = (symbol) => {
    setSelectedSymbol(symbol);
    setSearchQuery(symbol);
    handleCalculate();
  };

  const renderIndicatorValue = (indicatorKey, value) => {
    if (!value) return 'N/A';
    
    if (typeof value === 'object') {
      return (
        <Space direction="vertical" size="small">
          {Object.entries(value).map(([key, val]) => (
            <div key={key}>
              <Text type="secondary">{key}: </Text>
              <Text strong>{typeof val === 'number' ? val.toFixed(2) : val}</Text>
            </div>
          ))}
        </Space>
      );
    }
    
    return typeof value === 'number' ? value.toFixed(2) : value;
  };

  const renderIndicatorCard = (indicator) => {
    const value = indicatorData?.indicators?.[indicator.key];
    
    return (
      <Card 
        key={indicator.key}
        title={indicator.name}
        extra={<Tag color="blue">{indicator.category}</Tag>}
        style={{ marginBottom: 16 }}
      >
        {renderIndicatorValue(indicator.key, value)}
      </Card>
    );
  };

  const renderIndicatorResults = () => {
    if (!indicatorData) return null;

    const { symbol, timeframe, indicators, price_data } = indicatorData;

    return (
      <Card title={`Technical Indicators: ${symbol}`} style={{ marginTop: 24 }}>
        <Tabs defaultActiveKey="indicators">
          <TabPane tab="Indicators" key="indicators">
            <Row gutter={[16, 16]}>
              {selectedIndicators.map(indicatorKey => {
                const indicator = data?.indicators?.find(ind => ind.key === indicatorKey);
                if (!indicator) return null;
                
                return (
                  <Col key={indicator.key} xs={24} sm={12} lg={8}>
                    {renderIndicatorCard(indicator)}
                  </Col>
                );
              })}
            </Row>
          </TabPane>
          
          <TabPane tab="Chart View" key="chart">
            <div style={{ 
              height: 400, 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              background: '#f0f2f5',
              borderRadius: 8
            }}>
              <Text type="secondary">Technical indicators chart will be displayed here</Text>
            </div>
          </TabPane>
          
          <TabPane tab="Analysis" key="analysis">
            <Card>
              <Space direction="vertical" style={{ width: '100%' }}>
                <Alert 
                  message="Technical Analysis Summary"
                  description={`Based on ${selectedIndicators.length} indicators for ${symbol} on ${timeframe} timeframe`}
                  type="info"
                  showIcon
                />
                <Paragraph>
                  The technical indicators are showing mixed signals. Please review individual
                  indicators for detailed analysis.
                </Paragraph>
              </Space>
            </Card>
          </TabPane>
        </Tabs>
      </Card>
    );
  };

  return (
    <div className="technical-indicators-content">
      <Card>
        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          <div>
            <Title level={4}>Technical Indicators</Title>
            <Paragraph>
              Calculate various technical indicators for any stock symbol across different timeframes.
            </Paragraph>
          </div>
          
          <Row gutter={[16, 16]}>
            <Col span={24} lg={8}>
              <Card title="Symbol Selection" size="small">
                <Space direction="vertical" style={{ width: '100%' }}>
                  <Input
                    placeholder="Enter symbol (e.g., AAPL)"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onPressEnter={handleCalculate}
                    prefix={<SearchOutlined />}
                    size="large"
                  />
                  
                  <div>
                    <Text type="secondary">Popular symbols:</Text>
                    <div style={{ marginTop: 8 }}>
                      {data?.popular_symbols?.map(item => (
                        <Tag 
                          key={item.symbol}
                          color="blue"
                          style={{ margin: 4, cursor: 'pointer' }}
                          onClick={() => handleSymbolClick(item.symbol)}
                        >
                          {item.symbol}
                        </Tag>
                      ))}
                    </div>
                  </div>
                </Space>
              </Card>
            </Col>
            
            <Col span={24} lg={8}>
              <Card title="Timeframe" size="small">
                <Select
                  value={timeframe}
                  onChange={setTimeframe}
                  style={{ width: '100%' }}
                  size="large"
                >
                  {data?.timeframes?.map(tf => (
                    <Option key={tf.value} value={tf.value}>{tf.label}</Option>
                  ))}
                </Select>
              </Card>
            </Col>
            
            <Col span={24} lg={8}>
              <Card title="Indicator Selection" size="small">
                <Space direction="vertical" style={{ width: '100%' }}>
                  <Radio.Group 
                    value={indicatorCategory} 
                    onChange={(e) => setIndicatorCategory(e.target.value)}
                    size="small"
                  >
                    <Radio.Button value="all">All</Radio.Button>
                    <Radio.Button value="trend">Trend</Radio.Button>
                    <Radio.Button value="momentum">Momentum</Radio.Button>
                    <Radio.Button value="volatility">Volatility</Radio.Button>
                    <Radio.Button value="volume">Volume</Radio.Button>
                  </Radio.Group>
                  
                  <Checkbox.Group
                    value={selectedIndicators}
                    onChange={setSelectedIndicators}
                    style={{ marginTop: 8 }}
                  >
                    <Space direction="vertical">
                      {data?.indicators
                        ?.filter(ind => indicatorCategory === 'all' || ind.category === indicatorCategory)
                        .map(indicator => (
                          <Checkbox key={indicator.key} value={indicator.key}>
                            {indicator.name}
                          </Checkbox>
                        ))}
                    </Space>
                  </Checkbox.Group>
                </Space>
              </Card>
            </Col>
          </Row>
          
          <div style={{ textAlign: 'center' }}>
            <Button
              type="primary"
              size="large"
              icon={<LineChartOutlined />}
              onClick={handleCalculate}
              loading={loading}
              disabled={selectedIndicators.length === 0}
            >
              Calculate Indicators
            </Button>
          </div>
        </Space>
      </Card>

      <Spin spinning={loading}>
        {renderIndicatorResults()}
      </Spin>
    </div>
  );
};

// Mount the component when the document is ready
document.addEventListener('DOMContentLoaded', () => {
  const container = document.getElementById('technical_indicators-container');
  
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
        <TechnicalIndicators initialData={initialData} />
      </ConfigProvider>
    );
  }
});
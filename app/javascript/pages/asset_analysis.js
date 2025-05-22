// asset_analysis page component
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
  Table, 
  Tabs, 
  Space, 
  Typography, 
  Spin, 
  Alert, 
  Tag,
  Statistic,
  Progress,
  message
} from 'antd';
import {
  SearchOutlined,
  LineChartOutlined,
  BarChartOutlined,
  StockOutlined,
  RiseOutlined,
  FallOutlined,
  InfoCircleOutlined
} from '@ant-design/icons';

const { Title, Text, Paragraph } = Typography;
const { TabPane } = Tabs;
const { Option } = Select;

const AssetAnalysis = ({ initialData }) => {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(initialData || null);
  const [selectedAsset, setSelectedAsset] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [timeframe, setTimeframe] = useState('daily');
  const [analysisData, setAnalysisData] = useState(null);

  // Featured assets columns
  const featuredColumns = [
    {
      title: 'Symbol',
      dataIndex: 'symbol',
      key: 'symbol',
      render: (text) => <Text strong>{text}</Text>
    },
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name'
    },
    {
      title: 'Score',
      dataIndex: 'score',
      key: 'score',
      render: (score) => (
        <Progress 
          percent={score} 
          strokeColor={score > 80 ? '#52c41a' : score > 60 ? '#1677ff' : '#faad14'}
          size="small"
        />
      )
    },
    {
      title: 'Action',
      key: 'action',
      render: (_, record) => (
        <Button 
          type="link" 
          icon={<SearchOutlined />}
          onClick={() => analyzeAsset(record.symbol)}
        >
          Analyze
        </Button>
      )
    }
  ];

  const analyzeAsset = async (symbol) => {
    setLoading(true);
    setSelectedAsset(symbol);
    
    try {
      const response = await fetch('/api/v1/asset_analysis/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': document.querySelector('[name="csrf-token"]').content
        },
        body: JSON.stringify({
          symbol: symbol,
          timeframe: timeframe,
          include_fundamental: true
        })
      });

      const result = await response.json();
      
      if (result.success) {
        setAnalysisData(result);
        message.success(`Analysis completed for ${symbol}`);
      } else {
        message.error(result.error || 'Failed to analyze asset');
      }
    } catch (error) {
      console.error('Error analyzing asset:', error);
      message.error('Failed to analyze asset');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    if (searchQuery.trim()) {
      analyzeAsset(searchQuery.trim().toUpperCase());
    }
  };

  const renderAnalysisResults = () => {
    if (!analysisData) return null;

    const { analysis, indicators } = analysisData;

    return (
      <Card title={`Analysis Results: ${selectedAsset}`} style={{ marginTop: 24 }}>
        <Tabs defaultActiveKey="overview">
          <TabPane tab="Overview" key="overview">
            <Row gutter={[16, 16]}>
              <Col xs={24} md={12} lg={6}>
                <Card>
                  <Statistic
                    title="Current Price"
                    value={analysis?.price || 0}
                    prefix="$"
                    precision={2}
                  />
                </Card>
              </Col>
              <Col xs={24} md={12} lg={6}>
                <Card>
                  <Statistic
                    title="Day Change"
                    value={analysis?.change_percent || 0}
                    suffix="%"
                    precision={2}
                    valueStyle={{ 
                      color: (analysis?.change_percent || 0) >= 0 ? '#52c41a' : '#ff4d4f' 
                    }}
                    prefix={(analysis?.change_percent || 0) >= 0 ? <RiseOutlined /> : <FallOutlined />}
                  />
                </Card>
              </Col>
              <Col xs={24} md={12} lg={6}>
                <Card>
                  <Statistic
                    title="Volume"
                    value={analysis?.volume || 0}
                    prefix={<BarChartOutlined />}
                  />
                </Card>
              </Col>
              <Col xs={24} md={12} lg={6}>
                <Card>
                  <Statistic
                    title="Market Cap"
                    value={analysis?.market_cap || 0}
                    prefix="$"
                    precision={0}
                  />
                </Card>
              </Col>
            </Row>
          </TabPane>
          
          <TabPane tab="Technical Indicators" key="technical">
            {indicators ? (
              <Row gutter={[16, 16]}>
                <Col span={24}>
                  <Card title="Moving Averages">
                    <Space direction="vertical" style={{ width: '100%' }}>
                      <div>
                        <Text>SMA 20: </Text>
                        <Text strong>${indicators.sma_20?.toFixed(2) || 'N/A'}</Text>
                      </div>
                      <div>
                        <Text>SMA 50: </Text>
                        <Text strong>${indicators.sma_50?.toFixed(2) || 'N/A'}</Text>
                      </div>
                      <div>
                        <Text>EMA 20: </Text>
                        <Text strong>${indicators.ema_20?.toFixed(2) || 'N/A'}</Text>
                      </div>
                    </Space>
                  </Card>
                </Col>
                <Col span={24}>
                  <Card title="Momentum Indicators">
                    <Space direction="vertical" style={{ width: '100%' }}>
                      <div>
                        <Text>RSI: </Text>
                        <Text strong>{indicators.rsi?.toFixed(2) || 'N/A'}</Text>
                        {indicators.rsi && (
                          <Tag color={
                            indicators.rsi > 70 ? 'red' : 
                            indicators.rsi < 30 ? 'green' : 
                            'blue'
                          } style={{ marginLeft: 8 }}>
                            {indicators.rsi > 70 ? 'Overbought' : 
                             indicators.rsi < 30 ? 'Oversold' : 
                             'Neutral'}
                          </Tag>
                        )}
                      </div>
                      <div>
                        <Text>MACD: </Text>
                        <Text strong>{indicators.macd?.macd?.toFixed(2) || 'N/A'}</Text>
                      </div>
                      <div>
                        <Text>Stochastic: </Text>
                        <Text strong>{indicators.stochastic?.k?.toFixed(2) || 'N/A'}</Text>
                      </div>
                    </Space>
                  </Card>
                </Col>
              </Row>
            ) : (
              <Alert 
                message="No technical indicators available" 
                type="info" 
                showIcon 
              />
            )}
          </TabPane>
          
          <TabPane tab="Chart" key="chart">
            <div style={{ 
              height: 400, 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              background: '#f0f2f5',
              borderRadius: 8
            }}>
              <Text type="secondary">Price chart will be displayed here</Text>
            </div>
          </TabPane>
        </Tabs>
      </Card>
    );
  };

  return (
    <div className="asset-analysis-content">
      <Card>
        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          <div>
            <Title level={4}>Asset Analysis</Title>
            <Paragraph>
              Search and analyze any stock symbol to get detailed technical analysis and indicators.
            </Paragraph>
          </div>
          
          <Row gutter={16} align="middle">
            <Col flex="auto">
              <Input
                size="large"
                placeholder="Enter stock symbol (e.g., AAPL, MSFT)"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onPressEnter={handleSearch}
                prefix={<StockOutlined />}
              />
            </Col>
            <Col>
              <Select
                size="large"
                value={timeframe}
                onChange={setTimeframe}
                style={{ width: 120 }}
              >
                <Option value="minute1">1 Minute</Option>
                <Option value="minute5">5 Minutes</Option>
                <Option value="minute15">15 Minutes</Option>
                <Option value="hour1">1 Hour</Option>
                <Option value="hour4">4 Hours</Option>
                <Option value="daily">Daily</Option>
                <Option value="weekly">Weekly</Option>
                <Option value="monthly">Monthly</Option>
              </Select>
            </Col>
            <Col>
              <Button
                type="primary"
                size="large"
                icon={<SearchOutlined />}
                onClick={handleSearch}
                loading={loading}
              >
                Analyze
              </Button>
            </Col>
          </Row>
        </Space>
      </Card>

      {data?.featured_assets && (
        <Card title="Featured Assets" style={{ marginTop: 24 }}>
          <Table
            columns={featuredColumns}
            dataSource={data.featured_assets}
            rowKey="symbol"
            pagination={false}
          />
        </Card>
      )}

      <Spin spinning={loading}>
        {renderAnalysisResults()}
      </Spin>
    </div>
  );
};

// Mount the component when the document is ready
document.addEventListener('DOMContentLoaded', () => {
  const container = document.getElementById('asset-analysis-root');
  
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
        <AssetAnalysis initialData={initialData} />
      </ConfigProvider>
    );
  }
});

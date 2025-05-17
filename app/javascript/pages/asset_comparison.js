// asset_comparison page component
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
  Tag,
  Alert,
  Progress,
  Tooltip,
  message,
  Badge,
  Empty
} from 'antd';
import {
  SearchOutlined,
  PlusOutlined,
  DeleteOutlined,
  InfoCircleOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
  TrophyOutlined,
  StockOutlined,
  SwapOutlined
} from '@ant-design/icons';

const { Title, Text, Paragraph } = Typography;
const { Option } = Select;

const AssetComparison = ({ initialData }) => {
  const [data, setData] = useState(initialData || null);
  const [selectedSymbols, setSelectedSymbols] = useState([]);
  const [comparisonData, setComparisonData] = useState(null);
  const [loading, setLoading] = useState(false);
  const maxSymbols = 5;

  const addSymbol = (symbol) => {
    if (selectedSymbols.length >= maxSymbols) {
      message.warning(`You can compare up to ${maxSymbols} symbols at once`);
      return;
    }
    
    if (!selectedSymbols.includes(symbol)) {
      setSelectedSymbols([...selectedSymbols, symbol]);
    }
  };

  const removeSymbol = (symbol) => {
    setSelectedSymbols(selectedSymbols.filter(s => s !== symbol));
  };

  const compareAssets = async () => {
    if (selectedSymbols.length < 2) {
      message.warning('Please select at least 2 symbols to compare');
      return;
    }

    setLoading(true);
    
    try {
      const response = await fetch('/financial/compare_assets', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': document.querySelector('[name="csrf-token"]').content
        },
        body: JSON.stringify({
          symbols: selectedSymbols
        })
      });

      const result = await response.json();
      
      if (result.success) {
        setComparisonData(result);
        message.success('Comparison data loaded successfully');
      } else {
        message.error(result.error || 'Failed to compare assets');
      }
    } catch (error) {
      console.error('Error comparing assets:', error);
      message.error('Failed to compare assets');
    } finally {
      setLoading(false);
    }
  };

  const formatValue = (value, format) => {
    if (value === null || value === undefined) return 'N/A';
    
    switch (format) {
      case 'currency':
        return `$${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
      case 'percentage':
        return `${value.toFixed(2)}%`;
      case 'number':
        return value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      default:
        return value.toLocaleString();
    }
  };

  const getChangeColor = (value) => {
    if (value > 0) return '#52c41a';
    if (value < 0) return '#ff4d4f';
    return '#595959';
  };

  const renderSummaryCards = () => {
    if (!comparisonData?.summary) return null;
    
    const { summary } = comparisonData;
    
    return (
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} md={8}>
          <Card>
            <Statistic
              title="Best Performer"
              value={summary.best_performer}
              prefix={<TrophyOutlined />}
              suffix={
                <Text type="secondary" style={{ fontSize: 14 }}>
                  ({comparisonData.data[summary.best_performer]?.year_change?.toFixed(2)}% YTD)
                </Text>
              }
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={8}>
          <Card>
            <Statistic
              title="Highest Market Cap"
              value={summary.highest_market_cap}
              prefix="$"
              formatter={(value) => {
                const marketCap = comparisonData.data[value]?.market_cap;
                return marketCap ? (marketCap / 1e9).toFixed(2) + 'B' : value;
              }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={8}>
          <Card>
            <Statistic
              title="Best Value"
              value={summary.best_value}
              prefix={<InfoCircleOutlined />}
              suffix={
                <Text type="secondary" style={{ fontSize: 14 }}>
                  (P/E: {comparisonData.data[summary.best_value]?.pe_ratio?.toFixed(2)})
                </Text>
              }
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={8}>
          <Card>
            <Statistic
              title="Highest Dividend"
              value={summary.highest_dividend}
              suffix={
                <Text type="secondary" style={{ fontSize: 14 }}>
                  ({comparisonData.data[summary.highest_dividend]?.dividend_yield?.toFixed(2)}%)
                </Text>
              }
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={8}>
          <Card>
            <Statistic
              title="Most Volatile"
              value={summary.most_volatile}
              suffix={
                <Text type="secondary" style={{ fontSize: 14 }}>
                  (β: {comparisonData.data[summary.most_volatile]?.beta?.toFixed(2)})
                </Text>
              }
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={8}>
          <Card>
            <Statistic
              title="Best inBestia Score"
              value={summary.highest_score}
              suffix={
                <Progress 
                  percent={comparisonData.data[summary.highest_score]?.score || 0} 
                  size="small" 
                  showInfo={false}
                />
              }
            />
          </Card>
        </Col>
      </Row>
    );
  };

  const renderComparisonTable = () => {
    if (!comparisonData?.data || !data?.comparison_metrics) return null;
    
    const columns = [
      {
        title: 'Metric',
        dataIndex: 'metric',
        key: 'metric',
        fixed: 'left',
        render: (metric) => <Text strong>{metric.name}</Text>
      },
      ...selectedSymbols.map(symbol => ({
        title: (
          <Space>
            {symbol}
            <Button 
              type="text" 
              size="small" 
              icon={<DeleteOutlined />}
              onClick={() => removeSymbol(symbol)}
            />
          </Space>
        ),
        dataIndex: symbol,
        key: symbol,
        render: (value, record) => {
          const bestSymbol = getBestSymbolForMetric(record.metric.key);
          const isBest = bestSymbol === symbol;
          
          return (
            <Badge.Ribbon 
              text="Best" 
              color="green"
              style={{ display: isBest ? 'block' : 'none' }}
            >
              <div style={{ padding: isBest ? '8px 0' : '0' }}>
                {formatValue(value, record.metric.format)}
              </div>
            </Badge.Ribbon>
          );
        }
      }))
    ];
    
    const dataSource = data.comparison_metrics.map(metric => {
      const row = { metric, key: metric.key };
      selectedSymbols.forEach(symbol => {
        row[symbol] = comparisonData.data[symbol]?.[metric.key];
      });
      return row;
    });
    
    return (
      <Table
        columns={columns}
        dataSource={dataSource}
        pagination={false}
        scroll={{ x: true }}
      />
    );
  };

  const getBestSymbolForMetric = (metricKey) => {
    if (!comparisonData?.data) return null;
    
    const isLowerBetter = ['pe_ratio', 'beta'].includes(metricKey);
    
    return selectedSymbols.reduce((best, symbol) => {
      const value = comparisonData.data[symbol]?.[metricKey];
      const bestValue = comparisonData.data[best]?.[metricKey];
      
      if (value === null || value === undefined) return best;
      if (bestValue === null || bestValue === undefined) return symbol;
      
      if (isLowerBetter) {
        return value < bestValue ? symbol : best;
      } else {
        return value > bestValue ? symbol : best;
      }
    });
  };

  const renderStockCards = () => {
    if (!comparisonData?.data) return null;
    
    return (
      <Row gutter={[16, 16]}>
        {selectedSymbols.map(symbol => {
          const stockData = comparisonData.data[symbol];
          const isPositive = stockData.day_change >= 0;
          
          return (
            <Col key={symbol} xs={24} sm={12} lg={8}>
              <Card
                title={
                  <Space>
                    <Text strong>{symbol}</Text>
                    <Button 
                      type="text" 
                      size="small" 
                      icon={<DeleteOutlined />}
                      onClick={() => removeSymbol(symbol)}
                    />
                  </Space>
                }
                extra={
                  <Tag color={isPositive ? 'green' : 'red'}>
                    {isPositive ? <ArrowUpOutlined /> : <ArrowDownOutlined />}
                    {Math.abs(stockData.day_change).toFixed(2)}%
                  </Tag>
                }
              >
                <Space direction="vertical" style={{ width: '100%' }}>
                  <Statistic
                    title="Price"
                    value={stockData.price}
                    prefix="$"
                    precision={2}
                  />
                  <Progress 
                    percent={stockData.score} 
                    strokeColor={stockData.score > 80 ? '#52c41a' : stockData.score > 60 ? '#1677ff' : '#faad14'}
                    format={percent => `Score: ${percent}`}
                  />
                  <Row gutter={[8, 8]}>
                    <Col span={12}>
                      <Text type="secondary">RSI</Text>
                      <br />
                      <Text strong>{stockData.rsi}</Text>
                    </Col>
                    <Col span={12}>
                      <Text type="secondary">P/E</Text>
                      <br />
                      <Text strong>{stockData.pe_ratio.toFixed(2)}</Text>
                    </Col>
                  </Row>
                </Space>
              </Card>
            </Col>
          );
        })}
      </Row>
    );
  };

  return (
    <div className="asset-comparison-content">
      <Card>
        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          <div>
            <Title level={4}>Asset Comparison</Title>
            <Paragraph>
              Compare multiple assets side-by-side to analyze their performance and metrics.
            </Paragraph>
          </div>
          
          <Row gutter={[16, 16]} align="middle">
            <Col flex="auto">
              <Select
                mode="multiple"
                size="large"
                placeholder="Select assets to compare"
                value={selectedSymbols}
                onChange={setSelectedSymbols}
                style={{ width: '100%' }}
                maxTagCount="responsive"
              >
                {data?.available_symbols?.map(item => (
                  <Option 
                    key={item.symbol} 
                    value={item.symbol}
                    disabled={selectedSymbols.length >= maxSymbols && !selectedSymbols.includes(item.symbol)}
                  >
                    {item.symbol} - {item.name}
                  </Option>
                ))}
              </Select>
            </Col>
            <Col>
              <Button
                type="primary"
                size="large"
                icon={<SwapOutlined />}
                onClick={compareAssets}
                loading={loading}
                disabled={selectedSymbols.length < 2}
              >
                Compare
              </Button>
            </Col>
          </Row>
          
          <Alert
            message={`Select 2-${maxSymbols} assets to compare`}
            description="You can select assets from the dropdown or click on popular symbols below"
            type="info"
            showIcon
          />
          
          <div>
            <Text type="secondary">Popular comparisons:</Text>
            <div style={{ marginTop: 8 }}>
              <Space wrap>
                {[['AAPL', 'MSFT'], ['GOOGL', 'META'], ['TSLA', 'NVDA']].map((pair, index) => (
                  <Button
                    key={index}
                    size="small"
                    onClick={() => {
                      setSelectedSymbols(pair);
                      compareAssets();
                    }}
                  >
                    {pair.join(' vs ')}
                  </Button>
                ))}
              </Space>
            </div>
          </div>
        </Space>
      </Card>

      {comparisonData && (
        <>
          <Card title="Comparison Summary" style={{ marginTop: 24 }}>
            {renderSummaryCards()}
          </Card>

          <Card title="Side-by-Side Analysis" style={{ marginTop: 24 }}>
            {renderStockCards()}
          </Card>

          <Card title="Detailed Metrics" style={{ marginTop: 24 }}>
            {renderComparisonTable()}
          </Card>
        </>
      )}
      
      {!comparisonData && selectedSymbols.length >= 2 && (
        <Empty 
          style={{ marginTop: 48 }}
          description="Click Compare to see the analysis"
        />
      )}
    </div>
  );
};

// Mount the component when the document is ready
document.addEventListener('DOMContentLoaded', () => {
  const container = document.getElementById('asset_comparison-container');
  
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
        <AssetComparison initialData={initialData} />
      </ConfigProvider>
    );
  }
});
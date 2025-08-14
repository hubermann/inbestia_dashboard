// app/javascript/components/ml_config/WeightsConfiguration.jsx
import React, { useState, useEffect } from 'react';
import {
  Card,
  Row,
  Col,
  Slider,
  InputNumber,
  Button,
  Select,
  Tabs,
  Table,
  Progress,
  Alert,
  Badge,
  Tooltip,
  Spin,
  Space,
  Typography,
  notification,
  Divider
} from 'antd';
import {
  SettingOutlined,
  BarChartOutlined,
  LineChartOutlined,
  ReloadOutlined,
  SaveOutlined,
  ExperimentOutlined,
  TrophyOutlined,
  InfoCircleOutlined
} from '@ant-design/icons';

const { Option } = Select;
const { TabPane } = Tabs;
const { Title, Text } = Typography;

const WeightsConfiguration = ({ symbol = 'AAPL' }) => {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [optimizing, setOptimizing] = useState(false);
  const [weightsData, setWeightsData] = useState(null);
  const [selectedSymbol, setSelectedSymbol] = useState(symbol);
  const [selectedTimeframe, setSelectedTimeframe] = useState('daily');
  const [selectedMarketCondition, setSelectedMarketCondition] = useState('auto');
  const [modifiedWeights, setModifiedWeights] = useState({});
  const [performanceData, setPerformanceData] = useState(null);

  // Market conditions mapping
  const marketConditions = {
    'auto': 'Auto-detect',
    'trending_bull': 'Trending Bullish',
    'trending_bear': 'Trending Bearish',
    'sideways': 'Sideways',
    'high_volatility': 'High Volatility',
    'low_volatility': 'Low Volatility'
  };

  // Indicator categories with descriptions
  const indicatorCategories = {
    'trend_following': {
      name: 'Trend Following',
      color: '#1890ff',
      description: 'Moving averages and trend indicators',
      indicators: {
        'sma_20': 'SMA 20',
        'sma_50': 'SMA 50', 
        'sma_200': 'SMA 200',
        'ema_12': 'EMA 12',
        'ema_26': 'EMA 26'
      }
    },
    'momentum': {
      name: 'Momentum',
      color: '#52c41a',
      description: 'Momentum and oscillator indicators',
      indicators: {
        'rsi_14': 'RSI 14',
        'stoch_k': 'Stochastic %K',
        'stoch_d': 'Stochastic %D',
        'macd_line': 'MACD Line',
        'macd_signal': 'MACD Signal'
      }
    },
    'volatility': {
      name: 'Volatility',
      color: '#faad14',
      description: 'Volatility and range indicators',
      indicators: {
        'bollinger_upper': 'Bollinger Upper',
        'bollinger_lower': 'Bollinger Lower',
        'bollinger_width': 'Bollinger Width',
        'atr_14': 'ATR 14'
      }
    },
    'volume': {
      name: 'Volume',
      color: '#722ed1',
      description: 'Volume-based indicators',
      indicators: {
        'volume_sma': 'Volume SMA',
        'obv': 'OBV',
        'ad_line': 'A/D Line',
        'volume_oscillator': 'Volume Oscillator'
      }
    },
    'market_structure': {
      name: 'Market Structure',
      color: '#f5222d',
      description: 'Support, resistance and structural levels',
      indicators: {
        'support_levels': 'Support Levels',
        'resistance_levels': 'Resistance Levels',
        'pivot_points': 'Pivot Points',
        'fibonacci_retracements': 'Fibonacci Levels'
      }
    }
  };

  useEffect(() => {
    loadWeightsData();
  }, [selectedSymbol, selectedTimeframe, selectedMarketCondition]);

  const loadWeightsData = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        timeframe: selectedTimeframe,
        ...(selectedMarketCondition !== 'auto' && { market_condition: selectedMarketCondition })
      });

      const response = await fetch(`/api/v1/ml_config/weights/${selectedSymbol}?${params}`);
      const data = await response.json();
      
      if (response.ok) {
        setWeightsData(data);
        setModifiedWeights({});
        // Load performance data
        loadPerformanceData();
      } else {
        notification.error({
          message: 'Error loading weights',
          description: data.error || 'Failed to load weight configuration'
        });
      }
    } catch (error) {
      notification.error({
        message: 'Network Error',
        description: 'Failed to connect to weights service'
      });
    } finally {
      setLoading(false);
    }
  };

  const loadPerformanceData = async () => {
    try {
      const response = await fetch(`/api/v1/ml_config/weights/${selectedSymbol}/performance?timeframe=${selectedTimeframe}`);
      const data = await response.json();
      
      if (response.ok) {
        setPerformanceData(data);
      }
    } catch (error) {
      console.error('Failed to load performance data:', error);
    }
  };

  const handleWeightChange = (category, indicator, value) => {
    const key = `${category}.${indicator}`;
    setModifiedWeights(prev => ({
      ...prev,
      [key]: value / 100.0 // Convert percentage to decimal
    }));
  };

  const handleCategoryWeightChange = (category, value) => {
    setModifiedWeights(prev => ({
      ...prev,
      [`category.${category}`]: value / 100.0
    }));
  };

  const saveWeights = async () => {
    setSaving(true);
    try {
      const response = await fetch(`/api/v1/ml_config/weights/${selectedSymbol}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          timeframe: selectedTimeframe,
          market_condition: selectedMarketCondition,
          weights: modifiedWeights
        })
      });

      const data = await response.json();
      
      if (response.ok) {
        notification.success({
          message: 'Weights Saved',
          description: 'Weight configuration updated successfully'
        });
        setModifiedWeights({});
        loadWeightsData(); // Reload to get updated data
      } else {
        notification.error({
          message: 'Save Failed',
          description: data.error || 'Failed to save weights'
        });
      }
    } catch (error) {
      notification.error({
        message: 'Save Error',
        description: 'Network error while saving weights'
      });
    } finally {
      setSaving(false);
    }
  };

  const optimizeWeights = async () => {
    setOptimizing(true);
    try {
      const response = await fetch(`/api/v1/ml_config/weights/${selectedSymbol}/optimize`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          timeframe: selectedTimeframe,
          lookback_days: 252,
          optimization_target: 'sharpe_ratio'
        })
      });

      const data = await response.json();
      
      if (response.ok) {
        notification.success({
          message: 'Optimization Complete',
          description: `Expected Sharpe Ratio: ${data.performance_metrics?.expected_sharpe_ratio?.toFixed(2) || 'N/A'}`
        });
        
        // Apply optimized weights
        setWeightsData(prev => ({
          ...prev,
          ...data.optimized_weights
        }));
        
        setModifiedWeights({});
      } else {
        notification.error({
          message: 'Optimization Failed',
          description: data.error || 'ML optimization failed'
        });
      }
    } catch (error) {
      notification.error({
        message: 'Optimization Error',
        description: 'Network error during optimization'
      });
    } finally {
      setOptimizing(false);
    }
  };

  const resetWeights = () => {
    setModifiedWeights({});
    notification.info({
      message: 'Weights Reset',
      description: 'All modifications have been reset to original values'
    });
  };

  const getIndicatorWeight = (category, indicator) => {
    const modifiedKey = `${category}.${indicator}`;
    if (modifiedWeights[modifiedKey] !== undefined) {
      return modifiedWeights[modifiedKey] * 100;
    }
    return (weightsData?.[category]?.[indicator] || 0) * 100;
  };

  const getCategoryWeight = (category) => {
    const modifiedKey = `category.${category}`;
    if (modifiedWeights[modifiedKey] !== undefined) {
      return modifiedWeights[modifiedKey] * 100;
    }
    return (weightsData?.category_weights?.[category] || 0) * 100;
  };

  const hasModifications = Object.keys(modifiedWeights).length > 0;

  const renderWeightSlider = (category, indicator, description) => {
    const weight = getIndicatorWeight(category, indicator);
    const isModified = modifiedWeights[`${category}.${indicator}`] !== undefined;

    return (
      <Row key={indicator} align="middle" style={{ marginBottom: 8 }}>
        <Col span={8}>
          <Text strong={isModified} style={{ color: isModified ? '#1890ff' : undefined }}>
            {description}
          </Text>
          {performanceData?.metrics?.[indicator] && (
            <Tooltip title={`Accuracy: ${(performanceData.metrics[indicator].accuracy * 100).toFixed(1)}%`}>
              <Badge 
                count={`${(performanceData.metrics[indicator].accuracy * 100).toFixed(0)}%`} 
                style={{ backgroundColor: performanceData.metrics[indicator].accuracy > 0.6 ? '#52c41a' : '#faad14', marginLeft: 8 }}
              />
            </Tooltip>
          )}
        </Col>
        <Col span={12}>
          <Slider
            min={0}
            max={100}
            value={weight}
            onChange={(value) => handleWeightChange(category, indicator, value)}
            step={1}
            marks={{
              0: '0%',
              25: '25%',
              50: '50%',
              75: '75%',
              100: '100%'
            }}
          />
        </Col>
        <Col span={4}>
          <InputNumber
            min={0}
            max={100}
            value={weight}
            onChange={(value) => handleWeightChange(category, indicator, value)}
            formatter={value => `${value}%`}
            parser={value => value.replace('%', '')}
            size="small"
            style={{ width: 70 }}
          />
        </Col>
      </Row>
    );
  };

  const renderCategoryCard = (categoryKey, categoryInfo) => {
    const categoryWeight = getCategoryWeight(categoryKey);
    const isCategoryModified = modifiedWeights[`category.${categoryKey}`] !== undefined;

    return (
      <Card
        key={categoryKey}
        title={
          <Space>
            <Badge color={categoryInfo.color} />
            <span style={{ color: isCategoryModified ? '#1890ff' : undefined }}>
              {categoryInfo.name}
            </span>
            <Tooltip title={categoryInfo.description}>
              <InfoCircleOutlined style={{ color: '#999' }} />
            </Tooltip>
          </Space>
        }
        extra={
          <Space>
            <Text>Category Weight:</Text>
            <InputNumber
              min={0}
              max={100}
              value={categoryWeight}
              onChange={(value) => handleCategoryWeightChange(categoryKey, value)}
              formatter={value => `${value}%`}
              parser={value => value.replace('%', '')}
              size="small"
              style={{ width: 80 }}
            />
          </Space>
        }
        size="small"
        style={{ marginBottom: 16 }}
      >
        {Object.entries(categoryInfo.indicators).map(([indicator, description]) =>
          renderWeightSlider(categoryKey, indicator, description)
        )}
      </Card>
    );
  };

  const performanceColumns = [
    {
      title: 'Indicator',
      dataIndex: 'indicator',
      key: 'indicator',
    },
    {
      title: 'Accuracy',
      dataIndex: 'accuracy',
      key: 'accuracy',
      render: (accuracy) => (
        <Progress 
          percent={(accuracy * 100).toFixed(1)} 
          size="small" 
          status={accuracy > 0.6 ? 'success' : accuracy > 0.4 ? 'normal' : 'exception'}
        />
      )
    },
    {
      title: 'Sharpe Ratio',
      dataIndex: 'sharpe_ratio',
      key: 'sharpe_ratio',
      render: (ratio) => ratio?.toFixed(3) || 'N/A'
    },
    {
      title: 'Max Drawdown',
      dataIndex: 'max_drawdown',
      key: 'max_drawdown',
      render: (drawdown) => `${(drawdown * 100).toFixed(1)}%`
    }
  ];

  if (loading) {
    return (
      <Card>
        <div style={{ textAlign: 'center', padding: 50 }}>
          <Spin size="large" />
          <div style={{ marginTop: 16 }}>Loading weights configuration...</div>
        </div>
      </Card>
    );
  }

  return (
    <div style={{ padding: 16 }}>
      {/* Header Controls */}
      <Card style={{ marginBottom: 16 }}>
        <Row gutter={16} align="middle">
          <Col span={6}>
            <Text strong>Symbol:</Text>
            <Select
              value={selectedSymbol}
              onChange={setSelectedSymbol}
              style={{ width: '100%', marginLeft: 8 }}
            >
              <Option value="AAPL">AAPL</Option>
              <Option value="MSFT">MSFT</Option>
              <Option value="GOOGL">GOOGL</Option>
              <Option value="TSLA">TSLA</Option>
              <Option value="NVDA">NVDA</Option>
            </Select>
          </Col>
          <Col span={6}>
            <Text strong>Timeframe:</Text>
            <Select
              value={selectedTimeframe}
              onChange={setSelectedTimeframe}
              style={{ width: '100%', marginLeft: 8 }}
            >
              <Option value="daily">Daily</Option>
              <Option value="4hour">4 Hour</Option>
              <Option value="1hour">1 Hour</Option>
              <Option value="weekly">Weekly</Option>
            </Select>
          </Col>
          <Col span={6}>
            <Text strong>Market Condition:</Text>
            <Select
              value={selectedMarketCondition}
              onChange={setSelectedMarketCondition}
              style={{ width: '100%', marginLeft: 8 }}
            >
              {Object.entries(marketConditions).map(([key, label]) => (
                <Option key={key} value={key}>{label}</Option>
              ))}
            </Select>
          </Col>
          <Col span={6}>
            <Space>
              <Button 
                icon={<ReloadOutlined />} 
                onClick={loadWeightsData}
                loading={loading}
              >
                Refresh
              </Button>
              <Button 
                type="primary"
                icon={<ExperimentOutlined />}
                onClick={optimizeWeights}
                loading={optimizing}
              >
                Optimize ML
              </Button>
            </Space>
          </Col>
        </Row>
      </Card>

      {/* Status Alert */}
      {weightsData && (
        <Alert
          message={
            <Space>
              <TrophyOutlined />
              <span>
                Performance Score: <strong>{weightsData.performance_score?.toFixed(2) || 'N/A'}</strong>
              </span>
              <Divider type="vertical" />
              <span>
                Confidence: <strong>{((weightsData.confidence_level || 0) * 100).toFixed(1)}%</strong>
              </span>
              <Divider type="vertical" />
              <span>
                Market Condition: <strong>{marketConditions[weightsData.market_condition] || weightsData.market_condition}</strong>
              </span>
            </Space>
          }
          type="info"
          showIcon
          style={{ marginBottom: 16 }}
        />
      )}

      {/* Main Content Tabs */}
      <Tabs defaultActiveKey="weights" size="large">
        <TabPane 
          tab={<span><SettingOutlined />Weight Configuration</span>} 
          key="weights"
        >
          {weightsData && (
            <>
              {/* Weight Configuration Cards */}
              {Object.entries(indicatorCategories).map(([categoryKey, categoryInfo]) =>
                renderCategoryCard(categoryKey, categoryInfo)
              )}

              {/* Action Buttons */}
              <Card>
                <Row justify="space-between" align="middle">
                  <Col>
                    {hasModifications && (
                      <Alert
                        message={`${Object.keys(modifiedWeights).length} modifications pending`}
                        type="warning"
                        showIcon
                        style={{ marginRight: 16 }}
                      />
                    )}
                  </Col>
                  <Col>
                    <Space>
                      <Button onClick={resetWeights} disabled={!hasModifications}>
                        Reset Changes
                      </Button>
                      <Button 
                        type="primary" 
                        icon={<SaveOutlined />}
                        onClick={saveWeights}
                        loading={saving}
                        disabled={!hasModifications}
                      >
                        Save Configuration
                      </Button>
                    </Space>
                  </Col>
                </Row>
              </Card>
            </>
          )}
        </TabPane>

        <TabPane 
          tab={<span><BarChartOutlined />Performance Analysis</span>} 
          key="performance"
        >
          {performanceData && (
            <Card title="Indicator Performance Metrics">
              <Table
                dataSource={Object.entries(performanceData.metrics || {}).map(([indicator, metrics]) => ({
                  key: indicator,
                  indicator: indicatorCategories[Object.keys(indicatorCategories).find(cat => 
                    indicatorCategories[cat].indicators[indicator]
                  )]?.indicators[indicator] || indicator,
                  accuracy: metrics.accuracy,
                  sharpe_ratio: metrics.sharpe_ratio,
                  max_drawdown: metrics.max_drawdown
                }))}
                columns={performanceColumns}
                pagination={false}
                size="small"
              />
            </Card>
          )}
        </TabPane>

        <TabPane 
          tab={<span><LineChartOutlined />Strategy Recommendations</span>} 
          key="recommendations"
        >
          {weightsData?.strategy_recommendations && (
            <Card title="AI Strategy Recommendations">
              <ul>
                {weightsData.strategy_recommendations.map((recommendation, index) => (
                  <li key={index} style={{ marginBottom: 8 }}>
                    <Text>{recommendation}</Text>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </TabPane>
      </Tabs>
    </div>
  );
};

export default WeightsConfiguration;
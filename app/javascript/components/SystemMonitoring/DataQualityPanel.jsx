import React, { useState } from 'react';
import { 
  Card, 
  Row, 
  Col, 
  Typography, 
  Table, 
  Progress, 
  Tabs,
  Select,
  Radio,
  Tooltip,
  Tag,
  Badge,
  Space
} from 'antd';
import { 
  CheckCircleOutlined, 
  ExclamationCircleOutlined, 
  WarningOutlined,
  InfoCircleOutlined
} from '@ant-design/icons';

const { Title, Text, Paragraph } = Typography;
const { TabPane } = Tabs;
const { Option } = Select;

const DataQualityPanel = ({ data }) => {
  const [activeTab, setActiveTab] = useState('1');
  const [selectedSymbol, setSelectedSymbol] = useState(null);
  const [viewMode, setViewMode] = useState('table');
  
  // If no data available
  if (!data || !data.providers || !data.symbols_coverage) {
    return <Text>No data quality metrics available.</Text>;
  }
  
  // Get color based on quality value
  const getQualityColor = (value) => {
    if (value >= 0.95) {
      return '#52c41a'; // green
    } else if (value >= 0.9) {
      return '#faad14'; // yellow
    } else if (value >= 0.8) {
      return '#fa8c16'; // orange
    } else {
      return '#f5222d'; // red
    }
  };
  
  // Format percentage value
  const formatPercent = (value) => {
    return `${(value * 100).toFixed(1)}%`;
  };
  
  // Get status based on quality value
  const getQualityStatus = (value) => {
    if (value >= 0.95) {
      return 'success';
    } else if (value >= 0.9) {
      return 'warning';
    } else if (value >= 0.8) {
      return 'processing';
    } else {
      return 'error';
    }
  };
  
  // Get text label based on quality value
  const getQualityText = (value) => {
    if (value >= 0.95) {
      return 'Excellent';
    } else if (value >= 0.9) {
      return 'Good';
    } else if (value >= 0.8) {
      return 'Fair';
    } else {
      return 'Poor';
    }
  };
  
  // Columns for providers quality table
  const providerColumns = [
    {
      title: 'Provider',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: 'Completeness',
      dataIndex: ['metrics', 'completeness'],
      key: 'completeness',
      render: (value) => (
        <Tooltip title={`${formatPercent(value)} - ${getQualityText(value)}`}>
          <Progress 
            percent={value * 100} 
            size="small"
            strokeColor={getQualityColor(value)}
            format={() => formatPercent(value)}
          />
        </Tooltip>
      ),
      sorter: (a, b) => a.metrics.completeness - b.metrics.completeness,
    },
    {
      title: 'Consistency',
      dataIndex: ['metrics', 'consistency'],
      key: 'consistency',
      render: (value) => (
        <Tooltip title={`${formatPercent(value)} - ${getQualityText(value)}`}>
          <Progress 
            percent={value * 100} 
            size="small"
            strokeColor={getQualityColor(value)}
            format={() => formatPercent(value)}
          />
        </Tooltip>
      ),
      sorter: (a, b) => a.metrics.consistency - b.metrics.consistency,
    },
    {
      title: 'Accuracy',
      dataIndex: ['metrics', 'accuracy'],
      key: 'accuracy',
      render: (value) => (
        <Tooltip title={`${formatPercent(value)} - ${getQualityText(value)}`}>
          <Progress 
            percent={value * 100} 
            size="small"
            strokeColor={getQualityColor(value)}
            format={() => formatPercent(value)}
          />
        </Tooltip>
      ),
      sorter: (a, b) => a.metrics.accuracy - b.metrics.accuracy,
    },
    {
      title: 'Timeliness',
      dataIndex: ['metrics', 'timeliness'],
      key: 'timeliness',
      render: (value) => (
        <Tooltip title={`${formatPercent(value)} - ${getQualityText(value)}`}>
          <Progress 
            percent={value * 100} 
            size="small"
            strokeColor={getQualityColor(value)}
            format={() => formatPercent(value)}
          />
        </Tooltip>
      ),
      sorter: (a, b) => a.metrics.timeliness - b.metrics.timeliness,
    },
    {
      title: 'Overall Quality',
      key: 'overall',
      render: (_, record) => {
        const overall = calculateOverallQuality(record.metrics);
        return (
          <Tooltip title={`${formatPercent(overall)} - ${getQualityText(overall)}`}>
            <Badge 
              status={getQualityStatus(overall)} 
              text={getQualityText(overall)}
            />
          </Tooltip>
        );
      },
      sorter: (a, b) => calculateOverallQuality(a.metrics) - calculateOverallQuality(b.metrics),
    },
  ];
  
  // Prepare data for coverage table - convert to flat structure for table display
  const prepareCoverageData = () => {
    return data.symbols_coverage.map(item => {
      // Convert the coverage object to a flat structure for the table
      const providerCoverage = {};
      
      // For each provider in the coverage object
      Object.entries(item.coverage).forEach(([provider, value]) => {
        providerCoverage[provider] = value;
      });
      
      // Calculate overall coverage based on available providers
      const providerValues = Object.values(item.coverage);
      const totalCoverage = providerValues.length > 0 
        ? providerValues.reduce((sum, val) => sum + val, 0) / providerValues.length
        : 0;
      
      return {
        ...item,
        ...providerCoverage,
        overall_coverage: totalCoverage
      };
    });
  };
  
  // Generate coverage columns dynamically from available provider data
  const generateCoverageColumns = () => {
    // Base column for symbol
    const columns = [
      {
        title: 'Symbol',
        dataIndex: 'symbol',
        key: 'symbol',
        width: 100,
        fixed: 'left',
      }
    ];
    
    // Get all unique provider codes from symbol coverage data
    const providerTypes = new Set();
    data.symbols_coverage.forEach(item => {
      Object.keys(item.coverage).forEach(provider => providerTypes.add(provider));
    });
    
    // Add a column for each provider
    Array.from(providerTypes).sort().forEach(provider => {
      columns.push({
        title: () => (
          <Tooltip title={`Data coverage for ${formatProviderName(provider)}`}>
            {formatProviderName(provider)}
          </Tooltip>
        ),
        dataIndex: provider,
        key: provider,
        render: (value) => value ? (
          <Tooltip title={`${formatPercent(value)} - ${getQualityText(value)}`}>
            <Progress 
              percent={value * 100} 
              size="small"
              strokeColor={getQualityColor(value)}
              format={() => formatPercent(value)}
            />
          </Tooltip>
        ) : <Text type="secondary">N/A</Text>,
        sorter: (a, b) => (a[provider] || 0) - (b[provider] || 0),
      });
    });
    
    // Add overall coverage column
    columns.push({
      title: 'Overall Coverage',
      dataIndex: 'overall_coverage',
      key: 'overall_coverage',
      render: (value) => (
        <Tooltip title={`${formatPercent(value)} - ${getQualityText(value)}`}>
          <Badge 
            status={getQualityStatus(value)} 
            text={getQualityText(value)}
          />
        </Tooltip>
      ),
      sorter: (a, b) => a.overall_coverage - b.overall_coverage,
    });
    
    return columns;
  };
  
  // Format provider code to display name
  const formatProviderName = (providerCode) => {
    // Buscar el proveedor en los datos proporcionados por su type_code
    const provider = data.providers.find(p => 
      p.type_code.toLowerCase() === providerCode.toLowerCase() ||
      providerCode.toLowerCase().includes(p.type_code.toLowerCase()) ||
      p.type_code.toLowerCase().includes(providerCode.toLowerCase())
    );
    
    if (provider) {
      return provider.name;
    }
    
    // Si no se encuentra, usar un mapeo general o el código original
    const nameMap = {
      'alpha_vantage': 'Alpha Vantage',
      'alphavantage': 'Alpha Vantage',
      'alpha': 'Alpha Vantage',
      'polygon': 'Polygon.io',
      'yahoo_finance': 'Yahoo Finance',
      'yahoofinance': 'Yahoo Finance',
      'yahoo': 'Yahoo Finance',
      'finnhub': 'finnhub',
      'fmp': 'fmp'
    };
    
    return nameMap[providerCode.toLowerCase()] || providerCode;
  };
  
  // Calculate overall quality from metrics
  const calculateOverallQuality = (metrics) => {
    return (
      metrics.completeness * 0.25 + 
      metrics.consistency * 0.25 + 
      metrics.accuracy * 0.3 + 
      metrics.timeliness * 0.2
    );
  };
  
  // Generate quality tags for summary
  const getQualityTags = () => {
    const tags = [];
    
    // Overall quality by provider
    data.providers.forEach(provider => {
      const quality = calculateOverallQuality(provider.metrics);
      tags.push({
        name: provider.name,
        quality,
        status: getQualityStatus(quality),
        text: getQualityText(quality),
        provider: provider  // Incluir el proveedor completo para acceder a sus métricas
      });
    });
    
    return tags;
  };
  
  // Prepare data and columns
  const coverageData = prepareCoverageData();
  const coverageColumns = generateCoverageColumns();
  const qualityTags = getQualityTags();
  
  return (
    <div className="data-quality-panel">
      {/* Quality summary */}
      <Row gutter={[16, 16]}>
        <Col span={24}>
          <Card>
            <Title level={4}>Data Quality Summary</Title>
            <Paragraph>
              Overall data quality is evaluated based on four key metrics: completeness, consistency, accuracy, and timeliness.
            </Paragraph>
            
            <Row gutter={[16, 16]}>
              {qualityTags
                .sort((a, b) => b.quality - a.quality) // Ordenar de mayor a menor calidad
                .map(tag => (
                <Col key={tag.name} xs={24} sm={12} md={8} lg={6}>
                  <Card 
                    size="small" 
                    title={tag.name}
                    style={{ 
                      borderLeft: `4px solid ${tag.status === 'success' ? '#52c41a' : 
                              tag.status === 'warning' ? '#faad14' : 
                              tag.status === 'error' ? '#f5222d' : 
                              '#1890ff'}`
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', marginBottom: 8 }}>
                      {tag.status === 'success' ? <CheckCircleOutlined style={{ color: '#52c41a', marginRight: 8 }} /> : 
                       tag.status === 'warning' ? <WarningOutlined style={{ color: '#faad14', marginRight: 8 }} /> : 
                       tag.status === 'error' ? <ExclamationCircleOutlined style={{ color: '#f5222d', marginRight: 8 }} /> : 
                       <InfoCircleOutlined style={{ color: '#1890ff', marginRight: 8 }} />}
                      <Text strong>{formatPercent(tag.quality)}</Text>
                      <Text type="secondary" style={{ marginLeft: 8 }}>({tag.text})</Text>
                    </div>
                    
                    <Progress 
                      percent={tag.quality * 100} 
                      strokeColor={getQualityColor(tag.quality)}
                      showInfo={false}
                      size="small"
                    />
                    
                    <Row gutter={[8, 8]} style={{ marginTop: 12 }}>
                      {tag.provider && tag.provider.metrics && (
                        <>
                          <Col span={12}>
                            <Tooltip title="Completeness">
                              <Text type="secondary">Completeness:</Text><br />
                              <Text>{formatPercent(tag.provider.metrics.completeness)}</Text>
                            </Tooltip>
                          </Col>
                          <Col span={12}>
                            <Tooltip title="Consistency">
                              <Text type="secondary">Consistency:</Text><br />
                              <Text>{formatPercent(tag.provider.metrics.consistency)}</Text>
                            </Tooltip>
                          </Col>
                          <Col span={12}>
                            <Tooltip title="Accuracy">
                              <Text type="secondary">Accuracy:</Text><br />
                              <Text>{formatPercent(tag.provider.metrics.accuracy)}</Text>
                            </Tooltip>
                          </Col>
                          <Col span={12}>
                            <Tooltip title="Timeliness">
                              <Text type="secondary">Timeliness:</Text><br />
                              <Text>{formatPercent(tag.provider.metrics.timeliness)}</Text>
                            </Tooltip>
                          </Col>
                        </>
                      )}
                    </Row>
                  </Card>
                </Col>
              ))}
            </Row>
          </Card>
        </Col>
      </Row>
      
      {/* Tabs for different views */}
      <Tabs activeKey={activeTab} onChange={setActiveTab} style={{ marginTop: 16 }}>
        <TabPane tab="Provider Quality" key="1">
          <Card>
            <Table 
              dataSource={data.providers}
              columns={providerColumns}
              rowKey="name"
              pagination={false}
            />
          </Card>
        </TabPane>
        
        <TabPane tab="Symbol Coverage" key="2">
          <Card>
            <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
              <Col xs={24} md={12}>
                <Text>Select symbol:</Text>
                <Select 
                  style={{ width: 200, marginLeft: 8 }}
                  placeholder="All symbols"
                  allowClear
                  onChange={setSelectedSymbol}
                >
                  {data.symbols_coverage.map(item => (
                    <Option key={item.symbol} value={item.symbol}>{item.symbol}</Option>
                  ))}
                </Select>
              </Col>
              <Col xs={24} md={12} style={{ textAlign: 'right' }}>
                <Radio.Group value={viewMode} onChange={e => setViewMode(e.target.value)}>
                  <Radio.Button value="table">Table</Radio.Button>
                  <Radio.Button value="cards">Cards</Radio.Button>
                </Radio.Group>
              </Col>
            </Row>
            
            {viewMode === 'table' ? (
              <Table 
                dataSource={selectedSymbol 
                  ? coverageData.filter(item => item.symbol === selectedSymbol) 
                  : coverageData
                }
                columns={coverageColumns}
                rowKey="symbol"
                pagination={selectedSymbol ? false : { pageSize: 10 }}
                scroll={{ x: 'max-content' }}
              />
            ) : (
              <Row gutter={[16, 16]}>
                {(selectedSymbol 
                  ? coverageData.filter(item => item.symbol === selectedSymbol) 
                  : coverageData
                ).map(item => (
                  <Col xs={24} sm={12} md={8} key={item.symbol}>
                    <Card title={item.symbol}>
                      {Object.entries(item.coverage).sort().map(([provider, value]) => {
                        const providerName = formatProviderName(provider);
                        return (
                          <div key={provider} style={{ marginBottom: 8 }}>
                            <Text>{providerName}: </Text>
                            <Progress 
                              percent={value * 100} 
                              size="small"
                              strokeColor={getQualityColor(value)}
                              format={() => formatPercent(value)}
                            />
                          </div>
                        );
                      })}
                      <div style={{ marginTop: 16 }}>
                        <Text strong>Overall coverage: </Text>
                        <Badge 
                          status={getQualityStatus(item.overall_coverage)} 
                          text={`${formatPercent(item.overall_coverage)} (${getQualityText(item.overall_coverage)})`}
                        />
                      </div>
                    </Card>
                  </Col>
                ))}
              </Row>
            )}
          </Card>
        </TabPane>
      </Tabs>
    </div>
  );
};

export default DataQualityPanel;
// asset_analysis page component
import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { 
  ConfigProvider, 
  theme, 
  Card, 
  Typography, 
  Input, 
  Button, 
  Select, 
  Row, 
  Col, 
  Statistic, 
  Tag, 
  Spin,
  Alert,
  Tabs,
  Table
} from 'antd';
import { SearchOutlined, ReloadOutlined, CaretUpOutlined, CaretDownOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;
const { Search } = Input;
const { Option } = Select;
const { TabPane } = Tabs;

const AssetAnalysis = ({ initialData }) => {
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [error, setError] = useState(null);
  const [symbol, setSymbol] = useState('AAPL');
  const [timeframe, setTimeframe] = useState('daily');

  // Featured assets from initialData
  const featuredAssets = initialData?.featured_assets || [
    { symbol: 'AAPL', name: 'Apple Inc.', score: 92 },
    { symbol: 'MSFT', name: 'Microsoft Corp', score: 87 },
    { symbol: 'GOOGL', name: 'Alphabet Inc.', score: 78 },
    { symbol: 'AMZN', name: 'Amazon.com Inc.', score: 76 }
  ];

  const timeframes = [
    { value: '1min', label: '1 Minuto' },
    { value: '5min', label: '5 Minutos' },
    { value: '15min', label: '15 Minutos' },
    { value: 'hour1', label: '1 Hora' },
    { value: 'hour4', label: '4 Horas' },
    { value: 'daily', label: 'Diario' },
    { value: 'weekly', label: 'Semanal' }
  ];

  const analyzeAsset = async (symbolToAnalyze = symbol, timeframeToUse = timeframe) => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch('/asset_analysis/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': document.querySelector('meta[name="csrf-token"]')?.content || ''
        },
        body: JSON.stringify({
          symbol: symbolToAnalyze,
          timeframe: timeframeToUse
        })
      });

      const data = await response.json();
      
      if (data.success && data.data) {
        setAnalysis(data.data);
        setSymbol(symbolToAnalyze);
        setTimeframe(timeframeToUse);
      } else {
        setError(data.error || 'Error al analizar el activo');
      }
    } catch (err) {
      setError('Error de conexión con la API: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  // Load initial analysis
  useEffect(() => {
    analyzeAsset('AAPL', 'daily');
  }, []);

  const renderAnalysisResults = () => {
    if (!analysis) return null;

    const { analysis: analysisData } = analysis;
    
    return (
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Score Técnico"
              value={analysisData.technical_score}
              precision={2}
              suffix="%"
              valueStyle={{ color: analysisData.technical_score > 60 ? '#3f8600' : '#cf1322' }}
            />
          </Card>
        </Col>
        
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Score Fundamental"
              value={analysisData.fundamental_score}
              precision={2}
              suffix="%"
              valueStyle={{ color: analysisData.fundamental_score > 60 ? '#3f8600' : '#cf1322' }}
            />
          </Card>
        </Col>
        
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <div style={{ textAlign: 'center' }}>
              <Text strong>Tendencia</Text>
              <div style={{ marginTop: 8 }}>
                <Tag 
                  color={analysisData.trend === 'bullish' ? 'green' : analysisData.trend === 'bearish' ? 'red' : 'orange'}
                  icon={analysisData.trend === 'bullish' ? <CaretUpOutlined /> : <CaretDownOutlined />}
                >
                  {analysisData.trend === 'bullish' ? 'Alcista' : 
                   analysisData.trend === 'bearish' ? 'Bajista' : 'Neutral'}
                </Tag>
              </div>
            </div>
          </Card>
        </Col>
        
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Confianza"
              value={analysis.confidence}
              precision={2}
              suffix="%"
              valueStyle={{ color: analysis.confidence > 80 ? '#3f8600' : '#1890ff' }}
            />
          </Card>
        </Col>
        
        <Col xs={24}>
          <Card title="Detalles del Análisis">
            <Tabs>
              <TabPane tab="📈 Principales" key="main_indicators">
                <Row gutter={16}>
                  <Col xs={24} sm={12} md={6}>
                    <Card size="small">
                      <Statistic
                        title="RSI"
                        value={analysisData.momentum.rsi}
                        precision={2}
                        valueStyle={{ 
                          color: analysisData.momentum.rsi > 70 ? '#cf1322' : 
                                analysisData.momentum.rsi < 30 ? '#3f8600' : '#1890ff' 
                        }}
                      />
                    </Card>
                  </Col>
                  <Col xs={24} sm={12} md={6}>
                    <Card size="small" title="MACD">
                      <div style={{ fontSize: '12px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                          <Text type="secondary">MACD:</Text>
                          <Text strong>{analysisData.momentum.macd?.macd_line || 'N/A'}</Text>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                          <Text type="secondary">Signal:</Text>
                          <Text strong>{analysisData.momentum.macd?.signal_line || 'N/A'}</Text>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                          <Text type="secondary">Histogram:</Text>
                          <Text strong 
                                style={{ color: (analysisData.momentum.macd?.histogram || 0) > 0 ? '#3f8600' : '#cf1322' }}>
                            {analysisData.momentum.macd?.histogram || 'N/A'}
                          </Text>
                        </div>
                        <div style={{ textAlign: 'center' }}>
                          <Tag color={(analysisData.momentum.macd?.signal || analysisData.momentum.macd_signal) === 'buy' ? 'green' : 'red'}>
                            {(analysisData.momentum.macd?.signal || analysisData.momentum.macd_signal) === 'buy' ? 'COMPRA' : 'VENTA'}
                          </Tag>
                        </div>
                      </div>
                    </Card>
                  </Col>
                  <Col xs={24} sm={12} md={6}>
                    <Card size="small" title="Bollinger Bands">
                      <div style={{ fontSize: '12px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                          <Text type="secondary">Upper:</Text>
                          <Text strong>{analysisData.bollinger_bands?.upper_band || 'N/A'}</Text>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                          <Text type="secondary">Middle:</Text>
                          <Text strong>{analysisData.bollinger_bands?.middle_band || 'N/A'}</Text>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                          <Text type="secondary">Lower:</Text>
                          <Text strong>{analysisData.bollinger_bands?.lower_band || 'N/A'}</Text>
                        </div>
                        <div style={{ textAlign: 'center' }}>
                          <Tag color={
                            (analysisData.bollinger_bands?.position || 'inside') === 'above' ? 'red' : 
                            (analysisData.bollinger_bands?.position || 'inside') === 'below' ? 'green' : 'blue'
                          }>
                            {(analysisData.bollinger_bands?.position || 'inside') === 'above' ? 'ARRIBA' : 
                             (analysisData.bollinger_bands?.position || 'inside') === 'below' ? 'ABAJO' : 'DENTRO'}
                          </Tag>
                        </div>
                      </div>
                    </Card>
                  </Col>
                  <Col xs={24} sm={12} md={6}>
                    <Card size="small">
                      <div style={{ textAlign: 'center' }}>
                        <Text strong>Tendencia de Volumen</Text>
                        <div style={{ marginTop: 8 }}>
                          <Tag color={analysisData.volume_trend === 'increasing' ? 'green' : 'red'}>
                            {analysisData.volume_trend === 'increasing' ? 'CRECIENTE' : 'DECRECIENTE'}
                          </Tag>
                        </div>
                      </div>
                    </Card>
                  </Col>
                </Row>
              </TabPane>
              
              <TabPane tab="📊 Medias Móviles" key="moving_averages">
                <Row gutter={16}>
                  <Col xs={24} sm={12} md={6}>
                    <Card size="small" title="SMA 50">
                      <div style={{ textAlign: 'center' }}>
                        <Text strong style={{ fontSize: '16px', color: '#fa8c16' }}>
                          {analysisData.moving_averages?.sma_50 || 'N/A'}
                        </Text>
                      </div>
                    </Card>
                  </Col>
                  <Col xs={24} sm={12} md={6}>
                    <Card size="small" title="SMA 200">
                      <div style={{ textAlign: 'center' }}>
                        <Text strong style={{ fontSize: '16px', color: '#52c41a' }}>
                          {analysisData.moving_averages?.sma_200 || 'N/A'}
                        </Text>
                      </div>
                    </Card>
                  </Col>
                  <Col xs={24} sm={12} md={6}>
                    <Card size="small" title="EMA 12">
                      <div style={{ textAlign: 'center' }}>
                        <Text strong style={{ fontSize: '16px', color: '#1890ff' }}>
                          {analysisData.moving_averages?.ema_12 || 'N/A'}
                        </Text>
                      </div>
                    </Card>
                  </Col>
                  <Col xs={24} sm={12} md={6}>
                    <Card size="small" title="EMA 26">
                      <div style={{ textAlign: 'center' }}>
                        <Text strong style={{ fontSize: '16px', color: '#722ed1' }}>
                          {analysisData.moving_averages?.ema_26 || 'N/A'}
                        </Text>
                      </div>
                    </Card>
                  </Col>
                </Row>
              </TabPane>
              
              <TabPane tab="🔥 Momentum Avanzado" key="advanced_momentum">
                <Row gutter={16}>
                  <Col xs={24} sm={12} md={6}>
                    <Card size="small" title="Stochastic">
                      <div style={{ fontSize: '12px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                          <Text type="secondary">%K:</Text>
                          <Text strong 
                                style={{ color: (analysisData.momentum.stochastic?.k_percent || 50) > 80 ? '#cf1322' : 
                                                (analysisData.momentum.stochastic?.k_percent || 50) < 20 ? '#3f8600' : '#1890ff' }}>
                            {analysisData.momentum.stochastic?.k_percent || 'N/A'}
                          </Text>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                          <Text type="secondary">%D:</Text>
                          <Text strong 
                                style={{ color: (analysisData.momentum.stochastic?.d_percent || 50) > 80 ? '#cf1322' : 
                                                (analysisData.momentum.stochastic?.d_percent || 50) < 20 ? '#3f8600' : '#1890ff' }}>
                            {analysisData.momentum.stochastic?.d_percent || 'N/A'}
                          </Text>
                        </div>
                        <div style={{ textAlign: 'center' }}>
                          <Tag color={
                            (analysisData.momentum.stochastic?.signal || 'neutral') === 'overbought' ? 'red' : 
                            (analysisData.momentum.stochastic?.signal || 'neutral') === 'oversold' ? 'green' : 'blue'
                          }>
                            {(analysisData.momentum.stochastic?.signal || 'neutral') === 'overbought' ? 'SOBRECOMPRA' : 
                             (analysisData.momentum.stochastic?.signal || 'neutral') === 'oversold' ? 'SOBREVENTA' : 'NEUTRAL'}
                          </Tag>
                        </div>
                      </div>
                    </Card>
                  </Col>
                  <Col xs={24} sm={12} md={6}>
                    <Card size="small" title="ADX">
                      <div style={{ fontSize: '12px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                          <Text type="secondary">ADX:</Text>
                          <Text strong 
                                style={{ color: (analysisData.momentum.adx?.adx_value || 15) > 25 ? '#3f8600' : '#cf1322' }}>
                            {analysisData.momentum.adx?.adx_value || 'N/A'}
                          </Text>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                          <Text type="secondary">+DI:</Text>
                          <Text strong>{analysisData.momentum.adx?.plus_di || 'N/A'}</Text>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                          <Text type="secondary">-DI:</Text>
                          <Text strong>{analysisData.momentum.adx?.minus_di || 'N/A'}</Text>
                        </div>
                        <div style={{ textAlign: 'center' }}>
                          <Tag color={(analysisData.momentum.adx?.trend_strength || 'weak') === 'strong' ? 'green' : 'orange'}>
                            {(analysisData.momentum.adx?.trend_strength || 'weak') === 'strong' ? 'FUERTE' : 'DÉBIL'}
                          </Tag>
                        </div>
                      </div>
                    </Card>
                  </Col>
                  <Col xs={24} sm={12} md={6}>
                    <Card size="small" title="Williams %R">
                      <div style={{ fontSize: '12px', textAlign: 'center' }}>
                        <div style={{ marginBottom: '8px' }}>
                          <Text strong 
                                style={{ color: (analysisData.momentum.williams_r?.value || -50) > -20 ? '#cf1322' : 
                                                (analysisData.momentum.williams_r?.value || -50) < -80 ? '#3f8600' : '#1890ff' }}>
                            {analysisData.momentum.williams_r?.value || 'N/A'}
                          </Text>
                        </div>
                        <div>
                          <Tag color={
                            (analysisData.momentum.williams_r?.signal || 'neutral') === 'overbought' ? 'red' : 
                            (analysisData.momentum.williams_r?.signal || 'neutral') === 'oversold' ? 'green' : 'blue'
                          }>
                            {(analysisData.momentum.williams_r?.signal || 'neutral') === 'overbought' ? 'SOBRECOMPRA' : 
                             (analysisData.momentum.williams_r?.signal || 'neutral') === 'oversold' ? 'SOBREVENTA' : 'NEUTRAL'}
                          </Tag>
                        </div>
                      </div>
                    </Card>
                  </Col>
                  <Col xs={24} sm={12} md={6}>
                    <Card size="small" title="CCI">
                      <div style={{ fontSize: '12px', textAlign: 'center' }}>
                        <div style={{ marginBottom: '8px' }}>
                          <Text strong 
                                style={{ color: (analysisData.momentum.cci?.value || 0) > 100 ? '#cf1322' : 
                                                (analysisData.momentum.cci?.value || 0) < -100 ? '#3f8600' : '#1890ff' }}>
                            {analysisData.momentum.cci?.value || 'N/A'}
                          </Text>
                        </div>
                        <div>
                          <Tag color={
                            (analysisData.momentum.cci?.signal || 'neutral') === 'overbought' ? 'red' : 
                            (analysisData.momentum.cci?.signal || 'neutral') === 'oversold' ? 'green' : 'blue'
                          }>
                            {(analysisData.momentum.cci?.signal || 'neutral') === 'overbought' ? 'SOBRECOMPRA' : 
                             (analysisData.momentum.cci?.signal || 'neutral') === 'oversold' ? 'SOBREVENTA' : 'NEUTRAL'}
                          </Tag>
                        </div>
                      </div>
                    </Card>
                  </Col>
                </Row>
              </TabPane>
              
              <TabPane tab="📈 Volatilidad & Volumen" key="volatility_volume">
                <Row gutter={16}>
                  <Col xs={24} sm={12} md={6}>
                    <Card size="small" title="ATR">
                      <div style={{ fontSize: '12px', textAlign: 'center' }}>
                        <div style={{ marginBottom: '8px' }}>
                          <Text strong 
                                style={{ color: (analysisData.atr?.volatility_level || 'normal') === 'high' ? '#cf1322' : 
                                                (analysisData.atr?.volatility_level || 'normal') === 'low' ? '#3f8600' : '#1890ff' }}>
                            {analysisData.atr?.value || 'N/A'}
                          </Text>
                        </div>
                        <div>
                          <Tag color={
                            (analysisData.atr?.volatility_level || 'normal') === 'high' ? 'red' : 
                            (analysisData.atr?.volatility_level || 'normal') === 'low' ? 'green' : 'blue'
                          }>
                            {(analysisData.atr?.volatility_level || 'normal') === 'high' ? 'ALTA' : 
                             (analysisData.atr?.volatility_level || 'normal') === 'low' ? 'BAJA' : 'NORMAL'}
                          </Tag>
                        </div>
                      </div>
                    </Card>
                  </Col>
                  <Col xs={24} sm={12} md={6}>
                    <Card size="small">
                      <Statistic
                        title="Volatilidad"
                        value={analysisData.volatility}
                        precision={2}
                        suffix="%"
                        valueStyle={{ color: analysisData.volatility > 30 ? '#cf1322' : '#3f8600' }}
                      />
                    </Card>
                  </Col>
                  <Col xs={24} sm={12} md={6}>
                    <Card size="small" title="OBV">
                      <div style={{ fontSize: '12px', textAlign: 'center' }}>
                        <div style={{ marginBottom: '8px' }}>
                          <Text strong style={{ fontSize: '14px' }}>
                            {analysisData.volume_indicators?.obv ? 
                             (analysisData.volume_indicators.obv / 1000000).toFixed(1) + 'M' : 'N/A'}
                          </Text>
                        </div>
                        <div>
                          <Tag color={(analysisData.volume_indicators?.obv_trend || 'bearish') === 'bullish' ? 'green' : 'red'}>
                            {(analysisData.volume_indicators?.obv_trend || 'bearish') === 'bullish' ? 'ALCISTA' : 'BAJISTA'}
                          </Tag>
                        </div>
                      </div>
                    </Card>
                  </Col>
                  <Col xs={24} sm={12} md={6}>
                    <Card size="small" title="VWAP">
                      <div style={{ fontSize: '12px', textAlign: 'center' }}>
                        <div style={{ marginBottom: '8px' }}>
                          <Text strong style={{ fontSize: '14px' }}>
                            {analysisData.volume_indicators?.vwap || 'N/A'}
                          </Text>
                        </div>
                        <div>
                          <Tag color={(analysisData.volume_indicators?.price_vs_vwap || 'below') === 'above' ? 'green' : 'red'}>
                            {(analysisData.volume_indicators?.price_vs_vwap || 'below') === 'above' ? 'ARRIBA' : 'ABAJO'}
                          </Tag>
                        </div>
                      </div>
                    </Card>
                  </Col>
                </Row>
              </TabPane>
              
              <TabPane tab="🔮 Análisis Avanzado" key="advanced_analysis">
                <Row gutter={16} style={{ marginBottom: '16px' }}>
                  {/* Fibonacci Retracements */}
                  <Col xs={24} md={12}>
                    <Card size="small" title="🔄 Fibonacci Retracements">
                      <div style={{ fontSize: '12px' }}>
                        <div style={{ marginBottom: '8px', padding: '8px', backgroundColor: '#f0f0f0', borderRadius: '4px' }}>
                          <Text type="secondary">Swing Range: </Text>
                          <Text strong>{analysisData.advanced_analysis?.fibonacci_retracements?.swing_low || 'N/A'} → {analysisData.advanced_analysis?.fibonacci_retracements?.swing_high || 'N/A'}</Text>
                        </div>
                        {['78_6', '61_8', '50_0', '38_2', '23_6'].map(level => (
                          <div key={level} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                            <Text type="secondary">{level.replace('_', '.')}%:</Text>
                            <Text strong style={{ 
                              color: (analysisData.advanced_analysis?.fibonacci_retracements?.nearest_level === level) ? '#1890ff' : '#000'
                            }}>
                              {analysisData.advanced_analysis?.fibonacci_retracements?.levels?.[level] || 'N/A'}
                            </Text>
                          </div>
                        ))}
                        <div style={{ textAlign: 'center', marginTop: '8px' }}>
                          <Tag color={(analysisData.advanced_analysis?.fibonacci_retracements?.trend_direction || 'neutral') === 'bullish' ? 'green' : 'red'}>
                            {(analysisData.advanced_analysis?.fibonacci_retracements?.trend_direction || 'neutral') === 'bullish' ? 'RETROCESO ALCISTA' : 'RETROCESO BAJISTA'}
                          </Tag>
                        </div>
                      </div>
                    </Card>
                  </Col>
                  
                  {/* Fair Value Gaps */}
                  <Col xs={24} md={12}>
                    <Card size="small" title="📈 Fair Value Gaps (ICT)">
                      <div style={{ fontSize: '12px' }}>
                        {/* Bullish FVG */}
                        <div style={{ marginBottom: '8px', padding: '6px', border: '1px solid #52c41a', borderRadius: '4px' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                            <Text strong style={{ color: '#52c41a' }}>Bullish FVG:</Text>
                            <Tag size="small" color={analysisData.advanced_analysis?.fair_value_gaps?.bullish_fvg?.active ? 'green' : 'default'}>
                              {analysisData.advanced_analysis?.fair_value_gaps?.bullish_fvg?.active ? 'ACTIVO' : 'INACTIVO'}
                            </Tag>
                          </div>
                          <Text type="secondary">Range: {analysisData.advanced_analysis?.fair_value_gaps?.bullish_fvg?.low || 'N/A'} - {analysisData.advanced_analysis?.fair_value_gaps?.bullish_fvg?.high || 'N/A'}</Text>
                          <div style={{ marginTop: '4px' }}>
                            <Tag size="small" color={
                              (analysisData.advanced_analysis?.fair_value_gaps?.bullish_fvg?.status || 'filled') === 'unfilled' ? 'blue' : 'orange'
                            }>
                              {(analysisData.advanced_analysis?.fair_value_gaps?.bullish_fvg?.status || 'filled') === 'unfilled' ? 'SIN LLENAR' : 'PARCIAL'}
                            </Tag>
                          </div>
                        </div>
                        
                        {/* Bearish FVG */}
                        <div style={{ marginBottom: '8px', padding: '6px', border: '1px solid #cf1322', borderRadius: '4px' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                            <Text strong style={{ color: '#cf1322' }}>Bearish FVG:</Text>
                            <Tag size="small" color={analysisData.advanced_analysis?.fair_value_gaps?.bearish_fvg?.active ? 'red' : 'default'}>
                              {analysisData.advanced_analysis?.fair_value_gaps?.bearish_fvg?.active ? 'ACTIVO' : 'INACTIVO'}
                            </Tag>
                          </div>
                          <Text type="secondary">Range: {analysisData.advanced_analysis?.fair_value_gaps?.bearish_fvg?.low || 'N/A'} - {analysisData.advanced_analysis?.fair_value_gaps?.bearish_fvg?.high || 'N/A'}</Text>
                          <div style={{ marginTop: '4px' }}>
                            <Tag size="small" color={
                              (analysisData.advanced_analysis?.fair_value_gaps?.bearish_fvg?.status || 'filled') === 'unfilled' ? 'blue' : 'orange'
                            }>
                              {(analysisData.advanced_analysis?.fair_value_gaps?.bearish_fvg?.status || 'filled') === 'unfilled' ? 'SIN LLENAR' : 'PARCIAL'}
                            </Tag>
                          </div>
                        </div>
                        
                        {/* ICT First Presented */}
                        <div style={{ padding: '6px', backgroundColor: '#f6ffed', borderRadius: '4px' }}>
                          <Text strong>ICT 1st Presented ({analysisData.advanced_analysis?.fair_value_gaps?.ict_first_presented?.time || 'N/A'}):</Text>
                          <div style={{ marginTop: '4px' }}>
                            <Tag color={(analysisData.advanced_analysis?.fair_value_gaps?.ict_first_presented?.type || 'neutral') === 'bullish' ? 'green' : 'red'}>
                              {(analysisData.advanced_analysis?.fair_value_gaps?.ict_first_presented?.type || 'neutral') === 'bullish' ? 'BULLISH' : 'BEARISH'}
                            </Tag>
                          </div>
                        </div>
                      </div>
                    </Card>
                  </Col>
                </Row>
                
                <Row gutter={16}>
                  {/* Order Blocks */}
                  <Col xs={24} md={8}>
                    <Card size="small" title="📊 Order Blocks (ICT)">
                      <div style={{ fontSize: '12px' }}>
                        {/* Bullish OB */}
                        <div style={{ marginBottom: '8px', padding: '6px', backgroundColor: '#f6ffed', borderRadius: '4px' }}>
                          <Text strong style={{ color: '#52c41a' }}>Bullish OB:</Text>
                          <div style={{ marginTop: '4px' }}>
                            <Text type="secondary">Range: {analysisData.advanced_analysis?.order_blocks?.bullish_ob?.low || 'N/A'} - {analysisData.advanced_analysis?.order_blocks?.bullish_ob?.high || 'N/A'}</Text>
                          </div>
                          <div style={{ marginTop: '4px' }}>
                            <Tag size="small" color={
                              (analysisData.advanced_analysis?.order_blocks?.bullish_ob?.strength || 'broken') === 'fresh' ? 'green' : 
                              (analysisData.advanced_analysis?.order_blocks?.bullish_ob?.strength || 'broken') === 'tested' ? 'orange' : 'red'
                            }>
                              {(analysisData.advanced_analysis?.order_blocks?.bullish_ob?.strength || 'broken').toUpperCase()}
                            </Tag>
                          </div>
                        </div>
                        
                        {/* Bearish OB */}
                        <div style={{ padding: '6px', backgroundColor: '#fff2f0', borderRadius: '4px' }}>
                          <Text strong style={{ color: '#cf1322' }}>Bearish OB:</Text>
                          <div style={{ marginTop: '4px' }}>
                            <Text type="secondary">Range: {analysisData.advanced_analysis?.order_blocks?.bearish_ob?.low || 'N/A'} - {analysisData.advanced_analysis?.order_blocks?.bearish_ob?.high || 'N/A'}</Text>
                          </div>
                          <div style={{ marginTop: '4px' }}>
                            <Tag size="small" color={
                              (analysisData.advanced_analysis?.order_blocks?.bearish_ob?.strength || 'broken') === 'fresh' ? 'green' : 
                              (analysisData.advanced_analysis?.order_blocks?.bearish_ob?.strength || 'broken') === 'tested' ? 'orange' : 'red'
                            }>
                              {(analysisData.advanced_analysis?.order_blocks?.bearish_ob?.strength || 'broken').toUpperCase()}
                            </Tag>
                          </div>
                        </div>
                      </div>
                    </Card>
                  </Col>
                  
                  {/* Pivot Points */}
                  <Col xs={24} md={8}>
                    <Card size="small" title="🎯 Pivot Points">
                      <div style={{ fontSize: '12px' }}>
                        {['r3', 'r2', 'r1', 'pivot', 's1', 's2', 's3'].map(level => (
                          <div key={level} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                            <Text type="secondary" style={{ 
                              color: level.startsWith('r') ? '#cf1322' : level === 'pivot' ? '#1890ff' : '#52c41a'
                            }}>
                              {level.toUpperCase()}:
                            </Text>
                            <Text strong>
                              {analysisData.advanced_analysis?.pivot_points?.[level] || 'N/A'}
                            </Text>
                          </div>
                        ))}
                      </div>
                    </Card>
                  </Col>
                  
                  {/* Support/Resistance */}
                  <Col xs={24} md={8}>
                    <Card size="small" title="🔗 Soporte & Resistencia">
                      <div style={{ fontSize: '12px' }}>
                        {/* Dynamic Resistance */}
                        <div style={{ marginBottom: '8px' }}>
                          <Text strong style={{ color: '#cf1322' }}>Resistencias:</Text>
                          {(analysisData.advanced_analysis?.support_resistance?.dynamic_resistance || []).map((level, index) => (
                            <div key={index} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2px' }}>
                              <Text type="secondary">{level.level}:</Text>
                              <div>
                                <Text strong style={{ marginRight: '4px' }}>{level.touches} toques</Text>
                                <Tag size="small" color={level.strength > 6 ? 'red' : level.strength > 4 ? 'orange' : 'blue'}>
                                  {level.strength > 6 ? 'FUERTE' : level.strength > 4 ? 'MEDIO' : 'DÉBIL'}
                                </Tag>
                              </div>
                            </div>
                          ))}
                        </div>
                        
                        {/* Dynamic Support */}
                        <div>
                          <Text strong style={{ color: '#52c41a' }}>Soportes:</Text>
                          {(analysisData.advanced_analysis?.support_resistance?.dynamic_support || []).map((level, index) => (
                            <div key={index} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2px' }}>
                              <Text type="secondary">{level.level}:</Text>
                              <div>
                                <Text strong style={{ marginRight: '4px' }}>{level.touches} toques</Text>
                                <Tag size="small" color={level.strength > 6 ? 'green' : level.strength > 4 ? 'orange' : 'blue'}>
                                  {level.strength > 6 ? 'FUERTE' : level.strength > 4 ? 'MEDIO' : 'DÉBIL'}
                                </Tag>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </Card>
                  </Col>
                </Row>
              </TabPane>
            </Tabs>
          </Card>
        </Col>
      </Row>
    );
  };

  return (
    <div style={{ padding: '20px' }}>
      <Row justify="space-between" align="middle" style={{ marginBottom: '20px' }}>
        <Col>
          <Title level={2}>Análisis de Activos</Title>
        </Col>
        <Col>
          <Button 
            icon={<ReloadOutlined />} 
            onClick={() => analyzeAsset()}
            loading={loading}
          >
            Actualizar
          </Button>
        </Col>
      </Row>
      
      {/* Search and Controls */}
      <Card style={{ marginBottom: '16px' }}>
        <Row gutter={16} align="middle">
          <Col xs={24} sm={8}>
            <Search
              placeholder="Símbolo (ej: AAPL)"
              value={symbol}
              onChange={(e) => setSymbol(e.target.value.toUpperCase())}
              onSearch={(value) => analyzeAsset(value, timeframe)}
              enterButton={<SearchOutlined />}
              disabled={loading}
            />
          </Col>
          <Col xs={24} sm={6}>
            <Select
              value={timeframe}
              onChange={(value) => setTimeframe(value)}
              style={{ width: '100%' }}
              disabled={loading}
            >
              {timeframes.map(tf => (
                <Option key={tf.value} value={tf.value}>{tf.label}</Option>
              ))}
            </Select>
          </Col>
          <Col xs={24} sm={6}>
            <Button 
              type="primary" 
              onClick={() => analyzeAsset()} 
              loading={loading}
              block
            >
              Analizar
            </Button>
          </Col>
        </Row>
      </Card>

      {/* Featured Assets */}
      <Card title="Activos Destacados" style={{ marginBottom: '16px' }}>
        <Row gutter={16}>
          {featuredAssets.map(asset => (
            <Col xs={12} sm={6} key={asset.symbol}>
              <Card 
                size="small" 
                hoverable
                onClick={() => analyzeAsset(asset.symbol, timeframe)}
                style={{ cursor: 'pointer' }}
              >
                <div style={{ textAlign: 'center' }}>
                  <Text strong>{asset.symbol}</Text>
                  <div style={{ marginTop: 4 }}>
                    <Text type="secondary" style={{ fontSize: '12px' }}>
                      {asset.name}
                    </Text>
                  </div>
                  <div style={{ marginTop: 4 }}>
                    <Text type={asset.score > 80 ? 'success' : 'warning'}>
                      Score: {asset.score}
                    </Text>
                  </div>
                </div>
              </Card>
            </Col>
          ))}
        </Row>
      </Card>

      {/* Error Display */}
      {error && (
        <Alert
          message="Error en el Análisis"
          description={error}
          type="error"
          showIcon
          closable
          onClose={() => setError(null)}
          style={{ marginBottom: '16px' }}
        />
      )}

      {/* Loading State */}
      {loading && (
        <Card>
          <div style={{ textAlign: 'center', padding: '40px' }}>
            <Spin size="large" />
            <div style={{ marginTop: '16px' }}>
              <Text>Analizando {symbol} en timeframe {timeframe}...</Text>
            </div>
          </div>
        </Card>
      )}

      {/* Analysis Results */}
      {!loading && analysis && renderAnalysisResults()}
      
      {/* Initial state */}
      {!loading && !analysis && !error && (
        <Card>
          <div style={{ textAlign: 'center', padding: '40px' }}>
            <Text type="secondary">
              Selecciona un activo para comenzar el análisis
            </Text>
          </div>
        </Card>
      )}
    </div>
  );
};

// Mount the component when the document is ready
document.addEventListener('DOMContentLoaded', () => {
  console.log('DOM Content Loaded - Asset Analysis');
  
  const container = document.getElementById('asset-analysis-root');
  console.log('Container found:', container);
  
  if (container) {
    console.log('Creating React root...');
    
    // Get initial data from the container
    const initialDataStr = container.getAttribute('data-initial-data');
    let initialData = {};
    
    try {
      if (initialDataStr) {
        initialData = JSON.parse(initialDataStr);
        console.log('Initial data loaded:', initialData);
      }
    } catch (e) {
      console.error('Error parsing initial data:', e);
    }
    
    const root = createRoot(container);
    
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
    console.log('React component rendered');
  } else {
    console.error('Container #asset-analysis-root not found');
  }
});
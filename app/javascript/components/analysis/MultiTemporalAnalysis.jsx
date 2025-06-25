// Componente React para análisis multi-temporal de tendencias
import React, { useState, useEffect } from 'react';
import { 
  Card, 
  Row, 
  Col, 
  Tag, 
  Progress, 
  Spin, 
  Typography, 
  Button,
  Space,
  Tooltip,
  Badge
} from 'antd';
import {
  RiseOutlined,
  FallOutlined,
  MinusOutlined,
  ClockCircleOutlined,
  InfoCircleOutlined
} from '@ant-design/icons';

const { Title, Text } = Typography;

const MultiTemporalAnalysis = ({ symbol, onRefresh }) => {
  const [loading, setLoading] = useState(false);
  const [timeframeData, setTimeframeData] = useState({});
  const [confluenceScore, setConfluenceScore] = useState(0);

  // Definir timeframes de análisis
  const timeframes = [
    { key: '1M', label: 'Mensual', category: 'largo', weight: 3 },
    { key: '1w', label: 'Semanal', category: 'largo', weight: 3 },
    { key: '1d', label: 'Diario', category: 'largo', weight: 2.5 },
    { key: '4h', label: '4 Horas', category: 'medio', weight: 2 },
    { key: '1h', label: '1 Hora', category: 'medio', weight: 1.5 },
    { key: '15m', label: '15 Min', category: 'corto', weight: 1 },
    { key: '5m', label: '5 Min', category: 'corto', weight: 0.5 }
  ];

  // Función para obtener datos de múltiples timeframes
  const fetchMultiTemporalData = async () => {
    if (!symbol) return;
    
    setLoading(true);
    const results = {};
    
    try {
      // Hacer peticiones en paralelo para todos los timeframes
      const promises = timeframes.map(async (tf) => {
        try {
          const response = await fetch('/api/v1/indicators', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'X-CSRF-Token': document.querySelector('[name="csrf-token"]').content
            },
            body: JSON.stringify({
              symbol: symbol,
              timeframe: tf.key,
              indicators: ['adx', 'rsi', 'ema', 'sma']
            })
          });

          const data = await response.json();
          
          if (data.success || data.indicators) {
            const indicators = data.indicators || data;
            
            return {
              timeframe: tf.key,
              data: analyzeTrendForTimeframe(indicators, tf)
            };
          }
          
          return { timeframe: tf.key, data: null };
        } catch (error) {
          console.error(`Error fetching ${tf.key}:`, error);
          return { timeframe: tf.key, data: null };
        }
      });

      const responses = await Promise.all(promises);
      
      // Procesar resultados
      responses.forEach(({ timeframe, data }) => {
        if (data) {
          results[timeframe] = data;
        }
      });

      setTimeframeData(results);
      calculateConfluence(results);
      
    } catch (error) {
      console.error('Error in multi-temporal analysis:', error);
    } finally {
      setLoading(false);
    }
  };

  // Analizar tendencia para un timeframe específico
  const analyzeTrendForTimeframe = (indicators, timeframe) => {
    const analysis = {
      timeframe: timeframe.key,
      category: timeframe.category,
      weight: timeframe.weight,
      trend: 'neutral',
      strength: 0,
      rsi: null,
      adx: null,
      confidence: 0
    };

    // Analizar ADX
    if (indicators.adx) {
      const adx = indicators.adx.adx;
      const plusDI = indicators.adx.plus_di;
      const minusDI = indicators.adx.minus_di;
      
      if (adx && adx.length > 0) {
        const currentADX = adx[adx.length - 1];
        analysis.adx = currentADX;
        analysis.strength = currentADX;
        
        if (plusDI && minusDI && plusDI.length > 0 && minusDI.length > 0) {
          const currentPlusDI = plusDI[plusDI.length - 1];
          const currentMinusDI = minusDI[minusDI.length - 1];
          
          if (currentPlusDI > currentMinusDI) {
            analysis.trend = 'bullish';
          } else if (currentMinusDI > currentPlusDI) {
            analysis.trend = 'bearish';
          }
          
          // Calcular confianza basada en la diferencia entre DI
          const difference = Math.abs(currentPlusDI - currentMinusDI);
          analysis.confidence = Math.min(difference * 2, 100);
        }
      }
    }

    // Analizar RSI
    if (indicators.rsi) {
      let rsiValue;
      if (Array.isArray(indicators.rsi)) {
        rsiValue = indicators.rsi[indicators.rsi.length - 1];
      } else {
        rsiValue = indicators.rsi;
      }
      
      if (rsiValue && !isNaN(rsiValue)) {
        analysis.rsi = rsiValue;
      }
    }

    // Analizar EMAs para confirmar tendencia
    if (indicators.ema) {
      // Aquí podrías añadir lógica adicional para EMAs
      // Por ahora, usamos principalmente ADX y RSI
    }

    return analysis;
  };

  // Calcular confluencia entre timeframes
  const calculateConfluence = (data) => {
    const analyses = Object.values(data).filter(item => item);
    if (analyses.length === 0) {
      setConfluenceScore(0);
      return;
    }

    let bullishScore = 0;
    let bearishScore = 0;
    let totalWeight = 0;

    analyses.forEach(analysis => {
      const weight = analysis.weight || 1;
      totalWeight += weight;
      
      if (analysis.trend === 'bullish') {
        bullishScore += weight * (analysis.confidence / 100);
      } else if (analysis.trend === 'bearish') {
        bearishScore += weight * (analysis.confidence / 100);
      }
    });

    // Calcular score de confluencia (-100 a +100)
    const netScore = (bullishScore - bearishScore) / totalWeight * 100;
    setConfluenceScore(Math.round(netScore));
  };

  // Obtener color para la tendencia
  const getTrendColor = (trend, strength) => {
    if (trend === 'bullish') {
      return strength > 25 ? '#52c41a' : '#73d13d';
    } else if (trend === 'bearish') {
      return strength > 25 ? '#ff4d4f' : '#ff7875';
    }
    return '#d9d9d9';
  };

  // Obtener icono para la tendencia
  const getTrendIcon = (trend) => {
    switch (trend) {
      case 'bullish': return <RiseOutlined />;
      case 'bearish': return <FallOutlined />;
      default: return <MinusOutlined />;
    }
  };

  // Obtener texto legible para la categoría
  const getCategoryLabel = (category) => {
    switch (category) {
      case 'largo': return 'Largo Plazo';
      case 'medio': return 'Medio Plazo';
      case 'corto': return 'Corto Plazo';
      default: return category;
    }
  };

  useEffect(() => {
    if (symbol) {
      fetchMultiTemporalData();
    }
  }, [symbol]);

  if (!symbol) {
    return (
      <Card title="Análisis Multi-Temporal">
        <div style={{ textAlign: 'center', padding: '40px', color: '#999' }}>
          Selecciona un activo para ver el análisis multi-temporal
        </div>
      </Card>
    );
  }

  return (
    <div style={{ marginTop: 24 }}>
      <Card 
        title={
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span>
              <ClockCircleOutlined style={{ marginRight: 8 }} />
              Análisis Multi-Temporal: {symbol}
            </span>
            <Button 
              type="primary" 
              size="small" 
              onClick={fetchMultiTemporalData}
              loading={loading}
            >
              Actualizar
            </Button>
          </div>
        }
        extra={
          <Badge 
            count={`Confluencia: ${confluenceScore > 0 ? '+' : ''}${confluenceScore}`} 
            style={{ 
              backgroundColor: confluenceScore > 20 ? '#52c41a' : 
                             confluenceScore < -20 ? '#ff4d4f' : '#faad14'
            }} 
          />
        }
      >
        <Spin spinning={loading}>
          {/* Resumen de Confluencia */}
          <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
            <Col span={24}>
              <Card size="small" style={{ background: '#f8f9fa' }}>
                <Row align="middle">
                  <Col flex="auto">
                    <div>
                      <Text strong>Confluencia General: </Text>
                      <Tag 
                        color={confluenceScore > 20 ? 'green' : 
                               confluenceScore < -20 ? 'red' : 'orange'}
                        style={{ marginLeft: 8 }}
                      >
                        {confluenceScore > 20 ? 'ALCISTA' : 
                         confluenceScore < -20 ? 'BAJISTA' : 'NEUTRAL'}
                      </Tag>
                    </div>
                    <div style={{ fontSize: '12px', color: '#666', marginTop: 4 }}>
                      Cuando múltiples timeframes coinciden, la probabilidad de éxito aumenta
                    </div>
                  </Col>
                  <Col>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ 
                        fontSize: '24px', 
                        fontWeight: 'bold',
                        color: confluenceScore > 20 ? '#52c41a' : 
                               confluenceScore < -20 ? '#ff4d4f' : '#faad14'
                      }}>
                        {confluenceScore > 0 ? '+' : ''}{confluenceScore}
                      </div>
                      <div style={{ fontSize: '12px', color: '#999' }}>Score</div>
                    </div>
                  </Col>
                </Row>
              </Card>
            </Col>
          </Row>

          {/* Análisis por Timeframe */}
          <Row gutter={[16, 16]}>
            {timeframes.map(tf => {
              const data = timeframeData[tf.key];
              
              return (
                <Col xs={24} sm={12} lg={8} xl={6} key={tf.key}>
                  <Card 
                    size="small"
                    style={{ 
                      height: '180px',
                      border: data ? `2px solid ${getTrendColor(data.trend, data.strength)}` : undefined
                    }}
                  >
                    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                      {/* Header */}
                      <div style={{ marginBottom: 12 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Text strong>{tf.label}</Text>
                          <Tag size="small" color="blue">{getCategoryLabel(tf.category)}</Tag>
                        </div>
                      </div>

                      {/* Contenido */}
                      {data ? (
                        <div style={{ flex: 1 }}>
                          {/* Tendencia principal */}
                          <div style={{ marginBottom: 8 }}>
                            <div style={{ display: 'flex', alignItems: 'center', marginBottom: 4 }}>
                              <span style={{ color: getTrendColor(data.trend, data.strength) }}>
                                {getTrendIcon(data.trend)}
                              </span>
                              <Text strong style={{ marginLeft: 4, textTransform: 'capitalize' }}>
                                {data.trend === 'bullish' ? 'Alcista' : 
                                 data.trend === 'bearish' ? 'Bajista' : 'Neutral'}
                              </Text>
                            </div>
                          </div>

                          {/* ADX */}
                          {data.adx && (
                            <div style={{ marginBottom: 8 }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                                <span>Fuerza (ADX)</span>
                                <span>{data.adx.toFixed(1)}</span>
                              </div>
                              <Progress 
                                percent={Math.min(data.adx * 2, 100)} 
                                strokeColor={data.adx > 25 ? '#52c41a' : '#faad14'}
                                showInfo={false}
                                size="small"
                              />
                            </div>
                          )}

                          {/* RSI */}
                          {data.rsi && (
                            <div style={{ marginBottom: 8 }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                                <span>RSI</span>
                                <span>{data.rsi.toFixed(1)}</span>
                              </div>
                              <Progress 
                                percent={data.rsi} 
                                strokeColor={
                                  data.rsi > 70 ? '#ff4d4f' : 
                                  data.rsi < 30 ? '#52c41a' : '#1677ff'
                                }
                                showInfo={false}
                                size="small"
                              />
                            </div>
                          )}

                          {/* Confianza */}
                          <div style={{ fontSize: '11px', color: '#999' }}>
                            Confianza: {data.confidence?.toFixed(0) || 0}%
                          </div>
                        </div>
                      ) : (
                        <div style={{ 
                          flex: 1, 
                          display: 'flex', 
                          alignItems: 'center', 
                          justifyContent: 'center',
                          color: '#999'
                        }}>
                          Sin datos
                        </div>
                      )}
                    </div>
                  </Card>
                </Col>
              );
            })}
          </Row>

          {/* Interpretación y recomendaciones */}
          <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
            <Col span={24}>
              <Card 
                size="small" 
                title={
                  <span>
                    <InfoCircleOutlined style={{ marginRight: 8 }} />
                    Interpretación
                  </span>
                }
              >
                <div>
                  {confluenceScore > 30 && (
                    <div style={{ color: '#52c41a', marginBottom: 8 }}>
                      <strong>🚀 Señal Alcista Fuerte:</strong> Múltiples timeframes confirman tendencia alcista. 
                      Considera posiciones largas con stop loss apropiado.
                    </div>
                  )}
                  
                  {confluenceScore < -30 && (
                    <div style={{ color: '#ff4d4f', marginBottom: 8 }}>
                      <strong>📉 Señal Bajista Fuerte:</strong> Múltiples timeframes confirman tendencia bajista. 
                      Considera posiciones cortas o evita compras.
                    </div>
                  )}
                  
                  {Math.abs(confluenceScore) <= 30 && (
                    <div style={{ color: '#faad14', marginBottom: 8 }}>
                      <strong>⚠️ Mercado Indeciso:</strong> Los timeframes no muestran confluencia clara. 
                      Espera una señal más definida antes de operar.
                    </div>
                  )}

                  <div style={{ fontSize: '12px', color: '#666', marginTop: 12 }}>
                    <strong>Tip:</strong> Para mayor probabilidad de éxito, busca que al menos 3 timeframes 
                    diferentes confirmen la misma dirección antes de entrar en una posición.
                  </div>
                </div>
              </Card>
            </Col>
          </Row>
        </Spin>
      </Card>
    </div>
  );
};

export default MultiTemporalAnalysis;
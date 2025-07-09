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
import { TimeframeHelper, MULTI_TEMPORAL_SETS } from '../../config/timeframes';

const { Title, Text } = Typography;

const MultiTemporalAnalysis = ({ symbol, onRefresh }) => {
  const [loading, setLoading] = useState(false);
  const [timeframeData, setTimeframeData] = useState({});
  const [confluenceScore, setConfluenceScore] = useState(0);

  // Obtener timeframes del servicio centralizado
  const [timeframes, setTimeframes] = useState([]);
  
  // Cargar configuración de timeframes al montar el componente
  useEffect(() => {
    const loadTimeframes = async () => {
      try {
        // Usar TimeframeHelper para cargar configuración
        const loaded = await TimeframeHelper.loadFromServer();
        if (loaded) {
          // Usar el set completo para análisis multi-temporal
          const completeSet = TimeframeHelper.getMultiTemporalSet('complete');
          const timeframesConfig = completeSet.map(tf => {
            const config = TimeframeHelper.getConfig(tf);
            return {
              key: tf,
              label: config.label,
              category: config.category,
              weight: config.weight,
              description: config.description
            };
          });
          setTimeframes(timeframesConfig);
        } else {
          // Fallback a configuración local
          console.warn('Failed to load timeframes config from server, using local config');
          const completeSet = MULTI_TEMPORAL_SETS.complete;
          const timeframesConfig = completeSet.map(tf => {
            const config = TimeframeHelper.getConfig(tf);
            return {
              key: tf,
              label: config.label,
              category: config.category,
              weight: config.weight,
              description: config.description
            };
          });
          setTimeframes(timeframesConfig);
        }
      } catch (error) {
        console.error('Error loading timeframes config:', error);
        // Fallback a configuración hardcodeada
        setTimeframes([
          { key: '1M', label: 'Mensual', category: 'long', weight: 6 },
          { key: '1w', label: 'Semanal', category: 'long', weight: 5 },
          { key: '1d', label: 'Diario', category: 'long', weight: 4 },
          { key: '4h', label: '4 Horas', category: 'medium', weight: 3 },
          { key: '1h', label: '1 Hora', category: 'medium', weight: 2.5 },
          { key: '15m', label: '15 Min', category: 'short', weight: 1.5 },
          { key: '5m', label: '5 Min', category: 'short', weight: 1 }
        ]);
      }
    };
    
    loadTimeframes();
  }, []);

  // Función para obtener datos de múltiples timeframes
  const fetchMultiTemporalData = async () => {
    if (!symbol) return;
    
    console.log('=== STARTING MULTI-TEMPORAL ANALYSIS ===');
    console.log('Symbol:', symbol);
    
    setLoading(true);
    const results = {};
    
    try {
      // Hacer peticiones en paralelo para todos los timeframes
      const promises = timeframes.map(async (tf) => {
        console.log(`Fetching data for ${tf.key}...`);
        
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

          console.log(`Response for ${tf.key}:`, response.status);
          
          const data = await response.json();
          console.log(`Data for ${tf.key}:`, data);
          
          if (data.success || data.indicators) {
            const indicators = data.indicators || data;
            console.log(`Indicators for ${tf.key}:`, indicators);
            
            return {
              timeframe: tf.key,
              data: analyzeTrendForTimeframe(indicators, tf)
            };
          } else {
            console.warn(`No valid data for ${tf.key}:`, data);
            return { timeframe: tf.key, data: null };
          }
          
        } catch (error) {
          console.error(`Error fetching ${tf.key}:`, error);
          return { timeframe: tf.key, data: null };
        }
      });

      const responses = await Promise.all(promises);
      console.log('All responses:', responses);
      
      // Procesar resultados
      responses.forEach(({ timeframe, data }) => {
        if (data) {
          results[timeframe] = data;
        }
      });

      console.log('Final results:', results);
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
    console.log(`=== ANALYZING ${timeframe.key} ===`);
    console.log('Raw indicators:', indicators);
    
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

    // Analizar RSI primero
    if (indicators.rsi) {
      let rsiValue;
      if (Array.isArray(indicators.rsi)) {
        // Encontrar el último valor válido (no cero)
        const validRSI = indicators.rsi.filter(val => val > 0);
        if (validRSI.length > 0) {
          rsiValue = validRSI[validRSI.length - 1];
        }
      } else if (typeof indicators.rsi === 'number' && indicators.rsi > 0) {
        rsiValue = indicators.rsi;
      }
      
      if (rsiValue && !isNaN(rsiValue)) {
        analysis.rsi = rsiValue;
        console.log(`${timeframe.key} RSI:`, rsiValue);
      }
    }

    // Analizar ADX - este es el indicador clave
    let adxTrend = 'neutral';
    let adxConfidence = 0;
    
    if (indicators.adx) {
      console.log(`${timeframe.key} ADX raw data:`, {
        adx: indicators.adx.adx,
        plus_di: indicators.adx.plus_di,
        minus_di: indicators.adx.minus_di
      });
      
      const adxArray = indicators.adx.adx;
      const plusDIArray = indicators.adx.plus_di;
      const minusDIArray = indicators.adx.minus_di;
      
      if (adxArray && plusDIArray && minusDIArray) {
        // Encontrar los últimos valores válidos (no cero)
        const validADX = adxArray.filter(val => val > 0);
        const validPlusDI = plusDIArray.filter(val => val > 0);
        const validMinusDI = minusDIArray.filter(val => val > 0);
        
        console.log(`${timeframe.key} Valid values:`, {
          adx: validADX.slice(-3),
          plus_di: validPlusDI.slice(-3),
          minus_di: validMinusDI.slice(-3)
        });
        
        if (validADX.length > 0 && validPlusDI.length > 0 && validMinusDI.length > 0) {
          const currentADX = validADX[validADX.length - 1];
          const currentPlusDI = validPlusDI[validPlusDI.length - 1];
          const currentMinusDI = validMinusDI[validMinusDI.length - 1];
          
          analysis.adx = currentADX;
          analysis.strength = currentADX;
          
          console.log(`${timeframe.key} Final values:`, {
            adx: currentADX,
            plus_di: currentPlusDI,
            minus_di: currentMinusDI
          });
          
          const difference = Math.abs(currentPlusDI - currentMinusDI);
          console.log(`${timeframe.key} DI difference:`, difference);
          
          // Determinar tendencia basada en DI - usando umbral muy bajo
          if (difference >= 0.5) { // Umbral extremadamente bajo
            if (currentPlusDI > currentMinusDI) {
              adxTrend = 'bullish';
            } else {
              adxTrend = 'bearish';
            }
            adxConfidence = Math.min(Math.max(difference * 3, 15), 100); // Mínimo 15% de confianza
          } else {
            // Incluso con diferencias muy pequeñas, usar la dirección
            if (Math.abs(currentPlusDI - currentMinusDI) > 0.1) {
              adxTrend = currentPlusDI > currentMinusDI ? 'bullish' : 'bearish';
              adxConfidence = 10; // Confianza mínima
            }
          }
          
          console.log(`${timeframe.key} ADX analysis:`, {
            trend: adxTrend,
            confidence: adxConfidence,
            difference: difference
          });
        } else {
          console.warn(`${timeframe.key} No valid ADX data found`);
        }
      }
    }

    // Analizar EMAs para tendencia adicional
    let emaTrend = 'neutral';
    let emaConfidence = 0;
    
    if (indicators.ema && Array.isArray(indicators.ema)) {
      const validEMA = indicators.ema.filter(val => val > 0);
      console.log(`${timeframe.key} Valid EMA values:`, validEMA.slice(-5));
      
      if (validEMA.length >= 3) {
        const lastEMA = validEMA[validEMA.length - 1];
        const prevEMA = validEMA[validEMA.length - 2];
        const oldEMA = validEMA[validEMA.length - 3];
        
        // Calcular tendencia en las últimas 3 lecturas
        const change1 = ((lastEMA - prevEMA) / prevEMA) * 100;
        const change2 = ((prevEMA - oldEMA) / oldEMA) * 100;
        const avgChange = (change1 + change2) / 2;
        
        console.log(`${timeframe.key} EMA changes:`, {
          change1: change1.toFixed(3),
          change2: change2.toFixed(3),
          avgChange: avgChange.toFixed(3)
        });
        
        if (Math.abs(avgChange) > 0.01) { // Umbral extremadamente bajo
          emaTrend = avgChange > 0 ? 'bullish' : 'bearish';
          emaConfidence = Math.min(Math.abs(avgChange) * 20, 40);
        }
      }
    }
    
    // Añadir RSI al análisis
    let rsiTrend = 'neutral';
    let rsiConfidence = 0;
    
    if (analysis.rsi) {
      if (analysis.rsi > 55) {
        rsiTrend = 'bullish';
        rsiConfidence = Math.min((analysis.rsi - 50) * 2, 30);
      } else if (analysis.rsi < 45) {
        rsiTrend = 'bearish';
        rsiConfidence = Math.min((50 - analysis.rsi) * 2, 30);
      }
    }
    
    // Combinar señales con nueva lógica
    let bullishSignals = 0;
    let bearishSignals = 0;
    let totalConfidence = 0;
    
    // ADX tiene el mayor peso
    if (adxTrend === 'bullish') {
      bullishSignals += 3;
      totalConfidence += adxConfidence * 0.6;
    } else if (adxTrend === 'bearish') {
      bearishSignals += 3;
      totalConfidence += adxConfidence * 0.6;
    }
    
    // EMA tiene peso medio
    if (emaTrend === 'bullish') {
      bullishSignals += 2;
      totalConfidence += emaConfidence * 0.3;
    } else if (emaTrend === 'bearish') {
      bearishSignals += 2;
      totalConfidence += emaConfidence * 0.3;
    }
    
    // RSI tiene peso menor pero ayuda
    if (rsiTrend === 'bullish') {
      bullishSignals += 1;
      totalConfidence += rsiConfidence * 0.1;
    } else if (rsiTrend === 'bearish') {
      bearishSignals += 1;
      totalConfidence += rsiConfidence * 0.1;
    }
    
    // Determinar tendencia final con umbral más bajo
    if (bullishSignals > bearishSignals && bullishSignals >= 1) {
      analysis.trend = 'bullish';
    } else if (bearishSignals > bullishSignals && bearishSignals >= 1) {
      analysis.trend = 'bearish';
    } else {
      analysis.trend = 'neutral';
    }
    
    analysis.confidence = Math.min(Math.max(totalConfidence, 10), 100); // Mínimo 10% de confianza
    
    console.log(`${timeframe.key} === FINAL RESULT ===`, {
      trend: analysis.trend,
      confidence: analysis.confidence.toFixed(1),
      adx: analysis.adx?.toFixed(1),
      rsi: analysis.rsi?.toFixed(1),
      signals: { bullish: bullishSignals, bearish: bearishSignals }
    });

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
                      height: '220px',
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
                          {/* Tendencia principal con indicador visual más prominente */}
                          <div style={{ marginBottom: 12, textAlign: 'center' }}>
                            <div style={{ 
                              display: 'flex', 
                              alignItems: 'center', 
                              justifyContent: 'center',
                              marginBottom: 8,
                              padding: '8px 12px',
                              borderRadius: '8px',
                              background: data.trend === 'bullish' ? 'rgba(82, 196, 26, 0.1)' :
                                         data.trend === 'bearish' ? 'rgba(255, 77, 79, 0.1)' : 'rgba(217, 217, 217, 0.1)',
                              border: `2px solid ${getTrendColor(data.trend, data.strength)}`
                            }}>
                              <span style={{ 
                                color: getTrendColor(data.trend, data.strength),
                                fontSize: '20px',
                                marginRight: 8
                              }}>
                                {getTrendIcon(data.trend)}
                              </span>
                              <Text strong style={{ 
                                color: getTrendColor(data.trend, data.strength),
                                fontSize: '16px',
                                textTransform: 'uppercase',
                                letterSpacing: '0.5px'
                              }}>
                                {data.trend === 'bullish' ? 'ALCISTA' : 
                                 data.trend === 'bearish' ? 'BAJISTA' : 'LATERAL'}
                              </Text>
                            </div>
                            
                            {/* Indicador de fuerza de tendencia */}
                            {data.adx && (
                              <div style={{ fontSize: '12px', color: '#666' }}>
                                Fuerza: <span style={{ color: getTrendColor(data.trend, data.strength), fontWeight: 'bold' }}>
                                  {data.adx > 50 ? 'MUY FUERTE' : data.adx > 25 ? 'FUERTE' : 'DÉBIL'}
                                </span>
                              </div>
                            )}
                          </div>

                          {/* ADX - Compacto */}
                          {data.adx && (
                            <div style={{ marginBottom: 6 }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', marginBottom: 2 }}>
                                <span>ADX</span>
                                <span>{data.adx.toFixed(0)}</span>
                              </div>
                              <Progress 
                                percent={Math.min(data.adx * 2, 100)} 
                                strokeColor={data.adx > 25 ? '#52c41a' : '#faad14'}
                                showInfo={false}
                                size="small"
                                strokeWidth={4}
                              />
                            </div>
                          )}

                          {/* RSI - Compacto */}
                          {data.rsi && (
                            <div style={{ marginBottom: 6 }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', marginBottom: 2 }}>
                                <span>RSI</span>
                                <span>{data.rsi.toFixed(0)}</span>
                              </div>
                              <Progress 
                                percent={data.rsi} 
                                strokeColor={
                                  data.rsi > 70 ? '#ff4d4f' : 
                                  data.rsi < 30 ? '#52c41a' : '#1677ff'
                                }
                                showInfo={false}
                                size="small"
                                strokeWidth={4}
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
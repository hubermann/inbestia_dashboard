// Componente React para análisis multi-temporal de tendencias - VERSIÓN CORREGIDA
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

  // Configuración fija optimizada - timeframes que sabemos que funcionan
  const [timeframes, setTimeframes] = useState([]);
  
  useEffect(() => {
    // Usar configuración fija que sabemos que funciona
    const optimizedTimeframes = [
      { key: '15m', label: '15 Min', category: 'short', weight: 0.3, description: 'Análisis de corto plazo' },
      { key: '1h', label: '1 Hora', category: 'medium', weight: 0.5, description: 'Tendencias de mediano plazo' },
      { key: '4h', label: '4 Horas', category: 'medium', weight: 0.7, description: 'Análisis de mediano plazo' },
      { key: '1d', label: 'Diario', category: 'long', weight: 1.0, description: 'Tendencias de largo plazo' },
      { key: '1w', label: 'Semanal', category: 'long', weight: 1.5, description: 'Análisis de largo plazo' }
    ];
    
    console.log('MultiTemporalAnalysis: Using optimized timeframes:', optimizedTimeframes.map(tf => tf.key));
    setTimeframes(optimizedTimeframes);
  }, []);

  // Función para obtener datos de múltiples timeframes - SECUENCIAL
  const fetchMultiTemporalData = async () => {
    if (!symbol) return;
    
    console.log('=== STARTING MULTI-TEMPORAL ANALYSIS (SEQUENTIAL) ===');
    console.log('Symbol:', symbol);
    console.log('Timeframes to analyze:', timeframes.map(tf => tf.key));
    
    setLoading(true);
    const results = {};
    
    try {
      // Hacer peticiones SECUENCIALES para evitar sobrecargar la API
      for (const tf of timeframes) {
        console.log(`\n--- Fetching ${tf.key} ---`);
        
        try {
          const startTime = Date.now();
          
          const response = await fetch('/api/v1/indicators', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'X-CSRF-Token': document.querySelector('[name="csrf-token"]').content
            },
            body: JSON.stringify({
              symbol: symbol,
              timeframe: tf.key,
              indicators: ['adx', 'rsi', 'ema'] // Solo indicadores esenciales
            })
          });

          const duration = Date.now() - startTime;
          console.log(`${tf.key} response in ${duration}ms:`, response.status);
          
          if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
          }
          
          const data = await response.json();
          console.log(`${tf.key} data:`, data);
          
          if (data.success || data.indicators) {
            const indicators = data.indicators || data;
            console.log(`${tf.key} indicators:`, Object.keys(indicators));
            
            const analysis = analyzeTrendForTimeframe(indicators, tf);
            if (analysis) {
              results[tf.key] = analysis;
              console.log(`${tf.key} analysis result:`, analysis);
            }
          } else {
            console.warn(`${tf.key}: No valid data`);
          }
          
          // Pequeña pausa entre requests para no sobrecargar
          await new Promise(resolve => setTimeout(resolve, 100));
          
        } catch (error) {
          console.error(`${tf.key} error:`, error);
        }
      }

      console.log('\n=== FINAL RESULTS ===');
      console.log('Successful analyses:', Object.keys(results));
      
      setTimeframeData(results);
      calculateConfluence(results);
      
    } catch (error) {
      console.error('Error in multi-temporal analysis:', error);
    } finally {
      setLoading(false);
    }
  };

  // Analizar tendencia para un timeframe específico - SIMPLIFICADO Y ROBUSTO
  const analyzeTrendForTimeframe = (indicators, timeframe) => {
    console.log(`=== ANALYZING ${timeframe.key} ===`);
    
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

    try {
      // === ANALIZAR RSI ===
      if (indicators.rsi) {
        let rsiValue = null;
        if (Array.isArray(indicators.rsi)) {
          const validRSI = indicators.rsi.filter(val => val > 0 && val <= 100);
          if (validRSI.length > 0) {
            rsiValue = validRSI[validRSI.length - 1];
          }
        } else if (typeof indicators.rsi === 'number' && indicators.rsi > 0) {
          rsiValue = indicators.rsi;
        }
        
        if (rsiValue && !isNaN(rsiValue)) {
          analysis.rsi = rsiValue;
          console.log(`${timeframe.key} RSI: ${rsiValue.toFixed(2)}`);
        }
      }

      // === ANALIZAR ADX ===
      if (indicators.adx && indicators.adx.adx && indicators.adx.plus_di && indicators.adx.minus_di) {
        const adxArray = indicators.adx.adx;
        const plusDIArray = indicators.adx.plus_di;
        const minusDIArray = indicators.adx.minus_di;
        
        // Obtener últimos valores válidos
        const validADX = adxArray.filter(val => val > 0);
        const validPlusDI = plusDIArray.filter(val => val >= 0);
        const validMinusDI = minusDIArray.filter(val => val >= 0);
        
        if (validADX.length > 0 && validPlusDI.length > 0 && validMinusDI.length > 0) {
          const currentADX = validADX[validADX.length - 1];
          const currentPlusDI = validPlusDI[validPlusDI.length - 1];
          const currentMinusDI = validMinusDI[validMinusDI.length - 1];
          
          analysis.adx = currentADX;
          analysis.strength = currentADX;
          
          console.log(`${timeframe.key} ADX: ${currentADX.toFixed(2)}, +DI: ${currentPlusDI.toFixed(2)}, -DI: ${currentMinusDI.toFixed(2)}`);
        }
      }

      // === DETERMINAR TENDENCIA SIMPLE ===
      let signals = { bullish: 0, bearish: 0 };
      
      // Señal ADX
      if (analysis.adx && indicators.adx.plus_di && indicators.adx.minus_di) {
        const plusDI = indicators.adx.plus_di[indicators.adx.plus_di.length - 1];
        const minusDI = indicators.adx.minus_di[indicators.adx.minus_di.length - 1];
        
        if (plusDI > minusDI) {
          signals.bullish += 2;
        } else if (minusDI > plusDI) {
          signals.bearish += 2;
        }
      }
      
      // Señal RSI
      if (analysis.rsi) {
        if (analysis.rsi > 55) {
          signals.bullish += 1;
        } else if (analysis.rsi < 45) {
          signals.bearish += 1;
        }
      }
      
      // Determinar tendencia final
      if (signals.bullish > signals.bearish) {
        analysis.trend = 'bullish';
        analysis.confidence = Math.min(40 + (signals.bullish * 10), 80);
      } else if (signals.bearish > signals.bullish) {
        analysis.trend = 'bearish';
        analysis.confidence = Math.min(40 + (signals.bearish * 10), 80);
      } else {
        analysis.trend = 'neutral';
        analysis.confidence = 20;
      }
      
      console.log(`${timeframe.key} RESULT: ${analysis.trend} (confidence: ${analysis.confidence}%)`);
      return analysis;
      
    } catch (error) {
      console.error(`Error analyzing ${timeframe.key}:`, error);
      return {
        timeframe: timeframe.key,
        category: timeframe.category,
        weight: timeframe.weight,
        trend: 'neutral',
        strength: 0,
        confidence: 0,
        error: error.message
      };
    }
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
      case 'long': return 'Largo Plazo';
      case 'medium': return 'Medio Plazo';
      case 'short': return 'Corto Plazo';
      default: return category;
    }
  };

  useEffect(() => {
    if (symbol && timeframes.length > 0) {
      fetchMultiTemporalData();
    }
  }, [symbol, timeframes]);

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
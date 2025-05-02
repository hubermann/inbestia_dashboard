import React, { useState, useEffect, useRef } from 'react';
// Ya no usamos react-router-dom dentro del componente
import { 
  Card, 
  Row, 
  Col, 
  Form, 
  Input, 
  Select, 
  Button, 
  Typography, 
  Divider, 
  Progress,
  Tag,
  Spin,
  Empty,
  Alert,
  Tabs,
  Statistic,
  Table,
  Space,
  message
} from 'antd';
// Importamos Chart.js directamente
import Chart from 'chart.js/auto';
import {
  SearchOutlined,
  StockOutlined,
  LineChartOutlined,
  CheckCircleOutlined,
  ExclamationCircleOutlined,
  CloseCircleOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined
} from '@ant-design/icons';

const { Title, Text, Paragraph } = Typography;
const { Option } = Select;
const { TabPane } = Tabs;

const AssetAnalysis = ({ initialSymbol }) => {
  // Obtener el símbolo de la URL manualmente
  const urlParts = window.location.pathname.split('/');
  const id = urlParts.length > 2 ? urlParts[2] : null;
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [historicalData, setHistoricalData] = useState(null);
  const [error, setError] = useState(null);
  const chartRef = useRef(null);
  const chartInstance = useRef(null);

  // Verificar si hay un símbolo en la URL o pasado como prop
  useEffect(() => {
    // Intentar obtener un símbolo para analizar
    const symbolToAnalyze = id || initialSymbol;
    
    if (symbolToAnalyze) {
      console.log('Analizando símbolo:', symbolToAnalyze);
      form.setFieldsValue({ symbol: symbolToAnalyze });
      handleAnalysis({ symbol: symbolToAnalyze, timeframe: 'daily', include_fundamental: true });
    }
  }, [id, initialSymbol, form]);

  // Efecto para inicializar el gráfico cuando cambian los datos históricos
  useEffect(() => {
    if (historicalData && historicalData.data && historicalData.data.length > 0 && chartRef.current) {
      console.log('Inicializando gráfico con datos:', historicalData.data);
      
      // Destruir el gráfico anterior si existe
      if (chartInstance.current) {
        chartInstance.current.destroy();
      }
      
      const ctx = chartRef.current.getContext('2d');
      
      // Preparar los datos para Chart.js
      const labels = historicalData.data.map(item => item.date);
      const prices = historicalData.data.map(item => item.close);
      
      // Asegurarse de que Chart.js esté disponible
      if (typeof Chart === 'undefined') {
        console.error('Chart.js no está cargado. Cargando Chart.js dinámicamente...');
        
        // Cargar Chart.js dinámicamente
        const script = document.createElement('script');
        script.src = 'https://cdn.jsdelivr.net/npm/chart.js@3.9.1/dist/chart.min.js';
        script.async = true;
        script.onload = () => {
          console.log('Chart.js cargado correctamente');
          initializeChart(ctx, labels, prices);
        };
        script.onerror = (err) => {
          console.error('Error al cargar Chart.js:', err);
        };
        document.head.appendChild(script);
      } else {
        // Chart.js ya está disponible
        initializeChart(ctx, labels, prices);
      }
    }
    
    // Limpiar el gráfico cuando el componente se desmonte
    return () => {
      if (chartInstance.current) {
        chartInstance.current.destroy();
      }
    };
  }, [historicalData]);
  
  // Función para inicializar el gráfico
  const initializeChart = (ctx, labels, prices) => {
    console.log('Creando instancia de gráfico con:', { labels, prices });
    
    // Crear un nuevo gráfico
    chartInstance.current = new Chart(ctx, {
      type: 'line',
      data: {
        labels: labels,
        datasets: [{
          label: 'Precio de cierre',
          data: prices,
          fill: false,
          borderColor: 'rgb(75, 192, 192)',
          tension: 0.1
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: true,
            position: 'top'
          },
          tooltip: {
            mode: 'index',
            intersect: false
          }
        },
        scales: {
          x: {
            ticks: {
              maxTicksLimit: 10
            }
          }
        },
        elements: {
          line: {
            tension: 0.3
          },
          point: {
            radius: 0,
            hoverRadius: 5
          }
        }
      }
    });
  };

  // Función para manejar el análisis del activo
  const handleAnalysis = async (values) => {
    setLoading(true);
    setError(null);
    
    try {
      console.log('Analizando activo:', values.symbol);
      message.loading({ content: 'Analizando activo...', key: 'analysis', duration: 0 });
      
      // Llamar a la API
      const response = await fetch('/api/v1/asset_analysis/analyze', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'X-CSRF-Token': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content')
        },
        body: JSON.stringify(values)
      });
      
      const data = await response.json();
      
      if (data.success) {
        message.success({ content: 'Análisis completado', key: 'analysis', duration: 2 });
        setAnalysisResult(data.analysis);
        setHistoricalData(data.historical);
      } else {
        message.error({ content: data.error || 'Error al analizar activo', key: 'analysis', duration: 3 });
        setError(data.error || 'Ocurrió un error al analizar el activo');
        
        // En caso de error, cargar datos de ejemplo para mostrar algo
        if (!historicalData) {
          setHistoricalData({
            data: [
              { date: '2024-01-01', close: 150.00 },
              { date: '2024-01-02', close: 151.20 },
              { date: '2024-01-03', close: 149.50 },
              { date: '2024-01-04', close: 152.30 },
              { date: '2024-01-05', close: 153.10 },
              { date: '2024-01-06', close: 155.40 },
              { date: '2024-01-07', close: 154.20 }
            ]
          });
        }
      }
    } catch (err) {
      console.error('Error analyzing asset:', err);
      message.error({ content: 'Error de conexión', key: 'analysis', duration: 3 });
      setError('Ocurrió un error al analizar el activo. Por favor intenta nuevamente.');
      
      // En caso de error, cargar datos de ejemplo
      if (!historicalData) {
        setHistoricalData({
          data: [
            { date: '2024-01-01', close: 150.00 },
            { date: '2024-01-02', close: 151.20 },
            { date: '2024-01-03', close: 149.50 },
            { date: '2024-01-04', close: 152.30 },
            { date: '2024-01-05', close: 153.10 },
            { date: '2024-01-06', close: 155.40 },
            { date: '2024-01-07', close: 154.20 }
          ]
        });
      }
    } finally {
      setLoading(false);
    }
  };

  // Función para renderizar una puntuación con color según su valor
  const renderScore = (score, title) => {
    let color = 'blue';
    if (score >= 70) color = 'green';
    else if (score >= 40) color = 'orange';
    else color = 'red';
    
    return (
      <Card size="small" title={title} style={{ marginBottom: '16px' }}>
        <Progress
          percent={score}
          status={score >= 60 ? 'active' : 'exception'}
          strokeColor={color}
          format={() => <span style={{ fontSize: '16px' }}>{score}</span>}
        />
      </Card>
    );
  };

  // Renderizar el ícono de recomendación según el valor
  const renderOperationIcon = (operation) => {
    switch (operation) {
      case 'buy':
        return <CheckCircleOutlined style={{ color: 'green' }} />;
      case 'hold':
        return <ExclamationCircleOutlined style={{ color: 'orange' }} />;
      case 'sell':
        return <CloseCircleOutlined style={{ color: 'red' }} />;
      default:
        return null;
    }
  };
  
  // Función para el gráfico de línea con datos históricos
  const renderPriceChart = () => {
    if (!historicalData || !historicalData.data || historicalData.data.length === 0) {
      return (
        <div style={{ textAlign: 'center', padding: '50px 0' }}>
          <LineChartOutlined style={{ fontSize: '48px', color: '#bfbfbf' }} />
          <p>No hay datos históricos disponibles</p>
        </div>
      );
    }

    // Chart.js se inicializará en el useEffect con la referencia al canvas
    return (
      <div style={{ height: '100%', width: '100%', position: 'relative' }}>
        <canvas ref={chartRef} style={{ width: '100%', height: '100%' }} />
        {loading && (
          <div style={{ 
            position: 'absolute', 
            top: 0, 
            left: 0, 
            right: 0, 
            bottom: 0, 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            backgroundColor: 'rgba(255, 255, 255, 0.7)'
          }}>
            <Spin size="large" />
          </div>
        )}
      </div>
    );
  };
  
  // Función para renderizar el desglose de puntuaciones como radar
  const renderScoreBreakdown = () => {
    if (!analysisResult) return null;
    
    return (
      <Row gutter={16}>
        <Col span={12}>
          {renderScore(analysisResult.technical_score, 'Técnico')}
          {renderScore(analysisResult.trend_score, 'Tendencia')}
          {renderScore(analysisResult.momentum_score, 'Momento')}
        </Col>
        <Col span={12}>
          {analysisResult.fundamental_score && 
            renderScore(analysisResult.fundamental_score, 'Fundamental')}
          {renderScore(analysisResult.volatility_score, 'Volatilidad')}
          {renderScore(analysisResult.volume_score, 'Volumen')}
        </Col>
      </Row>
    );
  };
  
  // Función para renderizar la tabla de datos multi-provider
  const renderMultiProviderTable = () => {
    if (!analysisResult || !analysisResult.provider_data) return null;
    
    const columns = [
      {
        title: 'Proveedor',
        dataIndex: 'name',
        key: 'name',
      },
      {
        title: 'Puntuación',
        dataIndex: 'score',
        key: 'score',
        render: score => (
          <span>
            {score}
          </span>
        ),
      },
      {
        title: 'Técnico',
        dataIndex: 'technical_score',
        key: 'technical_score',
      },
      {
        title: 'Fundamental',
        dataIndex: 'fundamental_score',
        key: 'fundamental_score',
        render: value => value || '-',
      },
      {
        title: 'Operación',
        dataIndex: 'suggested_operation',
        key: 'suggested_operation',
        render: op => {
          const text = op === 'buy' ? 'Comprar' : op === 'sell' ? 'Vender' : 'Mantener';
          const color = op === 'buy' ? 'green' : op === 'sell' ? 'red' : 'orange';
          return <Tag color={color}>{text}</Tag>;
        },
      },
    ];
    
    // Agregar fila de reconciliado
    const dataSource = [...analysisResult.provider_data, {
      key: 'reconciled',
      name: 'Reconciliado',
      score: analysisResult.score,
      technical_score: analysisResult.technical_score,
      fundamental_score: analysisResult.fundamental_score,
      suggested_operation: analysisResult.suggested_operation
    }];
    
    return (
      <Table 
        columns={columns} 
        dataSource={dataSource}
        rowKey="name"
        pagination={false}
        size="small"
      />
    );
  };
  
  // Función para renderizar fortalezas y debilidades
  const renderStrengthsWeaknesses = () => {
    if (!analysisResult) return null;
    
    return (
      <Card title="Fortalezas y Debilidades">
        <div>
          <Title level={5} style={{ color: 'green' }}>Fortalezas</Title>
          <ul>
            {analysisResult.strengths && analysisResult.strengths.map((strength, index) => (
              <li key={`strength-${index}`}>{strength}</li>
            ))}
          </ul>
        </div>
        <Divider />
        <div>
          <Title level={5} style={{ color: 'red' }}>Debilidades</Title>
          <ul>
            {analysisResult.weaknesses && analysisResult.weaknesses.map((weakness, index) => (
              <li key={`weakness-${index}`}>{weakness}</li>
            ))}
          </ul>
        </div>
      </Card>
    );
  };

  return (
    <div>
      <Title level={2}>Análisis de Activos</Title>
      
      {/* Formulario de búsqueda */}
      <Card style={{ marginBottom: '24px' }}>
        <Form
          form={form}
          layout="horizontal"
          onFinish={handleAnalysis}
          initialValues={{
            timeframe: 'daily',
            include_fundamental: true
          }}
        >
          <Row gutter={16}>
            <Col xs={24} sm={24} md={8} lg={8} xl={8}>
              <Form.Item
                label="Símbolo"
                name="symbol"
                rules={[{ required: true, message: 'Por favor ingresa un símbolo' }]}
              >
                <Input 
                  placeholder="Ej: AAPL, MSFT, GOOGL" 
                  prefix={<StockOutlined />} 
                  size="large"
                  autoFocus
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={8} lg={8} xl={8}>
              <Form.Item
                label="Timeframe"
                name="timeframe"
                rules={[{ required: true, message: 'Por favor selecciona un timeframe' }]}
              >
                <Select size="large">
                  <Option value="daily">Diario</Option>
                  <Option value="weekly">Semanal</Option>
                  <Option value="monthly">Mensual</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={8} lg={8} xl={8}>
              <Form.Item
                label="Análisis Fundamental"
                name="include_fundamental"
              >
                <Select size="large">
                  <Option value={true}>Incluir análisis fundamental</Option>
                  <Option value={false}>Solo análisis técnico</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>
          <Row justify="end">
            <Col>
              <Button 
                type="primary" 
                htmlType="submit" 
                size="large"
                icon={<SearchOutlined />}
                loading={loading}
              >
                Analizar
              </Button>
            </Col>
          </Row>
        </Form>
      </Card>
      
      {/* Panel de resultados */}
      {error && (
        <Alert
          message="Error"
          description={error}
          type="error"
          showIcon
          style={{ marginBottom: '24px' }}
        />
      )}
      
      {loading && (
        <div style={{ textAlign: 'center', padding: '50px' }}>
          <Spin size="large" />
          <p>Analizando activo...</p>
        </div>
      )}
      
      {!loading && !error && !analysisResult && (
        <Empty 
          description="Ingresa un símbolo para comenzar el análisis" 
          image={Empty.PRESENTED_IMAGE_SIMPLE}
        />
      )}
      
      {!loading && analysisResult && (
        <>
          {/* Primera fila: Puntuación Global, Operación Sugerida, Gráfico */}
          <Row gutter={24} style={{ marginBottom: '24px' }}>
            {/* Puntuación Global y Operación Sugerida */}
            <Col xs={24} md={8}>
              <Card title="Puntuación Global">
                <div style={{ textAlign: 'center' }}>
                  <Statistic
                    value={analysisResult.score}
                    valueStyle={{
                      color: analysisResult.score >= 70 ? '#3f8600' : 
                            analysisResult.score >= 40 ? '#faad14' : '#cf1322',
                      fontSize: '36px'
                    }}
                    prefix={analysisResult.score >= 70 ? <ArrowUpOutlined /> : 
                          analysisResult.score >= 40 ? null : <ArrowDownOutlined />}
                    suffix="/100"
                  />
                </div>
                <Divider />
                <div style={{ textAlign: 'center' }}>
                  <Tag 
                    color={analysisResult.suggested_operation === 'buy' ? 'green' : 
                         analysisResult.suggested_operation === 'sell' ? 'red' : 'orange'}
                    style={{ padding: '10px 20px', fontSize: '16px' }}
                  >
                    {renderOperationIcon(analysisResult.suggested_operation)} 
                    {analysisResult.suggested_operation === 'buy' ? 'COMPRAR' : 
                     analysisResult.suggested_operation === 'sell' ? 'VENDER' : 'MANTENER'}
                  </Tag>
                </div>
              </Card>
            </Col>
            
            {/* Desglose de Puntuaciones */}
            <Col xs={24} md={16}>
              <Card title="Gráfico de Precio" style={{ height: '100%' }}>
                <div style={{ height: '300px' }}>
                  {renderPriceChart()}
                </div>
              </Card>
            </Col>
          </Row>
          
          {/* Segunda fila: Tabs con desglose, fortalezas y debilidades, comparativa */}
          <Row gutter={24}>
            <Col span={24}>
              <Card>
                <Tabs defaultActiveKey="1">
                  <TabPane tab="Desglose de Puntuaciones" key="1">
                    {renderScoreBreakdown()}
                  </TabPane>
                  <TabPane tab="Fortalezas y Debilidades" key="2">
                    <div style={{ padding: '16px 0' }}>
                      <Row gutter={24}>
                        <Col span={12}>
                          <Title level={5} style={{ color: 'green' }}>Fortalezas</Title>
                          <ul>
                            {analysisResult.strengths && analysisResult.strengths.map((strength, index) => (
                              <li key={`strength-${index}`}>{strength}</li>
                            ))}
                          </ul>
                        </Col>
                        <Col span={12}>
                          <Title level={5} style={{ color: 'red' }}>Debilidades</Title>
                          <ul>
                            {analysisResult.weaknesses && analysisResult.weaknesses.map((weakness, index) => (
                              <li key={`weakness-${index}`}>{weakness}</li>
                            ))}
                          </ul>
                        </Col>
                      </Row>
                    </div>
                  </TabPane>
                  <TabPane tab="Datos Multi-Provider" key="3">
                    {renderMultiProviderTable()}
                  </TabPane>
                </Tabs>
              </Card>
            </Col>
          </Row>
          
          {/* Tercera fila: Explicación detallada */}
          <Row gutter={24} style={{ marginTop: '24px' }}>
            <Col span={24}>
              <Card title="Explicación del Análisis">
                <Paragraph>
                  {analysisResult.explanation}
                </Paragraph>
              </Card>
            </Col>
          </Row>
        </>
      )}

      {/* Script para asegurar que Chart.js está disponible */}
      <script type="text/javascript">
        {`
          if (!window.Chart && document.querySelector('script[src*="chart.js"]') === null) {
            const script = document.createElement('script');
            script.src = 'https://cdn.jsdelivr.net/npm/chart.js@3.9.1/dist/chart.min.js';
            script.async = true;
            document.head.appendChild(script);
          }
        `}
      </script>
    </div>
  );
};

export default AssetAnalysis;
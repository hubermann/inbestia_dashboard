import React, { useState } from 'react';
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
  Statistic
} from 'antd';
import {
  SearchOutlined,
  StockOutlined,
  LineChartOutlined,
  CheckCircleOutlined,
  ExclamationCircleOutlined,
  CloseCircleOutlined
} from '@ant-design/icons';

const { Title, Text, Paragraph } = Typography;
const { Option } = Select;
const { TabPane } = Tabs;

const AssetAnalysis = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [error, setError] = useState(null);

  // Función para manejar el análisis del activo
  const handleAnalysis = async (values) => {
    setLoading(true);
    setError(null);
    
    try {
      // En producción, este sería un llamado a la API real
      // const response = await fetch('/api/v1/analyze', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(values)
      // });
      
      // Simular respuesta de API
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Datos simulados para el análisis
      const mockResult = {
        symbol: values.symbol,
        timeframe: values.timeframe,
        score: 7.8,
        technical_score: 7.5,
        fundamental_score: values.include_fundamental ? 8.2 : null,
        trend_score: 7.2,
        momentum_score: 8.1,
        volatility_score: 6.8,
        volume_score: 7.9,
        suggested_operation: 'Comprar',
        explanation: `El análisis técnico muestra una tendencia alcista sólida para ${values.symbol} en el timeframe ${values.timeframe}. Los indicadores de momento son positivos, con el RSI en nivel de 68, sugiriendo un impulso alcista pero sin llegar a sobrecompra. ${values.include_fundamental ? 'El análisis fundamental muestra fundamentos sólidos con crecimiento en ingresos y utilidades.' : ''} Se recomienda considerar una posición de compra con stop loss en soporte clave.`
      };
      
      setAnalysisResult(mockResult);
    } catch (err) {
      console.error('Error analyzing asset:', err);
      setError('Ocurrió un error al analizar el activo. Por favor intenta nuevamente.');
    } finally {
      setLoading(false);
    }
  };

  // Función para renderizar una puntuación con color según su valor
  const renderScore = (score, title) => {
    let color = 'blue';
    if (score >= 8) color = 'green';
    else if (score >= 6) color = 'blue';
    else if (score >= 4) color = 'orange';
    else color = 'red';
    
    return (
      <Card size="small" title={title} style={{ marginBottom: '16px' }}>
        <Progress
          percent={score * 10}
          status={score >= 6 ? 'active' : 'exception'}
          strokeColor={color}
          format={() => <span style={{ fontSize: '16px' }}>{score.toFixed(1)}</span>}
        />
      </Card>
    );
  };

  // Renderizar el ícono de recomendación según el valor
  const renderOperationIcon = (operation) => {
    switch (operation) {
      case 'Comprar':
        return <CheckCircleOutlined style={{ color: 'green' }} />;
      case 'Mantener':
        return <ExclamationCircleOutlined style={{ color: 'orange' }} />;
      case 'Vender':
        return <CloseCircleOutlined style={{ color: 'red' }} />;
      default:
        return null;
    }
  };

  return (
    <div>
      <Title level={2}>Análisis de Activos</Title>
      
      {/* Formulario de búsqueda */}
      <Card style={{ marginBottom: '24px' }}>
        <Form
          form={form}
          layout="vertical"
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
                valuePropName="checked"
              >
                <Select size="large">
                  <Option value={true}>Incluir análisis fundamental</Option>
                  <Option value={false}>Solo análisis técnico</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>
          <Row>
            <Col span={24} style={{ textAlign: 'right' }}>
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
        <Row gutter={16}>
          <Col span={24} md={16}>
            <Card title={`Análisis de ${analysisResult.symbol} (${analysisResult.timeframe})`}>
              <Tabs defaultActiveKey="summary">
                <TabPane tab="Resumen" key="summary">
                  <Row gutter={16}>
                    <Col span={12}>
                      <Statistic
                        title="Puntuación Global"
                        value={analysisResult.score}
                        precision={1}
                        valueStyle={{ 
                          color: analysisResult.score >= 7 ? '#3f8600' : 
                                analysisResult.score >= 5 ? '#faad14' : '#cf1322' 
                        }}
                        suffix="/10"
                      />
                      <Divider />
                      <Tag color="blue" style={{ fontSize: '16px', padding: '5px 10px', margin: '10px 0' }}>
                        {renderOperationIcon(analysisResult.suggested_operation)} {analysisResult.suggested_operation}
                      </Tag>
                    </Col>
                    <Col span={12}>
                      {renderScore(analysisResult.technical_score, 'Puntuación Técnica')}
                      {analysisResult.fundamental_score && 
                        renderScore(analysisResult.fundamental_score, 'Puntuación Fundamental')}
                    </Col>
                  </Row>
                  <Divider />
                  <Paragraph>
                    <Text strong>Explicación:</Text> {analysisResult.explanation}
                  </Paragraph>
                </TabPane>
                <TabPane tab="Detalle Técnico" key="technical">
                  <Row gutter={16}>
                    <Col span={12}>
                      {renderScore(analysisResult.trend_score, 'Tendencia')}
                      {renderScore(analysisResult.momentum_score, 'Momento')}
                    </Col>
                    <Col span={12}>
                      {renderScore(analysisResult.volatility_score, 'Volatilidad')}
                      {renderScore(analysisResult.volume_score, 'Volumen')}
                    </Col>
                  </Row>
                </TabPane>
              </Tabs>
            </Card>
          </Col>
          <Col span={24} md={8}>
            <Card title="Gráfico" style={{ height: '100%' }}>
              <div style={{ textAlign: 'center', padding: '50px 0' }}>
                <LineChartOutlined style={{ fontSize: '48px', color: '#bfbfbf' }} />
                <p>Gráfico del activo (por implementar)</p>
              </div>
            </Card>
          </Col>
        </Row>
      )}
    </div>
  );
};

export default AssetAnalysis;
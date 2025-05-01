import React, { useState } from 'react';
import { 
  Card, 
  Row, 
  Col, 
  Form, 
  Select, 
  Button, 
  Typography, 
  Table, 
  Progress,
  Tag,
  Spin,
  Empty,
  Alert,
  List,
  Space,
  Badge
} from 'antd';
import {
  CompareOutlined,
  StockOutlined,
  LineChartOutlined,
  CheckCircleOutlined,
  ExclamationCircleOutlined,
  CloseCircleOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined
} from '@ant-design/icons';

const { Title, Text } = Typography;
const { Option } = Select;

const AssetComparison = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [comparisonResult, setComparisonResult] = useState(null);
  const [error, setError] = useState(null);

  // Opciones de símbolos comunes
  const commonSymbols = [
    'AAPL', 'MSFT', 'GOOGL', 'AMZN', 'META', 
    'NVDA', 'TSLA', 'JPM', 'V', 'WMT', 
    'JNJ', 'PG', 'UNH', 'HD', 'BAC'
  ];

  // Función para manejar la comparación de activos
  const handleComparison = async (values) => {
    setLoading(true);
    setError(null);
    
    try {
      // En producción, este sería un llamado a la API real
      // const response = await fetch('/api/v1/compare', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(values)
      // });
      
      // Simular respuesta de API
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Datos simulados para la comparación
      const mockResults = {
        timeframe: values.timeframe,
        results: values.symbols.map((symbol, index) => {
          // Generar puntuaciones aleatorias pero realistas para símbolos
          const baseScore = 5 + Math.random() * 5;
          const technicalScore = Math.max(4, Math.min(10, baseScore + (Math.random() - 0.5) * 2));
          const fundamentalScore = values.include_fundamental 
            ? Math.max(4, Math.min(10, baseScore + (Math.random() - 0.5) * 2)) 
            : null;
          
          // Generar fortalezas y debilidades basadas en puntuaciones
          const strengths = [];
          const weaknesses = [];
          
          if (technicalScore > 7) strengths.push('Tendencia favorable');
          else weaknesses.push('Tendencia desfavorable');
          
          if (Math.random() > 0.5) strengths.push('Momento positivo');
          else weaknesses.push('Momento negativo');
          
          if (Math.random() > 0.6) strengths.push('Volatilidad controlada');
          else weaknesses.push('Alta volatilidad');
          
          if (Math.random() > 0.4) strengths.push('Volumen significativo');
          else weaknesses.push('Bajo volumen');
          
          // Determinar operación sugerida
          let suggestedOperation;
          if (baseScore >= 7.5) suggestedOperation = 'Comprar';
          else if (baseScore >= 5.5) suggestedOperation = 'Mantener';
          else suggestedOperation = 'Vender';
          
          return {
            symbol,
            score: baseScore,
            technical_score: technicalScore,
            fundamental_score: fundamentalScore,
            strengths,
            weaknesses,
            suggested_operation: suggestedOperation,
            rank: index + 1  // Se sobrescribirá más adelante
          };
        })
      };
      
      // Ordenar por puntuación y asignar rankings
      mockResults.results.sort((a, b) => b.score - a.score);
      mockResults.results.forEach((result, index) => {
        result.rank = index + 1;
      });
      
      setComparisonResult(mockResults);
    } catch (err) {
      console.error('Error comparing assets:', err);
      setError('Ocurrió un error al comparar los activos. Por favor intenta nuevamente.');
    } finally {
      setLoading(false);
    }
  };

  // Columnas para la tabla de comparación
  const comparisonColumns = [
    {
      title: 'Ranking',
      dataIndex: 'rank',
      key: 'rank',
      render: (rank) => (
        <Badge 
          count={rank} 
          style={{ 
            backgroundColor: rank <= 3 ? '#52c41a' : '#1890ff',
            fontSize: '14px',
            minWidth: '28px',
            height: '28px',
            lineHeight: '28px',
            padding: '0 8px'
          }} 
        />
      ),
    },
    {
      title: 'Símbolo',
      dataIndex: 'symbol',
      key: 'symbol',
      render: (symbol) => (
        <Text strong style={{ fontSize: '16px' }}>
          <StockOutlined /> {symbol}
        </Text>
      ),
    },
    {
      title: 'Puntuación',
      dataIndex: 'score',
      key: 'score',
      sorter: (a, b) => a.score - b.score,
      render: (score) => (
        <Progress
          percent={score * 10}
          size="small"
          status="active"
          format={() => score.toFixed(1)}
          strokeColor={{
            from: '#108ee9',
            to: '#87d068',
          }}
        />
      ),
    },
    {
      title: 'Técnico',
      dataIndex: 'technical_score',
      key: 'technical_score',
      sorter: (a, b) => a.technical_score - b.technical_score,
      render: (score) => score.toFixed(1),
    },
    {
      title: 'Fundamental',
      dataIndex: 'fundamental_score',
      key: 'fundamental_score',
      sorter: (a, b) => {
        if (a.fundamental_score === null && b.fundamental_score === null) return 0;
        if (a.fundamental_score === null) return -1;
        if (b.fundamental_score === null) return 1;
        return a.fundamental_score - b.fundamental_score;
      },
      render: (score) => score ? score.toFixed(1) : 'N/A',
    },
    {
      title: 'Recomendación',
      dataIndex: 'suggested_operation',
      key: 'suggested_operation',
      filters: [
        { text: 'Comprar', value: 'Comprar' },
        { text: 'Mantener', value: 'Mantener' },
        { text: 'Vender', value: 'Vender' },
      ],
      onFilter: (value, record) => record.suggested_operation === value,
      render: (op) => {
        let color = 'default';
        let icon = null;
        
        if (op === 'Comprar') {
          color = 'success';
          icon = <CheckCircleOutlined />;
        } else if (op === 'Mantener') {
          color = 'warning';
          icon = <ExclamationCircleOutlined />;
        } else if (op === 'Vender') {
          color = 'error';
          icon = <CloseCircleOutlined />;
        }
        
        return (
          <Tag color={color} style={{ fontSize: '14px' }}>
            {icon} {op}
          </Tag>
        );
      },
    },
  ];

  // Render del listado de fortalezas/debilidades
  const renderStrengthsWeaknesses = (record) => {
    return (
      <Row gutter={16}>
        <Col span={12}>
          <List
            size="small"
            header={<Text strong style={{ color: 'green' }}>Fortalezas</Text>}
            bordered
            dataSource={record.strengths}
            renderItem={(item) => (
              <List.Item>
                <Space>
                  <ArrowUpOutlined style={{ color: 'green' }} />
                  <Text>{item}</Text>
                </Space>
              </List.Item>
            )}
          />
        </Col>
        <Col span={12}>
          <List
            size="small"
            header={<Text strong style={{ color: 'red' }}>Debilidades</Text>}
            bordered
            dataSource={record.weaknesses}
            renderItem={(item) => (
              <List.Item>
                <Space>
                  <ArrowDownOutlined style={{ color: 'red' }} />
                  <Text>{item}</Text>
                </Space>
              </List.Item>
            )}
          />
        </Col>
      </Row>
    );
  };

  return (
    <div>
      <Title level={2}>Comparador de Activos</Title>
      
      {/* Formulario de búsqueda */}
      <Card style={{ marginBottom: '24px' }}>
        <Form
          form={form}
          layout="vertical"
          onFinish={handleComparison}
          initialValues={{
            symbols: ['AAPL', 'MSFT', 'GOOGL', 'AMZN'],
            timeframe: 'daily',
            include_fundamental: true
          }}
        >
          <Row gutter={16}>
            <Col xs={24} sm={24} md={12} lg={12} xl={12}>
              <Form.Item
                label="Símbolos (selecciona múltiples)"
                name="symbols"
                rules={[{ required: true, message: 'Por favor selecciona al menos un símbolo' }]}
              >
                <Select 
                  mode="multiple"
                  placeholder="Selecciona símbolos para comparar"
                  size="large"
                  optionFilterProp="children"
                  style={{ width: '100%' }}
                >
                  {commonSymbols.map(symbol => (
                    <Option key={symbol} value={symbol}>{symbol}</Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={6} lg={6} xl={6}>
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
            <Col xs={24} sm={12} md={6} lg={6} xl={6}>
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
                icon={<CompareOutlined />}
                loading={loading}
              >
                Comparar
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
          <p>Comparando activos...</p>
        </div>
      )}
      
      {!loading && !error && !comparisonResult && (
        <Empty 
          description="Selecciona símbolos para comenzar la comparación" 
          image={Empty.PRESENTED_IMAGE_SIMPLE}
        />
      )}
      
      {!loading && comparisonResult && (
        <div>
          <Card 
            title={`Comparación de Activos (${comparisonResult.timeframe})`}
            style={{ marginBottom: '24px' }}
            extra={
              <Button 
                type="link" 
                icon={<LineChartOutlined />}
                disabled
              >
                Ver Gráfico Comparativo
              </Button>
            }
          >
            <Table
              dataSource={comparisonResult.results}
              columns={comparisonColumns}
              rowKey="symbol"
              expandable={{
                expandedRowRender: renderStrengthsWeaknesses,
                expandRowByClick: true,
              }}
            />
          </Card>
        </div>
      )}
    </div>
  );
};

export default AssetComparison;
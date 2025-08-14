// Timeframe Weights Panel
import React, { useState, useEffect } from 'react';
import { 
  Card, 
  Typography, 
  Slider, 
  InputNumber, 
  Row, 
  Col, 
  Button, 
  Space, 
  Alert, 
  Divider,
  Badge,
  Tooltip,
  Progress,
  notification,
  Table,
  Tag
} from 'antd';
import { 
  SaveOutlined, 
  ReloadOutlined, 
  InfoCircleOutlined,
  SettingOutlined,
  ClockCircleOutlined
} from '@ant-design/icons';

const { Title, Text } = Typography;

const TimeframeWeightsPanel = ({ config, onUpdate, loading, actionLoading }) => {
  const [localWeights, setLocalWeights] = useState({
    '1m': 0.05,
    '5m': 0.08,
    '15m': 0.12,
    '1h': 0.20,
    '4h': 0.25,
    '1d': 0.15,
    '1w': 0.10,
    '1M': 0.05
  });
  
  const [hasChanges, setHasChanges] = useState(false);

  // Timeframe descriptions
  const timeframes = {
    '1m': {
      name: '1 Minuto',
      description: 'Análisis de muy corto plazo - alta frecuencia, mayor ruido',
      color: '#ff4d4f',
      type: 'scalping',
      volatility: 'Muy Alta'
    },
    '5m': {
      name: '5 Minutos',
      description: 'Operaciones de scalping y day trading rápidas',
      color: '#ff7a45',
      type: 'scalping',
      volatility: 'Alta'
    },
    '15m': {
      name: '15 Minutos',
      description: 'Timeframe popular para day trading',
      color: '#ffa940',
      type: 'day_trading',
      volatility: 'Alta'
    },
    '1h': {
      name: '1 Hora',
      description: 'Balance entre ruido y tendencia, ideal para day trading',
      color: '#fadb14',
      type: 'day_trading',
      volatility: 'Media'
    },
    '4h': {
      name: '4 Horas',
      description: 'Análisis de medio plazo, tendencias más claras',
      color: '#52c41a',
      type: 'swing_trading',
      volatility: 'Media'
    },
    '1d': {
      name: '1 Día',
      description: 'Análisis diario, tendencias confirmadas',
      color: '#13c2c2',
      type: 'swing_trading',
      volatility: 'Baja'
    },
    '1w': {
      name: '1 Semana',
      description: 'Análisis semanal, tendencias de largo plazo',
      color: '#1890ff',
      type: 'position_trading',
      volatility: 'Baja'
    },
    '1M': {
      name: '1 Mes',
      description: 'Análisis mensual, macrotendencias',
      color: '#722ed1',
      type: 'position_trading',
      volatility: 'Muy Baja'
    }
  };

  const tradingStyles = {
    'scalping': { name: 'Scalping', color: '#ff4d4f' },
    'day_trading': { name: 'Day Trading', color: '#faad14' },
    'swing_trading': { name: 'Swing Trading', color: '#52c41a' },
    'position_trading': { name: 'Position Trading', color: '#1890ff' }
  };

  useEffect(() => {
    if (config) {
      setLocalWeights({
        '1m': config['1m'] || 0.05,
        '5m': config['5m'] || 0.08,
        '15m': config['15m'] || 0.12,
        '1h': config['1h'] || 0.20,
        '4h': config['4h'] || 0.25,
        '1d': config['1d'] || 0.15,
        '1w': config['1w'] || 0.10,
        '1M': config['1M'] || 0.05
      });
      setHasChanges(false);
    }
  }, [config]);

  const handleWeightChange = (timeframe, value) => {
    const newWeights = {
      ...localWeights,
      [timeframe]: value / 100.0
    };
    
    setLocalWeights(newWeights);
    setHasChanges(true);
  };

  const normalizeWeights = () => {
    const total = Object.values(localWeights).reduce((sum, weight) => sum + weight, 0);
    if (total === 0) return;

    const normalized = {};
    Object.keys(localWeights).forEach(key => {
      normalized[key] = localWeights[key] / total;
    });
    
    setLocalWeights(normalized);
    notification.info({
      message: 'Pesos Normalizados',
      description: 'Los pesos han sido ajustados para sumar 100%'
    });
  };

  const setTradingStyleWeights = (style) => {
    let newWeights = { ...localWeights };
    
    switch (style) {
      case 'scalping':
        newWeights = {
          '1m': 0.30,
          '5m': 0.35,
          '15m': 0.20,
          '1h': 0.10,
          '4h': 0.03,
          '1d': 0.01,
          '1w': 0.005,
          '1M': 0.005
        };
        break;
      case 'day_trading':
        newWeights = {
          '1m': 0.05,
          '5m': 0.15,
          '15m': 0.25,
          '1h': 0.30,
          '4h': 0.15,
          '1d': 0.08,
          '1w': 0.01,
          '1M': 0.01
        };
        break;
      case 'swing_trading':
        newWeights = {
          '1m': 0.01,
          '5m': 0.02,
          '15m': 0.07,
          '1h': 0.20,
          '4h': 0.35,
          '1d': 0.25,
          '1w': 0.08,
          '1M': 0.02
        };
        break;
      case 'position_trading':
        newWeights = {
          '1m': 0.005,
          '5m': 0.005,
          '15m': 0.02,
          '1h': 0.05,
          '4h': 0.15,
          '1d': 0.30,
          '1w': 0.35,
          '1M': 0.125
        };
        break;
    }
    
    setLocalWeights(newWeights);
    setHasChanges(true);
    notification.success({
      message: 'Configuración Aplicada',
      description: `Pesos configurados para ${tradingStyles[style].name}`
    });
  };

  const handleSave = async () => {
    try {
      await onUpdate(localWeights);
      setHasChanges(false);
      notification.success({
        message: 'Configuración Guardada',
        description: 'Los pesos de timeframes han sido actualizados'
      });
    } catch (error) {
      notification.error({
        message: 'Error al Guardar',
        description: 'No se pudieron guardar los cambios'
      });
    }
  };

  const resetToDefaults = () => {
    const defaults = {
      '1m': 0.05,
      '5m': 0.08,
      '15m': 0.12,
      '1h': 0.20,
      '4h': 0.25,
      '1d': 0.15,
      '1w': 0.10,
      '1M': 0.05
    };
    setLocalWeights(defaults);
    setHasChanges(true);
  };

  const totalWeight = Object.values(localWeights).reduce((sum, weight) => sum + weight, 0);
  const isNormalized = Math.abs(totalWeight - 1.0) < 0.001;

  // Table data for timeframe analysis
  const tableData = Object.entries(timeframes).map(([tf, info]) => ({
    key: tf,
    timeframe: tf,
    name: info.name,
    weight: (localWeights[tf] * 100).toFixed(1),
    type: info.type,
    volatility: info.volatility,
    description: info.description
  }));

  const columns = [
    {
      title: 'Timeframe',
      dataIndex: 'timeframe',
      key: 'timeframe',
      render: (text) => <Text strong>{text}</Text>
    },
    {
      title: 'Nombre',
      dataIndex: 'name',
      key: 'name'
    },
    {
      title: 'Peso',
      dataIndex: 'weight',
      key: 'weight',
      render: (weight) => `${weight}%`,
      sorter: (a, b) => parseFloat(a.weight) - parseFloat(b.weight)
    },
    {
      title: 'Estilo',
      dataIndex: 'type',
      key: 'type',
      render: (type) => (
        <Tag color={tradingStyles[type].color}>
          {tradingStyles[type].name}
        </Tag>
      )
    },
    {
      title: 'Volatilidad',
      dataIndex: 'volatility',
      key: 'volatility',
      render: (vol) => {
        const color = vol === 'Muy Alta' ? 'red' : 
                     vol === 'Alta' ? 'orange' : 
                     vol === 'Media' ? 'blue' : 'green';
        return <Tag color={color}>{vol}</Tag>;
      }
    }
  ];

  const renderWeightSlider = (timeframeKey, timeframeInfo) => {
    const weight = localWeights[timeframeKey] * 100;
    
    return (
      <Card 
        key={timeframeKey}
        size="small" 
        style={{ marginBottom: 16 }}
        title={
          <Space>
            <Badge color={timeframeInfo.color} />
            <span>{timeframeInfo.name} ({timeframeKey})</span>
            <Tag color={tradingStyles[timeframeInfo.type].color}>
              {tradingStyles[timeframeInfo.type].name}
            </Tag>
            <Tooltip title={timeframeInfo.description}>
              <InfoCircleOutlined style={{ color: '#999' }} />
            </Tooltip>
          </Space>
        }
      >
        <Row align="middle" gutter={16}>
          <Col span={16}>
            <Slider
              min={0}
              max={100}
              value={weight}
              onChange={(value) => handleWeightChange(timeframeKey, value)}
              step={0.5}
              marks={{
                0: '0%',
                25: '25%',
                50: '50%',
                75: '75%',
                100: '100%'
              }}
            />
          </Col>
          <Col span={8}>
            <InputNumber
              min={0}
              max={100}
              value={weight}
              onChange={(value) => handleWeightChange(timeframeKey, value)}
              formatter={value => `${value}%`}
              parser={value => value.replace('%', '')}
              precision={1}
              style={{ width: '100%' }}
            />
          </Col>
        </Row>
      </Card>
    );
  };

  return (
    <div style={{ padding: 16 }}>
      <Row justify="space-between" align="middle" style={{ marginBottom: 24 }}>
        <Col>
          <Title level={3}>
            <ClockCircleOutlined /> Pesos por Timeframe
          </Title>
          <Text type="secondary">
            Configuración de pesos para diferentes marcos temporales de análisis
          </Text>
        </Col>
        <Col>
          <Space>
            <Button 
              icon={<ReloadOutlined />} 
              onClick={() => window.location.reload()}
              loading={loading}
            >
              Actualizar
            </Button>
          </Space>
        </Col>
      </Row>

      {/* Weight Status Alert */}
      <Alert
        message={
          <Space>
            <span>Total de Pesos: <strong>{(totalWeight * 100).toFixed(1)}%</strong></span>
            <Divider type="vertical" />
            <span>Estado: {isNormalized ? 
              <Badge status="success" text="Normalizado" /> : 
              <Badge status="warning" text="Requiere normalización" />
            }</span>
          </Space>
        }
        type={isNormalized ? "success" : "warning"}
        showIcon
        style={{ marginBottom: 16 }}
        action={
          !isNormalized && (
            <Button size="small" type="link" onClick={normalizeWeights}>
              Normalizar Automáticamente
            </Button>
          )
        }
      />

      {/* Quick Presets */}
      <Card title="Configuraciones Predefinidas" style={{ marginBottom: 16 }}>
        <Space wrap>
          {Object.entries(tradingStyles).map(([style, info]) => (
            <Button 
              key={style}
              onClick={() => setTradingStyleWeights(style)}
              style={{ borderColor: info.color, color: info.color }}
            >
              {info.name}
            </Button>
          ))}
        </Space>
      </Card>

      {/* Weight Progress Bar */}
      <Card title="Distribución Total" style={{ marginBottom: 16 }}>
        <Progress 
          percent={(totalWeight * 100).toFixed(1)} 
          status={isNormalized ? "success" : "active"}
          strokeColor={isNormalized ? "#52c41a" : "#faad14"}
        />
      </Card>

      {/* Weight Configuration Sliders */}
      {Object.entries(timeframes).map(([timeframeKey, timeframeInfo]) =>
        renderWeightSlider(timeframeKey, timeframeInfo)
      )}

      {/* Analysis Table */}
      <Card title="Resumen de Configuración" style={{ marginBottom: 16 }}>
        <Table 
          columns={columns}
          dataSource={tableData}
          pagination={false}
          size="small"
        />
      </Card>

      {/* Action Buttons */}
      <Card>
        <Row justify="space-between" align="middle">
          <Col>
            {hasChanges && (
              <Alert
                message="Cambios pendientes de guardar"
                type="warning"
                showIcon
                style={{ marginRight: 16 }}
              />
            )}
          </Col>
          <Col>
            <Space>
              <Button onClick={resetToDefaults}>
                Restaurar Defaults
              </Button>
              <Button 
                type="primary" 
                icon={<SaveOutlined />}
                onClick={handleSave}
                loading={actionLoading}
                disabled={!hasChanges}
              >
                Guardar Configuración
              </Button>
            </Space>
          </Col>
        </Row>
      </Card>
    </div>
  );
};

export default TimeframeWeightsPanel;
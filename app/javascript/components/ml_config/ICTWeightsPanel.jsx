// ICT Weights Configuration Panel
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
  notification
} from 'antd';
import { 
  SaveOutlined, 
  ReloadOutlined, 
  InfoCircleOutlined,
  ThunderboltOutlined 
} from '@ant-design/icons';

const { Title, Text } = Typography;

const ICTWeightsPanel = ({ config, onUpdate, loading, actionLoading }) => {
  const [localWeights, setLocalWeights] = useState({
    fibonacci: 0.25,
    fvg: 0.20,
    order_blocks: 0.20,
    pivot_points: 0.15,
    support_resistance: 0.10,
    market_structure: 0.10
  });
  
  const [hasChanges, setHasChanges] = useState(false);

  // ICT Indicator descriptions
  const ictIndicators = {
    fibonacci: {
      name: 'Fibonacci Retracements',
      description: 'Niveles de retroceso de Fibonacci para identificar zonas de soporte y resistencia',
      color: '#1890ff'
    },
    fvg: {
      name: 'Fair Value Gaps (FVG)',
      description: 'Gaps de valor justo - áreas de precio no testeadas que actúan como imanes',
      color: '#52c41a'
    },
    order_blocks: {
      name: 'Order Blocks',
      description: 'Bloques de órdenes institucionales que crean zonas de demanda/oferta',
      color: '#faad14'
    },
    pivot_points: {
      name: 'Pivot Points',
      description: 'Puntos de pivote tradicionales para identificar niveles clave',
      color: '#722ed1'
    },
    support_resistance: {
      name: 'Support & Resistance',
      description: 'Niveles horizontales de soporte y resistencia históricos',
      color: '#f5222d'
    },
    market_structure: {
      name: 'Market Structure',
      description: 'Análisis de estructura de mercado (HH, HL, LH, LL)',
      color: '#13c2c2'
    }
  };

  useEffect(() => {
    if (config) {
      setLocalWeights({
        fibonacci: config.fibonacci || 0.25,
        fvg: config.fvg || 0.20,
        order_blocks: config.order_blocks || 0.20,
        pivot_points: config.pivot_points || 0.15,
        support_resistance: config.support_resistance || 0.10,
        market_structure: config.market_structure || 0.10
      });
      setHasChanges(false);
    }
  }, [config]);

  const handleWeightChange = (indicator, value) => {
    const newWeights = {
      ...localWeights,
      [indicator]: value / 100.0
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

  const handleSave = async () => {
    try {
      await onUpdate(localWeights);
      setHasChanges(false);
      notification.success({
        message: 'Configuración Guardada',
        description: 'Los pesos ICT han sido actualizados correctamente'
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
      fibonacci: 0.25,
      fvg: 0.20,
      order_blocks: 0.20,
      pivot_points: 0.15,
      support_resistance: 0.10,
      market_structure: 0.10
    };
    setLocalWeights(defaults);
    setHasChanges(true);
  };

  const totalWeight = Object.values(localWeights).reduce((sum, weight) => sum + weight, 0);
  const isNormalized = Math.abs(totalWeight - 1.0) < 0.001;

  const renderWeightSlider = (indicatorKey, indicatorInfo) => {
    const weight = localWeights[indicatorKey] * 100;
    
    return (
      <Card 
        key={indicatorKey}
        size="small" 
        style={{ marginBottom: 16 }}
        title={
          <Space>
            <Badge color={indicatorInfo.color} />
            <span>{indicatorInfo.name}</span>
            <Tooltip title={indicatorInfo.description}>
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
              onChange={(value) => handleWeightChange(indicatorKey, value)}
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
          <Col span={8}>
            <InputNumber
              min={0}
              max={100}
              value={weight}
              onChange={(value) => handleWeightChange(indicatorKey, value)}
              formatter={value => `${value}%`}
              parser={value => value.replace('%', '')}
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
            <ThunderboltOutlined /> Pesos de Indicadores ICT/Smart Money
          </Title>
          <Text type="secondary">
            Configuración de pesos para análisis ICT (Inner Circle Trader) y Smart Money Concepts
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

      {/* Weight Progress Bar */}
      <Card title="Distribución de Pesos" style={{ marginBottom: 16 }}>
        <Progress 
          percent={(totalWeight * 100).toFixed(1)} 
          status={isNormalized ? "success" : "active"}
          strokeColor={isNormalized ? "#52c41a" : "#faad14"}
        />
      </Card>

      {/* Weight Configuration Cards */}
      {Object.entries(ictIndicators).map(([indicatorKey, indicatorInfo]) =>
        renderWeightSlider(indicatorKey, indicatorInfo)
      )}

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

export default ICTWeightsPanel;
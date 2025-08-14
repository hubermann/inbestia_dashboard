// Hybrid Configuration Panel  
import React, { useState, useEffect } from 'react';
import { 
  Card, Typography, Slider, Row, Col, Button, Space, Alert, Badge,
  notification, Progress, Select, Statistic, Switch
} from 'antd';
import { SaveOutlined, RobotOutlined, ThunderboltOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;
const { Option } = Select;

const HybridConfigPanel = ({ config, onUpdate, loading, actionLoading }) => {
  const [localConfig, setLocalConfig] = useState({
    weights: { rules_weight: 0.6, ml_weight: 0.4 },
    decision_method: 'weighted_average',
    confidence_threshold: 0.7
  });
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    if (config) {
      setLocalConfig({
        weights: { rules_weight: config.rules_weight || 0.6, ml_weight: config.ml_weight || 0.4 },
        decision_method: config.decision_method || 'weighted_average',
        confidence_threshold: config.confidence_threshold || 0.7
      });
      setHasChanges(false);
    }
  }, [config]);

  const handleWeightChange = (type, value) => {
    const newWeights = { ...localConfig.weights, [type]: value / 100.0 };
    if (type === 'rules_weight') newWeights.ml_weight = 1.0 - newWeights.rules_weight;
    else newWeights.rules_weight = 1.0 - newWeights.ml_weight;
    setLocalConfig({ ...localConfig, weights: newWeights });
    setHasChanges(true);
  };

  const handleSave = async () => {
    try {
      await onUpdate(localConfig);
      setHasChanges(false);
      notification.success({ message: 'Configuración Guardada' });
    } catch (error) {
      notification.error({ message: 'Error al Guardar' });
    }
  };

  return (
    <div style={{ padding: 16 }}>
      <Title level={3}><RobotOutlined /> Configuración Híbrida Rules+ML</Title>
      
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={8}>
          <Card><Statistic title="Peso Reglas" value={`${(localConfig.weights.rules_weight * 100).toFixed(1)}%`} valueStyle={{ color: '#1890ff' }} /></Card>
        </Col>
        <Col span={8}>
          <Card><Statistic title="Peso ML" value={`${(localConfig.weights.ml_weight * 100).toFixed(1)}%`} valueStyle={{ color: '#52c41a' }} /></Card>
        </Col>
        <Col span={8}>
          <Card><Statistic title="Umbral Confianza" value={`${(localConfig.confidence_threshold * 100).toFixed(0)}%`} /></Card>
        </Col>
      </Row>

      <Card title="Distribución de Pesos" style={{ marginBottom: 16 }}>
        <Row gutter={16}>
          <Col span={12}>
            <Text strong>Reglas: {(localConfig.weights.rules_weight * 100).toFixed(1)}%</Text>
            <Slider min={0} max={100} value={localConfig.weights.rules_weight * 100} onChange={(value) => handleWeightChange('rules_weight', value)} />
          </Col>
          <Col span={12}>
            <Text strong>ML: {(localConfig.weights.ml_weight * 100).toFixed(1)}%</Text>
            <Slider min={0} max={100} value={localConfig.weights.ml_weight * 100} onChange={(value) => handleWeightChange('ml_weight', value)} />
          </Col>
        </Row>
      </Card>

      <Card>
        <Row justify="space-between" align="middle">
          <Col>{hasChanges && <Alert message="Cambios pendientes" type="warning" showIcon />}</Col>
          <Col><Button type="primary" icon={<SaveOutlined />} onClick={handleSave} loading={actionLoading} disabled={!hasChanges}>Guardar</Button></Col>
        </Row>
      </Card>
    </div>
  );
};

export default HybridConfigPanel;
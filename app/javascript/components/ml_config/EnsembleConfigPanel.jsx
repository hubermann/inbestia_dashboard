// Ensemble Configuration Panel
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
  Switch,
  Select,
  Statistic
} from 'antd';
import { 
  SaveOutlined, 
  ReloadOutlined, 
  InfoCircleOutlined,
  RobotOutlined,
  ExperimentOutlined,
  BarChartOutlined
} from '@ant-design/icons';

const { Title, Text } = Typography;
const { Option } = Select;

const EnsembleConfigPanel = ({ config, onUpdate, loading, actionLoading }) => {
  const [localConfig, setLocalConfig] = useState({
    models: {
      lstm: { weight: 0.35, enabled: true },
      cnn: { weight: 0.25, enabled: true },
      transformer: { weight: 0.30, enabled: true },
      gru: { weight: 0.10, enabled: false }
    },
    ensemble_method: 'weighted_average',
    min_confidence_threshold: 0.6,
    max_models_count: 3,
    rebalance_frequency: 'daily',
    performance_window: 30
  });
  
  const [hasChanges, setHasChanges] = useState(false);

  // ML Model descriptions
  const mlModels = {
    lstm: {
      name: 'LSTM (Long Short-Term Memory)',
      description: 'Red neuronal recurrente especializada en secuencias temporales y memoria a largo plazo',
      color: '#1890ff',
      complexity: 'Alta',
      latency: 'Media'
    },
    cnn: {
      name: 'CNN (Convolutional Neural Network)',
      description: 'Red convolucional para detectar patrones locales en datos de mercado',
      color: '#52c41a',
      complexity: 'Media',
      latency: 'Baja'
    },
    transformer: {
      name: 'Transformer',
      description: 'Arquitectura de atención para capturar dependencias a largo plazo',
      color: '#faad14',
      complexity: 'Muy Alta',
      latency: 'Alta'
    },
    gru: {
      name: 'GRU (Gated Recurrent Unit)',
      description: 'Versión simplificada de LSTM con menos parámetros',
      color: '#722ed1',
      complexity: 'Media',
      latency: 'Baja'
    }
  };

  const ensembleMethods = {
    'weighted_average': 'Promedio Ponderado',
    'stacking': 'Stacking (Meta-learner)',
    'voting': 'Votación Mayoritaria',
    'boosting': 'Boosting Adaptativo'
  };

  useEffect(() => {
    if (config) {
      setLocalConfig({
        models: {
          lstm: { weight: config.lstm || 0.35, enabled: true },
          cnn: { weight: config.cnn || 0.25, enabled: true },
          transformer: { weight: config.transformer || 0.30, enabled: true },
          gru: { weight: config.gru || 0.10, enabled: false }
        },
        ensemble_method: config.ensemble_method || 'weighted_average',
        min_confidence_threshold: config.min_confidence_threshold || 0.6,
        max_models_count: config.max_models_count || 3,
        rebalance_frequency: config.rebalance_frequency || 'daily',
        performance_window: config.performance_window || 30
      });
      setHasChanges(false);
    }
  }, [config]);

  const handleModelWeightChange = (model, value) => {
    const newConfig = {
      ...localConfig,
      models: {
        ...localConfig.models,
        [model]: {
          ...localConfig.models[model],
          weight: value / 100.0
        }
      }
    };
    
    setLocalConfig(newConfig);
    setHasChanges(true);
  };

  const handleModelToggle = (model, enabled) => {
    const newConfig = {
      ...localConfig,
      models: {
        ...localConfig.models,
        [model]: {
          ...localConfig.models[model],
          enabled
        }
      }
    };
    
    setLocalConfig(newConfig);
    setHasChanges(true);
  };

  const handleConfigChange = (field, value) => {
    setLocalConfig({
      ...localConfig,
      [field]: value
    });
    setHasChanges(true);
  };

  const normalizeWeights = () => {
    const enabledModels = Object.entries(localConfig.models)
      .filter(([_, model]) => model.enabled);
    
    if (enabledModels.length === 0) return;

    const totalWeight = enabledModels.reduce((sum, [_, model]) => sum + model.weight, 0);
    if (totalWeight === 0) return;

    const newModels = { ...localConfig.models };
    enabledModels.forEach(([modelKey, model]) => {
      newModels[modelKey] = {
        ...model,
        weight: model.weight / totalWeight
      };
    });
    
    setLocalConfig({
      ...localConfig,
      models: newModels
    });
    
    notification.info({
      message: 'Pesos Normalizados',
      description: 'Los pesos de modelos activos han sido ajustados para sumar 100%'
    });
  };

  const handleSave = async () => {
    try {
      await onUpdate(localConfig);
      setHasChanges(false);
      notification.success({
        message: 'Configuración Guardada',
        description: 'La configuración del ensemble ML ha sido actualizada'
      });
    } catch (error) {
      notification.error({
        message: 'Error al Guardar',
        description: 'No se pudo guardar la configuración'
      });
    }
  };

  const resetToDefaults = () => {
    const defaults = {
      models: {
        lstm: { weight: 0.35, enabled: true },
        cnn: { weight: 0.25, enabled: true },
        transformer: { weight: 0.30, enabled: true },
        gru: { weight: 0.10, enabled: false }
      },
      ensemble_method: 'weighted_average',
      min_confidence_threshold: 0.6,
      max_models_count: 3,
      rebalance_frequency: 'daily',
      performance_window: 30
    };
    setLocalConfig(defaults);
    setHasChanges(true);
  };

  const enabledModels = Object.entries(localConfig.models).filter(([_, model]) => model.enabled);
  const totalWeight = enabledModels.reduce((sum, [_, model]) => sum + model.weight, 0);
  const isNormalized = Math.abs(totalWeight - 1.0) < 0.001;

  const renderModelCard = (modelKey, modelInfo) => {
    const model = localConfig.models[modelKey];
    const weight = model.weight * 100;
    
    return (
      <Card 
        key={modelKey}
        size="small" 
        style={{ marginBottom: 16 }}
        title={
          <Space>
            <Badge color={modelInfo.color} />
            <span>{modelInfo.name}</span>
            <Switch 
              checked={model.enabled}
              onChange={(enabled) => handleModelToggle(modelKey, enabled)}
              size="small"
            />
            <Tooltip title={modelInfo.description}>
              <InfoCircleOutlined style={{ color: '#999' }} />
            </Tooltip>
          </Space>
        }
        extra={
          <Space>
            <Text type="secondary">Complejidad: {modelInfo.complexity}</Text>
            <Text type="secondary">Latencia: {modelInfo.latency}</Text>
          </Space>
        }
      >
        <Row align="middle" gutter={16}>
          <Col span={16}>
            <Slider
              min={0}
              max={100}
              value={weight}
              onChange={(value) => handleModelWeightChange(modelKey, value)}
              disabled={!model.enabled}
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
              onChange={(value) => handleModelWeightChange(modelKey, value)}
              disabled={!model.enabled}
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
            <RobotOutlined /> Configuración de Ensemble ML
          </Title>
          <Text type="secondary">
            Gestión de modelos de machine learning y métodos de ensemble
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

      {/* Ensemble Status */}
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={6}>
          <Card>
            <Statistic 
              title="Modelos Activos" 
              value={enabledModels.length} 
              prefix={<ExperimentOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic 
              title="Total Pesos" 
              value={`${(totalWeight * 100).toFixed(1)}%`}
              valueStyle={{ color: isNormalized ? '#52c41a' : '#faad14' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic 
              title="Método Ensemble" 
              value={ensembleMethods[localConfig.ensemble_method]}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic 
              title="Umbral Confianza" 
              value={`${(localConfig.min_confidence_threshold * 100).toFixed(0)}%`}
              prefix={<BarChartOutlined />}
            />
          </Card>
        </Col>
      </Row>

      {/* Weight Status Alert */}
      <Alert
        message={
          <Space>
            <span>Estado del Ensemble: {isNormalized ? 
              <Badge status="success" text="Configuración Válida" /> : 
              <Badge status="warning" text="Requiere Normalización" />
            }</span>
          </Space>
        }
        type={isNormalized ? "success" : "warning"}
        showIcon
        style={{ marginBottom: 16 }}
        action={
          !isNormalized && (
            <Button size="small" type="link" onClick={normalizeWeights}>
              Normalizar Pesos
            </Button>
          )
        }
      />

      {/* Model Configuration */}
      <Card title="Configuración de Modelos" style={{ marginBottom: 16 }}>
        {Object.entries(mlModels).map(([modelKey, modelInfo]) =>
          renderModelCard(modelKey, modelInfo)
        )}
      </Card>

      {/* Ensemble Settings */}
      <Card title="Configuración del Ensemble" style={{ marginBottom: 16 }}>
        <Row gutter={16}>
          <Col span={12}>
            <div style={{ marginBottom: 16 }}>
              <Text strong>Método de Ensemble:</Text>
              <Select
                value={localConfig.ensemble_method}
                onChange={(value) => handleConfigChange('ensemble_method', value)}
                style={{ width: '100%', marginTop: 8 }}
              >
                {Object.entries(ensembleMethods).map(([key, label]) => (
                  <Option key={key} value={key}>{label}</Option>
                ))}
              </Select>
            </div>
          </Col>
          <Col span={12}>
            <div style={{ marginBottom: 16 }}>
              <Text strong>Frecuencia de Rebalanceo:</Text>
              <Select
                value={localConfig.rebalance_frequency}
                onChange={(value) => handleConfigChange('rebalance_frequency', value)}
                style={{ width: '100%', marginTop: 8 }}
              >
                <Option value="hourly">Cada Hora</Option>
                <Option value="daily">Diario</Option>
                <Option value="weekly">Semanal</Option>
              </Select>
            </div>
          </Col>
        </Row>
        
        <Row gutter={16}>
          <Col span={12}>
            <div style={{ marginBottom: 16 }}>
              <Text strong>Umbral Mínimo de Confianza: {(localConfig.min_confidence_threshold * 100).toFixed(0)}%</Text>
              <Slider
                min={40}
                max={95}
                value={localConfig.min_confidence_threshold * 100}
                onChange={(value) => handleConfigChange('min_confidence_threshold', value / 100)}
                marks={{ 40: '40%', 60: '60%', 80: '80%', 95: '95%' }}
                style={{ marginTop: 8 }}
              />
            </div>
          </Col>
          <Col span={12}>
            <div style={{ marginBottom: 16 }}>
              <Text strong>Ventana de Performance (días): {localConfig.performance_window}</Text>
              <Slider
                min={7}
                max={90}
                value={localConfig.performance_window}
                onChange={(value) => handleConfigChange('performance_window', value)}
                marks={{ 7: '7d', 30: '30d', 60: '60d', 90: '90d' }}
                style={{ marginTop: 8 }}
              />
            </div>
          </Col>
        </Row>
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

export default EnsembleConfigPanel;
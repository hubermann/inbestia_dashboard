// Trading Rules Panel
import React, { useState, useEffect } from 'react';
import { 
  Card, 
  Typography, 
  Switch, 
  Row, 
  Col, 
  Button, 
  Space, 
  Alert, 
  Badge,
  Tooltip,
  notification,
  List,
  InputNumber,
  Select,
  Statistic
} from 'antd';
import { 
  SaveOutlined, 
  ReloadOutlined, 
  InfoCircleOutlined,
  ThunderboltOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  SettingOutlined
} from '@ant-design/icons';

const { Title, Text } = Typography;
const { Option } = Select;

const TradingRulesPanel = ({ config, onUpdate, loading, actionLoading }) => {
  const [localConfig, setLocalConfig] = useState({
    rules: {
      moving_average_cross: { enabled: true, priority: 1, parameters: { fast_period: 20, slow_period: 50 } },
      rsi_overbought: { enabled: true, priority: 2, parameters: { threshold: 70, period: 14 } },
      rsi_oversold: { enabled: true, priority: 2, parameters: { threshold: 30, period: 14 } },
      bollinger_breakout: { enabled: false, priority: 3, parameters: { period: 20, std_dev: 2 } },
      volume_spike: { enabled: true, priority: 3, parameters: { multiplier: 2.0 } },
      trend_confirmation: { enabled: true, priority: 1, parameters: { min_candles: 3 } }
    },
    global_settings: {
      max_concurrent_signals: 3,
      min_confidence_level: 0.6,
      stop_loss_percent: 2.0,
      take_profit_percent: 4.0
    }
  });
  
  const [hasChanges, setHasChanges] = useState(false);

  const rulesInfo = {
    moving_average_cross: {
      name: 'Cruce de Medias Móviles',
      description: 'Señal cuando la media rápida cruza la lenta',
      type: 'trend',
      color: '#1890ff'
    },
    rsi_overbought: {
      name: 'RSI Sobrecomprado',
      description: 'Señal de venta cuando RSI > umbral',
      type: 'momentum',
      color: '#f5222d'
    },
    rsi_oversold: {
      name: 'RSI Sobrevendido',
      description: 'Señal de compra cuando RSI < umbral',
      type: 'momentum',
      color: '#52c41a'
    },
    bollinger_breakout: {
      name: 'Breakout Bollinger',
      description: 'Ruptura de las bandas de Bollinger',
      type: 'volatility',
      color: '#faad14'
    },
    volume_spike: {
      name: 'Pico de Volumen',
      description: 'Volumen anormal que confirma movimientos',
      type: 'volume',
      color: '#722ed1'
    },
    trend_confirmation: {
      name: 'Confirmación de Tendencia',
      description: 'Múltiples velas consecutivas en la misma dirección',
      type: 'trend',
      color: '#13c2c2'
    }
  };

  useEffect(() => {
    if (config) {
      setLocalConfig({
        rules: config.rules || localConfig.rules,
        global_settings: config.global_settings || localConfig.global_settings
      });
      setHasChanges(false);
    }
  }, [config]);

  const handleRuleToggle = (ruleKey, enabled) => {
    setLocalConfig({
      ...localConfig,
      rules: {
        ...localConfig.rules,
        [ruleKey]: {
          ...localConfig.rules[ruleKey],
          enabled
        }
      }
    });
    setHasChanges(true);
  };

  const handleRulePriorityChange = (ruleKey, priority) => {
    setLocalConfig({
      ...localConfig,
      rules: {
        ...localConfig.rules,
        [ruleKey]: {
          ...localConfig.rules[ruleKey],
          priority
        }
      }
    });
    setHasChanges(true);
  };

  const handleGlobalSettingChange = (setting, value) => {
    setLocalConfig({
      ...localConfig,
      global_settings: {
        ...localConfig.global_settings,
        [setting]: value
      }
    });
    setHasChanges(true);
  };

  const handleSave = async () => {
    try {
      await onUpdate(localConfig);
      setHasChanges(false);
      notification.success({
        message: 'Reglas Guardadas',
        description: 'La configuración de reglas de trading ha sido actualizada'
      });
    } catch (error) {
      notification.error({
        message: 'Error al Guardar',
        description: 'No se pudo guardar la configuración'
      });
    }
  };

  const enabledRules = Object.entries(localConfig.rules).filter(([_, rule]) => rule.enabled);
  const rulesByType = {};
  Object.entries(localConfig.rules).forEach(([key, rule]) => {
    const type = rulesInfo[key]?.type || 'other';
    if (!rulesByType[type]) rulesByType[type] = [];
    rulesByType[type].push({ key, ...rule, info: rulesInfo[key] });
  });

  const renderRuleCard = (ruleKey, rule, info) => {
    return (
      <Card
        key={ruleKey}
        size="small"
        style={{ marginBottom: 8 }}
        title={
          <Space>
            <Badge color={info.color} />
            <span>{info.name}</span>
            <Switch 
              checked={rule.enabled}
              onChange={(enabled) => handleRuleToggle(ruleKey, enabled)}
              size="small"
            />
            <Tooltip title={info.description}>
              <InfoCircleOutlined style={{ color: '#999' }} />
            </Tooltip>
          </Space>
        }
        extra={
          <Space>
            <Text type="secondary">Prioridad:</Text>
            <Select
              value={rule.priority}
              onChange={(value) => handleRulePriorityChange(ruleKey, value)}
              size="small"
              style={{ width: 60 }}
            >
              <Option value={1}>1</Option>
              <Option value={2}>2</Option>
              <Option value={3}>3</Option>
            </Select>
          </Space>
        }
      >
        <Row>
          <Col span={24}>
            <Text type="secondary" style={{ fontSize: '12px' }}>
              {info.description}
            </Text>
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
            <ThunderboltOutlined /> Configuración de Reglas de Trading
          </Title>
          <Text type="secondary">
            Gestión de reglas automatizadas para señales de trading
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

      {/* Statistics */}
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={6}>
          <Card>
            <Statistic 
              title="Reglas Activas" 
              value={enabledRules.length}
              suffix={`/ ${Object.keys(localConfig.rules).length}`}
              prefix={<CheckCircleOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic 
              title="Máx. Señales" 
              value={localConfig.global_settings.max_concurrent_signals}
              prefix={<SettingOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic 
              title="Stop Loss" 
              value={`${localConfig.global_settings.stop_loss_percent}%`}
              valueStyle={{ color: '#f5222d' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic 
              title="Take Profit" 
              value={`${localConfig.global_settings.take_profit_percent}%`}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
      </Row>

      {/* Rules Configuration */}
      <Card title="Reglas de Trading" style={{ marginBottom: 16 }}>
        {Object.entries(localConfig.rules).map(([ruleKey, rule]) =>
          renderRuleCard(ruleKey, rule, rulesInfo[ruleKey])
        )}
      </Card>

      {/* Global Settings */}
      <Card title="Configuración Global" style={{ marginBottom: 16 }}>
        <Row gutter={16}>
          <Col span={12}>
            <div style={{ marginBottom: 16 }}>
              <Text strong>Máximo de Señales Concurrentes:</Text>
              <InputNumber
                min={1}
                max={10}
                value={localConfig.global_settings.max_concurrent_signals}
                onChange={(value) => handleGlobalSettingChange('max_concurrent_signals', value)}
                style={{ width: '100%', marginTop: 8 }}
              />
            </div>
          </Col>
          <Col span={12}>
            <div style={{ marginBottom: 16 }}>
              <Text strong>Nivel Mínimo de Confianza:</Text>
              <InputNumber
                min={0.1}
                max={1.0}
                step={0.1}
                value={localConfig.global_settings.min_confidence_level}
                onChange={(value) => handleGlobalSettingChange('min_confidence_level', value)}
                formatter={value => `${(value * 100).toFixed(0)}%`}
                parser={value => value.replace('%', '') / 100}
                style={{ width: '100%', marginTop: 8 }}
              />
            </div>
          </Col>
        </Row>
        <Row gutter={16}>
          <Col span={12}>
            <div style={{ marginBottom: 16 }}>
              <Text strong>Stop Loss (%):</Text>
              <InputNumber
                min={0.5}
                max={10.0}
                step={0.5}
                value={localConfig.global_settings.stop_loss_percent}
                onChange={(value) => handleGlobalSettingChange('stop_loss_percent', value)}
                formatter={value => `${value}%`}
                parser={value => value.replace('%', '')}
                style={{ width: '100%', marginTop: 8 }}
              />
            </div>
          </Col>
          <Col span={12}>
            <div style={{ marginBottom: 16 }}>
              <Text strong>Take Profit (%):</Text>
              <InputNumber
                min={1.0}
                max={20.0}
                step={0.5}
                value={localConfig.global_settings.take_profit_percent}
                onChange={(value) => handleGlobalSettingChange('take_profit_percent', value)}
                formatter={value => `${value}%`}
                parser={value => value.replace('%', '')}
                style={{ width: '100%', marginTop: 8 }}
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

export default TradingRulesPanel;
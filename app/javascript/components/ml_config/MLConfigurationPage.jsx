// ML Configuration Management Interface
// React component for managing Macarena and manuel configurations

import React, { useState, useEffect, useCallback } from 'react';
import { Tabs, Card, Row, Col, Spin, Alert, Button, Space, Typography, Divider } from 'antd';
import { 
  SettingOutlined, 
  RobotOutlined, 
  ThunderboltOutlined,
  HistoryOutlined,
  DownloadOutlined,
  ReloadOutlined,
  CheckCircleOutlined,
  ExclamationCircleOutlined
} from '@ant-design/icons';

// Import configuration panels
import ICTWeightsPanel from './ICTWeightsPanel';
import EnsembleConfigPanel from './EnsembleConfigPanel';
import TimeframeWeightsPanel from './TimeframeWeightsPanel';
import TradingRulesPanel from './TradingRulesPanel';
import HybridConfigPanel from './HybridConfigPanel';
import MarketRegimePanel from './MarketRegimePanel';
import ConfigHistoryPanel from './ConfigHistoryPanel';
import SystemHealthPanel from './SystemHealthPanel';
import WeightsConfiguration from './WeightsConfiguration';

// Import custom hooks
import { useMlConfigData } from '../../hooks/useMlConfigData';
import { useMlConfigActions } from '../../hooks/useMlConfigActions';

const { TabPane } = Tabs;
const { Title, Text } = Typography;

const MLConfigurationPage = () => {
  const [activeTab, setActiveTab] = useState('macarena-ict');
  const [refreshKey, setRefreshKey] = useState(0);
  
  // Custom hooks for data and actions
  const { 
    config, 
    health, 
    loading, 
    error, 
    lastUpdated 
  } = useMlConfigData(refreshKey);
  
  const {
    updateIctWeights,
    updateEnsembleConfig,
    updateRulesConfig,
    updateHybridConfig,
    resetToDefaults,
    exportConfig,
    actionLoading
  } = useMlConfigActions();

  // Force refresh data
  const handleRefresh = useCallback(() => {
    setRefreshKey(prev => prev + 1);
  }, []);

  // Handle export configuration
  const handleExport = useCallback(async () => {
    try {
      await exportConfig();
    } catch (error) {
      console.error('Export failed:', error);
    }
  }, [exportConfig]);

  // Handle reset to defaults
  const handleResetDefaults = useCallback(async () => {
    if (window.confirm('¿Estás seguro de que quieres resetear todas las configuraciones a los valores por defecto? Esta acción no se puede deshacer.')) {
      try {
        await resetToDefaults();
        handleRefresh();
      } catch (error) {
        console.error('Reset failed:', error);
      }
    }
  }, [resetToDefaults, handleRefresh]);

  // System health indicator
  const getHealthStatus = () => {
    if (!health) return { status: 'unknown', color: 'default' };
    
    const macarenaHealthy = health.macarena === 'healthy';
    const inbestiaMlHealthy = health.manuel === 'healthy';
    
    if (macarenaHealthy && inbestiaMlHealthy) {
      return { status: 'healthy', color: 'success', icon: <CheckCircleOutlined /> };
    } else if (macarenaHealthy || inbestiaMlHealthy) {
      return { status: 'partial', color: 'warning', icon: <ExclamationCircleOutlined /> };
    } else {
      return { status: 'unhealthy', color: 'error', icon: <ExclamationCircleOutlined /> };
    }
  };

  const healthStatus = getHealthStatus();

  if (loading && !config) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <Spin size="large" />
        <div style={{ marginTop: '16px' }}>
          <Text>Cargando configuraciones ML...</Text>
        </div>
      </div>
    );
  }

  if (error && !config) {
    return (
      <Alert
        message="Error cargando configuración ML"
        description={error}
        type="error"
        showIcon
        action={
          <Button size="small" onClick={handleRefresh}>
            Reintentar
          </Button>
        }
      />
    );
  }

  return (
    <div style={{ padding: '24px' }}>
      {/* Header */}
      <Row justify="space-between" align="middle" style={{ marginBottom: '24px' }}>
        <Col>
          <Title level={2}>
            <RobotOutlined /> Configuración de Machine Learning
          </Title>
          <Text type="secondary">
            Gestión de configuraciones para Macarena y Manuel
          </Text>
        </Col>
        <Col>
          <Space>
            <SystemHealthPanel health={health} />
            <Button 
              icon={<ReloadOutlined />} 
              onClick={handleRefresh}
              loading={loading}
            >
              Actualizar
            </Button>
            <Button 
              icon={<DownloadOutlined />} 
              onClick={handleExport}
              loading={actionLoading.export}
            >
              Exportar
            </Button>
            <Button 
              danger
              onClick={handleResetDefaults}
              loading={actionLoading.reset}
            >
              Reset a Defaults
            </Button>
          </Space>
        </Col>
      </Row>

      {/* System Status Alert */}
      {error && (
        <Alert
          message="Error en configuraciones ML"
          description={error}
          type="warning"
          showIcon
          closable
          style={{ marginBottom: '16px' }}
        />
      )}

      {/* Configuration Tabs */}
      <Card>
        <Tabs 
          activeKey={activeTab} 
          onChange={setActiveTab}
          type="card"
          size="large"
        >
          {/* Macarena Configuration Tabs */}
          <TabPane
            tab={
              <span>
                <ThunderboltOutlined />
                Pesos ICT
              </span>
            }
            key="macarena-ict"
          >
            <ICTWeightsPanel
              config={config?.macarena?.ict_weights}
              onUpdate={updateIctWeights}
              loading={loading}
              actionLoading={actionLoading.ictWeights}
            />
          </TabPane>

          <TabPane
            tab={
              <span>
                <RobotOutlined />
                Ensemble ML
              </span>
            }
            key="macarena-ensemble"
          >
            <EnsembleConfigPanel
              config={config?.macarena?.ensemble_config}
              onUpdate={updateEnsembleConfig}
              loading={loading}
              actionLoading={actionLoading.ensemble}
            />
          </TabPane>

          <TabPane
            tab={
              <span>
                <SettingOutlined />
                Timeframes
              </span>
            }
            key="macarena-timeframes"
          >
            <TimeframeWeightsPanel
              config={config?.macarena?.timeframe_weights}
              loading={loading}
            />
          </TabPane>

          {/* manuel Configuration Tabs */}
          <TabPane
            tab={
              <span>
                <ThunderboltOutlined />
                Reglas Trading
              </span>
            }
            key="inbestia-rules"
          >
            <TradingRulesPanel
              config={config?.manuel?.rules_config}
              onUpdate={updateRulesConfig}
              loading={loading}
              actionLoading={actionLoading.rules}
            />
          </TabPane>

          <TabPane
            tab={
              <span>
                <RobotOutlined />
                Híbrido Rules+ML
              </span>
            }
            key="inbestia-hybrid"
          >
            <HybridConfigPanel
              config={config?.manuel?.hybrid_config}
              onUpdate={updateHybridConfig}
              loading={loading}
              actionLoading={actionLoading.hybrid}
            />
          </TabPane>

          <TabPane
            tab={
              <span>
                <SettingOutlined />
                Régimen Mercado
              </span>
            }
            key="inbestia-regime"
          >
            <MarketRegimePanel
              config={config?.manuel?.market_regime}
              loading={loading}
            />
          </TabPane>

          <TabPane
            tab={
              <span>
                <ThunderboltOutlined />
                Pesos Dinámicos
              </span>
            }
            key="dynamic-weights"
          >
            <WeightsConfiguration />
          </TabPane>

          {/* System Management Tabs */}
          <TabPane
            tab={
              <span>
                <HistoryOutlined />
                Historial
              </span>
            }
            key="history"
          >
            <ConfigHistoryPanel onRefresh={handleRefresh} />
          </TabPane>
        </Tabs>
      </Card>

      {/* Footer Info */}
      <div style={{ marginTop: '24px', textAlign: 'center' }}>
        <Divider />
        <Space split={<Divider type="vertical" />}>
          <Text type="secondary">
            Última actualización: {lastUpdated ? new Date(lastUpdated).toLocaleString() : 'Nunca'}
          </Text>
          <Text type="secondary">
            Estado del sistema: 
            <span style={{ marginLeft: '8px', color: healthStatus.color === 'success' ? '#52c41a' : healthStatus.color === 'warning' ? '#faad14' : '#f5222d' }}>
              {healthStatus.icon} {healthStatus.status}
            </span>
          </Text>
          <Text type="secondary">
            Macarena: {health?.macarena || 'unknown'} | Manuel: {health?.manuel || 'unknown'}
          </Text>
        </Space>
      </div>
    </div>
  );
};

export default MLConfigurationPage;
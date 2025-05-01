import React from 'react';
import { Card, Row, Col, Typography, Statistic, Space, Divider, Tag } from 'antd';
import { 
  ApiOutlined
} from '@ant-design/icons';
import ProviderCards from '../Dashboard/ProviderCards';

const { Title } = Typography;

const SystemHealth = () => {
  // Datos de ejemplo para los proveedores
  const providerData = {
    alphaVantage: {
      providerName: 'Alpha Vantage',
      status: 'online',
      apiUsage: 432,
      apiLimit: 500,
      avgLatency: 195,
      successRate: 98.5
    },
    yahooFinance: {
      providerName: 'Yahoo Finance',
      status: 'degraded',
      apiUsage: 225,
      apiLimit: 500,
      avgLatency: 250,
      successRate: 92.3
    },
    polygonio: {
      providerName: 'Polygon.io',
      status: 'offline',
      apiUsage: 0,
      apiLimit: 1000,
      avgLatency: 0,
      successRate: 0
    }
  };

  // Calcular estadísticas del sistema
  const activeProviders = Object.values(providerData).filter(p => p.status !== 'offline').length;
  const totalProviders = Object.values(providerData).length;
  
  const avgLatency = Object.values(providerData)
    .filter(p => p.status !== 'offline')
    .reduce((sum, p) => sum + p.avgLatency, 0) / 
    Object.values(providerData).filter(p => p.status !== 'offline').length;
  
  const globalSuccessRate = Object.values(providerData)
    .filter(p => p.status !== 'offline')
    .reduce((sum, p) => sum + p.successRate, 0) / 
    Object.values(providerData).filter(p => p.status !== 'offline').length;

  return (
    <div>
      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        <Title level={2}>
          <ApiOutlined /> Estado del Sistema
        </Title>
        
        {/* Usar el nuevo componente ProviderCards */}
        <ProviderCards providerData={providerData} />
        
        <Card title="Resumen del Sistema">
          <Row gutter={[16, 16]}>
            <Col span={8}>
              <Statistic
                title="Proveedores Activos"
                value={activeProviders}
                suffix={`/ ${totalProviders}`}
                valueStyle={{ color: '#52c41a' }}
              />
            </Col>
            <Col span={8}>
              <Statistic
                title="Latencia Promedio"
                value={avgLatency}
                suffix="ms"
                precision={0}
                valueStyle={{ color: '#1890ff' }}
              />
            </Col>
            <Col span={8}>
              <Statistic
                title="Tasa de Éxito Global"
                value={globalSuccessRate}
                suffix="%"
                precision={1}
                valueStyle={{ color: '#52c41a' }}
              />
            </Col>
          </Row>
        </Card>
      </Space>
    </div>
  );
};

export default SystemHealth;
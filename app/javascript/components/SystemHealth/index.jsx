import React from 'react';
import { Card, Row, Col, Typography, Statistic, Progress, Space, Divider, Badge, Tag } from 'antd';
import { 
  CheckCircleOutlined, 
  ExclamationCircleOutlined, 
  CloseCircleOutlined,
  ApiOutlined
} from '@ant-design/icons';

const { Title, Text } = Typography;

const SystemHealth = () => {
  // Datos de ejemplo para los proveedores
  const providers = [
    {
      name: 'Alpha Vantage',
      status: 'active',
      uptime: 99.8,
      latency: 195,
      successRate: 98.5,
      requests: 432,
      limit: 500
    },
    {
      name: 'Yahoo Finance',
      status: 'warning',
      uptime: 97.2,
      latency: 250,
      successRate: 92.3,
      requests: 225,
      limit: 500
    },
    {
      name: 'Polygon.io',
      status: 'inactive',
      uptime: 0,
      latency: 0,
      successRate: 0,
      requests: 0,
      limit: 1000
    }
  ];

  // Renderizar tarjeta de proveedor
  const renderProviderCard = (provider) => {
    let statusIcon = null;
    let statusColor = '';
    let statusText = '';

    if (provider.status === 'active') {
      statusIcon = <CheckCircleOutlined />;
      statusColor = '#52c41a';
      statusText = 'Activo';
    } else if (provider.status === 'warning') {
      statusIcon = <ExclamationCircleOutlined />;
      statusColor = '#faad14';
      statusText = 'Advertencia';
    } else {
      statusIcon = <CloseCircleOutlined />;
      statusColor = '#f5222d';
      statusText = 'Inactivo';
    }

    return (
      <Card title={
        <Space>
          <Badge status={
            provider.status === 'active' ? 'success' : 
            provider.status === 'warning' ? 'warning' : 'error'
          } />
          <span>{provider.name}</span>
        </Space>
      }>
        <Statistic 
          title="Estado" 
          value={statusText} 
          prefix={statusIcon}
          valueStyle={{ color: statusColor }}
        />
        
        <Divider />
        
        <Space direction="vertical" style={{ width: '100%' }}>
          <div>
            <Text>Uptime</Text>
            <Statistic 
              value={provider.uptime} 
              suffix="%" 
              valueStyle={{ fontSize: '16px' }}
            />
          </div>
          
          <div>
            <Text>Latencia</Text>
            <Statistic 
              value={provider.latency} 
              suffix="ms" 
              valueStyle={{ fontSize: '16px' }}
            />
          </div>
          
          <div>
            <Text>Tasa de Éxito</Text>
            <Statistic 
              value={provider.successRate} 
              suffix="%" 
              valueStyle={{ fontSize: '16px' }}
            />
          </div>
          
          <div>
            <Text>Uso de API</Text>
            {provider.status !== 'inactive' ? (
              <>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Text>{provider.requests} / {provider.limit}</Text>
                  <Text>{Math.round((provider.requests / provider.limit) * 100)}%</Text>
                </div>
                <Progress 
                  percent={Math.round((provider.requests / provider.limit) * 100)} 
                  size="small" 
                  status={
                    provider.requests / provider.limit > 0.9 
                      ? 'exception' 
                      : provider.requests / provider.limit > 0.7 
                        ? 'warning' 
                        : 'normal'
                  }
                />
              </>
            ) : (
              <Tag color="default">N/A</Tag>
            )}
          </div>
        </Space>
      </Card>
    );
  };

  return (
    <div>
      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        <Title level={2}>
          <ApiOutlined /> Estado del Sistema
        </Title>
        
        <Row gutter={[16, 16]}>
          {providers.map((provider, index) => (
            <Col key={index} xs={24} sm={8}>
              {renderProviderCard(provider)}
            </Col>
          ))}
        </Row>
        
        <Card title="Resumen del Sistema">
          <Row gutter={[16, 16]}>
            <Col span={8}>
              <Statistic
                title="Proveedores Activos"
                value={providers.filter(p => p.status === 'active').length}
                suffix={`/ ${providers.length}`}
                valueStyle={{ color: '#52c41a' }}
              />
            </Col>
            <Col span={8}>
              <Statistic
                title="Latencia Promedio"
                value={providers
                  .filter(p => p.status !== 'inactive')
                  .reduce((sum, p) => sum + p.latency, 0) / 
                  providers.filter(p => p.status !== 'inactive').length}
                suffix="ms"
                precision={0}
                valueStyle={{ color: '#1890ff' }}
              />
            </Col>
            <Col span={8}>
              <Statistic
                title="Tasa de Éxito Global"
                value={providers
                  .filter(p => p.status !== 'inactive')
                  .reduce((sum, p) => sum + p.successRate, 0) / 
                  providers.filter(p => p.status !== 'inactive').length}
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
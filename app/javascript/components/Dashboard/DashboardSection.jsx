import React from 'react';
import { Card, Typography, Space, Row, Col } from 'antd';
import ProviderCards from './ProviderCards';

const { Title, Text } = Typography;

// Componente de sección para la visualización de proveedores
const DashboardSection = ({ title, subtitle, children, extra }) => {
  return (
    <Card style={{ marginBottom: 24 }}>
      <Space direction="vertical" size="middle" style={{ width: '100%' }}>
        <div>
          <Title level={4} style={{ marginBottom: 0 }}>{title}</Title>
          {subtitle && <Text type="secondary">{subtitle}</Text>}
        </div>
        
        {children}
      </Space>
    </Card>
  );
};

// Sección de estado de proveedores para el dashboard
const ProviderStatusSection = ({ providerData }) => {
  return (
    <DashboardSection 
      title="Estado de los Proveedores" 
      subtitle="Monitoreo en tiempo real de proveedores de datos financieros"
    >
      <ProviderCards providerData={providerData} />
    </DashboardSection>
  );
};

export { DashboardSection, ProviderStatusSection };
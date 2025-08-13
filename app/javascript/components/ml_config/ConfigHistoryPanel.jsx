// Configuration History Panel (Simplified)
import React from 'react';
import { Card, Typography, Alert } from 'antd';

const { Title } = Typography;

const ConfigHistoryPanel = ({ onRefresh }) => {
  return (
    <div>
      <Title level={3}>Historial de Configuraciones</Title>
      <Card>
        <Alert
          message="Componente Config History Panel"
          description="Panel para mostrar historial de configuraciones (próximamente disponible)"
          type="info"
          showIcon
        />
      </Card>
    </div>
  );
};

export default ConfigHistoryPanel;
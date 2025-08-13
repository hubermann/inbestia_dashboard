// Hybrid Configuration Panel (Simplified)
import React from 'react';
import { Card, Typography, Alert } from 'antd';

const { Title } = Typography;

const HybridConfigPanel = ({ config, onUpdate, loading, actionLoading }) => {
  return (
    <div>
      <Title level={3}>Configuración Híbrida: Rules + ML</Title>
      <Card>
        <Alert
          message="Componente Hybrid Config Panel"
          description="Panel para gestionar configuración híbrida Rules+ML (próximamente disponible)"
          type="info"
          showIcon
        />
      </Card>
    </div>
  );
};

export default HybridConfigPanel;
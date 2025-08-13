// Ensemble Configuration Panel (Simplified)
import React from 'react';
import { Card, Typography, Alert } from 'antd';

const { Title } = Typography;

const EnsembleConfigPanel = ({ config, onUpdate, loading, actionLoading }) => {
  return (
    <div>
      <Title level={3}>Configuración de Ensemble ML</Title>
      <Card>
        <Alert
          message="Componente Ensemble Config Panel"
          description="Panel para gestionar configuración de ensemble ML (próximamente disponible)"
          type="info"
          showIcon
        />
      </Card>
    </div>
  );
};

export default EnsembleConfigPanel;
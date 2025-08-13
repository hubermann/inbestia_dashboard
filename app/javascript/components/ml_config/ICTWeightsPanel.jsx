// ICT Weights Configuration Panel (Simplified)
import React, { useState } from 'react';
import { Card, Typography, Alert } from 'antd';

const { Title } = Typography;

const ICTWeightsPanel = ({ config, onUpdate, loading, actionLoading }) => {
  return (
    <div>
      <Title level={3}>Pesos de Indicadores ICT/Smart Money</Title>
      <Card>
        <Alert
          message="Componente ICT Weights Panel"
          description="Panel para gestionar pesos de indicadores ICT (próximamente disponible)"
          type="info"
          showIcon
        />
      </Card>
    </div>
  );
};

export default ICTWeightsPanel;
// Timeframe Weights Panel (Simplified)
import React from 'react';
import { Card, Typography, Alert } from 'antd';

const { Title } = Typography;

const TimeframeWeightsPanel = ({ config, loading }) => {
  return (
    <div>
      <Title level={3}>Pesos por Timeframe</Title>
      <Card>
        <Alert
          message="Componente Timeframe Weights Panel"
          description="Panel para mostrar pesos por timeframe (próximamente disponible)"
          type="info"
          showIcon
        />
      </Card>
    </div>
  );
};

export default TimeframeWeightsPanel;
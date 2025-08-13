// Market Regime Panel (Simplified)
import React from 'react';
import { Card, Typography, Alert } from 'antd';

const { Title } = Typography;

const MarketRegimePanel = ({ config, loading }) => {
  return (
    <div>
      <Title level={3}>Régimen de Mercado</Title>
      <Card>
        <Alert
          message="Componente Market Regime Panel"
          description="Panel para mostrar régimen de mercado (próximamente disponible)"
          type="info"
          showIcon
        />
      </Card>
    </div>
  );
};

export default MarketRegimePanel;
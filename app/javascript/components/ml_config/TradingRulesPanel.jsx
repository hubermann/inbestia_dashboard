// Trading Rules Panel (Simplified)
import React from 'react';
import { Card, Typography, Alert } from 'antd';

const { Title } = Typography;

const TradingRulesPanel = ({ config, onUpdate, loading, actionLoading }) => {
  return (
    <div>
      <Title level={3}>Configuración de Reglas de Trading</Title>
      <Card>
        <Alert
          message="Componente Trading Rules Panel"
          description="Panel para gestionar reglas de trading (próximamente disponible)"
          type="info"
          showIcon
        />
      </Card>
    </div>
  );
};

export default TradingRulesPanel;
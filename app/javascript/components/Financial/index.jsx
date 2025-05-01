import React from 'react';
import { Card, Typography, Alert } from 'antd';
import { LineChartOutlined } from '@ant-design/icons';

const { Title } = Typography;

const Financial = () => {
  return (
    <div>
      <Title level={2}>Análisis Financiero</Title>
      <Card>
        <Alert
          message="Sección en Desarrollo"
          description="El panel de análisis financiero está siendo implementado. Pronto estará disponible con vista rápida de activos, comparativa, evolución temporal y desglose de indicadores."
          type="info"
          showIcon
          icon={<LineChartOutlined />}
        />
      </Card>
    </div>
  );
};

export default Financial;
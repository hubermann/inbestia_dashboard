import React from 'react';
import { Card, Typography, Alert } from 'antd';
import { AreaChartOutlined } from '@ant-design/icons';

const { Title } = Typography;

const Analytics = () => {
  return (
    <div>
      <Title level={2}>Analytics</Title>
      <Card>
        <Alert
          message="Sección en Desarrollo"
          description="El panel de analytics está siendo implementado. Pronto estará disponible con estadísticas históricas, confiabilidad de proveedores, desempeño de estrategias y cambios de puntuación."
          type="info"
          showIcon
          icon={<AreaChartOutlined />}
        />
      </Card>
    </div>
  );
};

export default Analytics;
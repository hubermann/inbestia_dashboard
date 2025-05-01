import React from 'react';
import { Card, Typography, Alert } from 'antd';
import { MonitorOutlined } from '@ant-design/icons';

const { Title } = Typography;

const Monitoring = () => {
  return (
    <div>
      <Title level={2}>Monitoreo en Tiempo Real</Title>
      <Card>
        <Alert
          message="Sección en Desarrollo"
          description="El panel de monitoreo en tiempo real está siendo implementado. Pronto estará disponible con actividad reciente, errores activos, performance del sistema y profundidad de caché."
          type="info"
          showIcon
          icon={<MonitorOutlined />}
        />
      </Card>
    </div>
  );
};

export default Monitoring;
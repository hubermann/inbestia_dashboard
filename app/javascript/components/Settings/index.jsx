import React from 'react';
import { Card, Typography, Alert } from 'antd';
import { SettingOutlined } from '@ant-design/icons';

const { Title } = Typography;

const Settings = () => {
  return (
    <div>
      <Title level={2}>Configuración</Title>
      <Card>
        <Alert
          message="Sección en Desarrollo"
          description="El panel de configuración está siendo implementado. Pronto estará disponible con opciones para gestionar sincronización, estrategias de reconciliación, backfill de datos y gestión de caché."
          type="info"
          showIcon
          icon={<SettingOutlined />}
        />
      </Card>
    </div>
  );
};

export default Settings;
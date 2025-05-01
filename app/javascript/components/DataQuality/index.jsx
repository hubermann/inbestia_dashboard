import React from 'react';
import { Card, Typography, Alert } from 'antd';
import { BarChartOutlined } from '@ant-design/icons';

const { Title } = Typography;

const DataQuality = () => {
  return (
    <div>
      <Title level={2}>Análisis de Calidad de Datos</Title>
      <Card>
        <Alert
          message="Sección en Desarrollo"
          description="El panel de calidad de datos está siendo implementado. Pronto estará disponible con información sobre discrepancias entre proveedores, detección de outliers y cobertura de datos."
          type="info"
          showIcon
          icon={<BarChartOutlined />}
        />
      </Card>
    </div>
  );
};

export default DataQuality;
import React from 'react';
import { Card, Typography, Row, Col } from 'antd';
import FormBuilder from '../common/FormBuilder';

const { Title } = Typography;

const Settings = () => {
  const generalSettings = [
    {
      type: 'text',
      name: 'siteName',
      label: 'Nombre del Sitio',
      rules: [{ required: true, message: 'Por favor ingrese el nombre del sitio' }],
    },
    {
      type: 'select',
      name: 'theme',
      label: 'Tema',
      options: [
        { value: 'light', label: 'Claro' },
        { value: 'dark', label: 'Oscuro' },
        { value: 'system', label: 'Sistema' },
      ],
      rules: [{ required: true, message: 'Por favor seleccione un tema' }],
    },
    {
      type: 'switch',
      name: 'notifications',
      label: 'Notificaciones',
    },
  ];

  const apiSettings = [
    {
      type: 'text',
      name: 'apiKey',
      label: 'API Key',
      rules: [{ required: true, message: 'Por favor ingrese la API Key' }],
    },
    {
      type: 'select',
      name: 'environment',
      label: 'Ambiente',
      options: [
        { value: 'development', label: 'Desarrollo' },
        { value: 'staging', label: 'Staging' },
        { value: 'production', label: 'Producción' },
      ],
      rules: [{ required: true, message: 'Por favor seleccione un ambiente' }],
    },
  ];

  const handleGeneralSubmit = (values) => {
    console.log('Configuración general:', values);
    // Aquí iría la lógica para guardar la configuración general
  };

  const handleApiSubmit = (values) => {
    console.log('Configuración API:', values);
    // Aquí iría la lógica para guardar la configuración de API
  };

  return (
    <>
      <Title level={2}>Configuración</Title>
      <Row gutter={[16, 16]}>
        <Col xs={24} lg={12}>
          <Card title="Configuración General">
            <FormBuilder
              fields={generalSettings}
              onSubmit={handleGeneralSubmit}
              submitText="Guardar Configuración"
            />
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="Configuración API">
            <FormBuilder
              fields={apiSettings}
              onSubmit={handleApiSubmit}
              submitText="Guardar Configuración API"
            />
          </Card>
        </Col>
      </Row>
    </>
  );
};

export default Settings; 
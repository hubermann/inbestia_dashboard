import React, { useState } from 'react';
import { 
  Card, 
  Row, 
  Col, 
  Form, 
  Input, 
  Button, 
  Typography, 
  Switch,
  Select,
  Divider,
  Tabs,
  Tag,
  Space,
  Table,
  List,
  Alert,
  Popconfirm,
  message
} from 'antd';
import {
  SettingOutlined,
  UserOutlined,
  KeyOutlined,
  BellOutlined,
  EyeOutlined,
  EyeInvisibleOutlined,
  PlusOutlined,
  DeleteOutlined,
  EditOutlined,
  LockOutlined,
  UnlockOutlined,
  InfoCircleOutlined
} from '@ant-design/icons';

const { Title, Text, Paragraph } = Typography;
const { Option } = Select;
const { TabPane } = Tabs;
const { TextArea } = Input;

const Settings = () => {
  const [form] = Form.useForm();
  const [apiKeyVisible, setApiKeyVisible] = useState(false);
  const [favoriteSymbols, setFavoriteSymbols] = useState([
    { key: '1', symbol: 'AAPL', description: 'Apple Inc.' },
    { key: '2', symbol: 'MSFT', description: 'Microsoft Corporation' },
    { key: '3', symbol: 'GOOGL', description: 'Alphabet Inc.' },
    { key: '4', symbol: 'AMZN', description: 'Amazon.com, Inc.' },
    { key: '5', symbol: 'META', description: 'Meta Platforms, Inc.' },
  ]);
  
  // Función para manejar guardado de configuraciones
  const handleSaveSettings = (values) => {
    console.log('Guardando configuración:', values);
    message.success('Configuración guardada correctamente');
  };
  
  // Función para regenerar API key
  const handleRegenerateApiKey = () => {
    // En producción, esto sería un llamado a la API
    message.success('API Key regenerada correctamente');
  };
  
  // Función para eliminar un símbolo favorito
  const handleDeleteFavorite = (key) => {
    setFavoriteSymbols(favoriteSymbols.filter(item => item.key !== key));
    message.success('Símbolo eliminado de favoritos');
  };
  
  // Columnas para la tabla de símbolos favoritos
  const favoritesColumns = [
    {
      title: 'Símbolo',
      dataIndex: 'symbol',
      key: 'symbol',
      render: (text) => <Tag color="blue">{text}</Tag>,
    },
    {
      title: 'Descripción',
      dataIndex: 'description',
      key: 'description',
    },
    {
      title: 'Acciones',
      key: 'actions',
      render: (_, record) => (
        <Space size="small">
          <Button 
            type="text" 
            icon={<EditOutlined />} 
            size="small"
          />
          <Popconfirm
            title="¿Estás seguro de eliminar este símbolo?"
            onConfirm={() => handleDeleteFavorite(record.key)}
            okText="Sí"
            cancelText="No"
          >
            <Button 
              type="text" 
              icon={<DeleteOutlined />} 
              size="small"
              danger
            />
          </Popconfirm>
        </Space>
      ),
    },
  ];
  
  return (
    <div>
      <Title level={2}>Configuración</Title>
      
      <Tabs defaultActiveKey="preferences">
        <TabPane 
          tab={
            <span>
              <SettingOutlined /> Preferencias
            </span>
          } 
          key="preferences"
        >
          <Card>
            <Form
              form={form}
              layout="vertical"
              onFinish={handleSaveSettings}
              initialValues={{
                defaultTimeframe: 'daily',
                theme: 'light',
                dataRefreshInterval: '30',
                showChangePercent: true,
                defaultChartType: 'candlestick'
              }}
            >
              <Row gutter={24}>
                <Col span={12} xs={24} sm={24} md={12}>
                  <Title level={4}>Configuración General</Title>
                  
                  <Form.Item
                    label="Tema"
                    name="theme"
                  >
                    <Select>
                      <Option value="light">Claro</Option>
                      <Option value="dark">Oscuro</Option>
                      <Option value="system">Automático (según sistema)</Option>
                    </Select>
                  </Form.Item>
                  
                  <Form.Item
                    label="Intervalo de actualización de datos (segundos)"
                    name="dataRefreshInterval"
                    rules={[{ required: true, message: 'Por favor ingresa un intervalo' }]}
                  >
                    <Select>
                      <Option value="0">Manual</Option>
                      <Option value="30">30 segundos</Option>
                      <Option value="60">1 minuto</Option>
                      <Option value="300">5 minutos</Option>
                      <Option value="600">10 minutos</Option>
                    </Select>
                  </Form.Item>
                </Col>
                
                <Col span={12} xs={24} sm={24} md={12}>
                  <Title level={4}>Análisis de Activos</Title>
                  
                  <Form.Item
                    label="Timeframe por defecto"
                    name="defaultTimeframe"
                    rules={[{ required: true, message: 'Por favor selecciona un timeframe' }]}
                  >
                    <Select>
                      <Option value="daily">Diario</Option>
                      <Option value="weekly">Semanal</Option>
                      <Option value="monthly">Mensual</Option>
                    </Select>
                  </Form.Item>
                  
                  <Form.Item
                    label="Tipo de gráfico por defecto"
                    name="defaultChartType"
                    rules={[{ required: true, message: 'Por favor selecciona un tipo de gráfico' }]}
                  >
                    <Select>
                      <Option value="candlestick">Velas</Option>
                      <Option value="line">Línea</Option>
                      <Option value="bar">Barras</Option>
                    </Select>
                  </Form.Item>
                  
                  <Form.Item
                    label="Mostrar porcentaje de cambio"
                    name="showChangePercent"
                    valuePropName="checked"
                  >
                    <Switch />
                  </Form.Item>
                </Col>
              </Row>
              
              <Form.Item>
                <Button type="primary" htmlType="submit">
                  Guardar Configuración
                </Button>
              </Form.Item>
            </Form>
          </Card>
        </TabPane>
        
        <TabPane 
          tab={
            <span>
              <KeyOutlined /> API Key
            </span>
          } 
          key="apikey"
        >
          <Card>
            <Alert
              message="Información de la API Key"
              description="Esta clave te permite acceder a la API de inBestia desde aplicaciones externas. Mantenla segura y no la compartas."
              type="info"
              showIcon
              style={{ marginBottom: '24px' }}
            />
            
            <Row gutter={16}>
              <Col span={18}>
                <Input.Password
                  value="ib_a1b2c3d4e5f6g7h8i9j0"
                  visibilityToggle={false}
                  readOnly
                  addonBefore="API Key"
                  style={{ width: '100%' }}
                />
              </Col>
              <Col span={6}>
                <Button 
                  icon={apiKeyVisible ? <EyeInvisibleOutlined /> : <EyeOutlined />}
                  onClick={() => setApiKeyVisible(!apiKeyVisible)}
                  style={{ marginRight: '8px' }}
                >
                  {apiKeyVisible ? 'Ocultar' : 'Mostrar'}
                </Button>
                <Popconfirm
                  title="¿Estás seguro de regenerar la API Key? Las aplicaciones existentes dejarán de funcionar."
                  onConfirm={handleRegenerateApiKey}
                  okText="Sí"
                  cancelText="No"
                >
                  <Button type="primary" danger>
                    Regenerar
                  </Button>
                </Popconfirm>
              </Col>
            </Row>
            
            {apiKeyVisible && (
              <Row style={{ marginTop: '16px' }}>
                <Col span={24}>
                  <Alert
                    message="Tu API Key:"
                    description="ib_a1b2c3d4e5f6g7h8i9j0"
                    type="warning"
                    showIcon
                  />
                </Col>
              </Row>
            )}
            
            <Divider />
            
            <Title level={4}>Ejemplo de uso</Title>
            <Paragraph>
              Para realizar una petición a la API, incluye tu API Key en el encabezado de la petición:
            </Paragraph>
            
            <pre style={{ background: '#f5f5f5', padding: '16px', borderRadius: '4px', overflowX: 'auto' }}>
              {`curl -X POST https://api.inbestia.com/v1/analyze \\
  -H "X-API-Key: tu_api_key" \\
  -H "Content-Type: application/json" \\
  -d '{"symbol": "AAPL", "timeframe": "daily", "include_fundamental": true}'`}
            </pre>
          </Card>
        </TabPane>
        
        <TabPane 
          tab={
            <span>
              <BellOutlined /> Alertas
            </span>
          } 
          key="alerts"
        >
          <Card>
            <Form
              layout="vertical"
              onFinish={values => {
                console.log('Configuración de alertas guardada:', values);
                message.success('Configuración de alertas guardada correctamente');
              }}
              initialValues={{
                enableSystemAlerts: true,
                enableTradeAlerts: true,
                enableLimitAlerts: true,
                alertMethod: 'dashboard'
              }}
            >
              <Row gutter={24}>
                <Col span={12} xs={24} sm={24} md={12}>
                  <Title level={4}>Tipos de Alertas</Title>
                  
                  <Form.Item
                    label="Alertas del Sistema"
                    name="enableSystemAlerts"
                    valuePropName="checked"
                  >
                    <Switch />
                  </Form.Item>
                  
                  <Form.Item
                    label="Alertas de Trading"
                    name="enableTradeAlerts"
                    valuePropName="checked"
                  >
                    <Switch />
                  </Form.Item>
                  
                  <Form.Item
                    label="Alertas de Límites"
                    name="enableLimitAlerts"
                    valuePropName="checked"
                  >
                    <Switch />
                  </Form.Item>
                </Col>
                
                <Col span={12} xs={24} sm={24} md={12}>
                  <Title level={4}>Método de Notificación</Title>
                  
                  <Form.Item
                    label="Método principal"
                    name="alertMethod"
                    rules={[{ required: true, message: 'Por favor selecciona un método' }]}
                  >
                    <Select>
                      <Option value="dashboard">Solo Dashboard</Option>
                      <Option value="email">Email</Option>
                      <Option value="both">Dashboard y Email</Option>
                    </Select>
                  </Form.Item>
                  
                  <Form.Item
                    label="Email para notificaciones"
                    name="alertEmail"
                  >
                    <Input placeholder="correo@ejemplo.com" />
                  </Form.Item>
                </Col>
              </Row>
              
              <Form.Item>
                <Button type="primary" htmlType="submit">
                  Guardar Configuración de Alertas
                </Button>
              </Form.Item>
            </Form>
          </Card>
        </TabPane>
        
        <TabPane 
          tab={
            <span>
              <UserOutlined /> Símbolos Favoritos
            </span>
          } 
          key="favorites"
        >
          <Card
            title="Gestión de Símbolos Favoritos"
            extra={
              <Button type="primary" icon={<PlusOutlined />}>
                Añadir Símbolo
              </Button>
            }
          >
            <Table
              dataSource={favoriteSymbols}
              columns={favoritesColumns}
              rowKey="key"
              pagination={false}
            />
          </Card>
        </TabPane>
      </Tabs>
    </div>
  );
};

export default Settings;
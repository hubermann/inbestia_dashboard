import React from 'react';
import {
  Card,
  Typography,
  Button,
  Space,
  Divider,
  Switch,
  Tag,
  Badge,
  Progress,
  Alert,
  Table,
  Tabs,
  Radio,
  Input,
  Form,
  Select,
  DatePicker,
  Checkbox,
  Row,
  Col,
  Statistic,
} from 'antd';
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  ExclamationCircleOutlined,
  InfoCircleOutlined,
  BulbOutlined,
  BulbFilled,
  LineChartOutlined,
  BarChartOutlined,
  PieChartOutlined,
  DatabaseOutlined,
} from '@ant-design/icons';

const { Title, Text, Paragraph } = Typography;
const { Option } = Select;
const { TabPane } = Tabs;

const ThemeExample = ({ isDarkMode, onThemeChange }) => {
  // Datos de ejemplo para la tabla
  const dataSource = [
    {
      key: '1',
      provider: 'Alpha Vantage',
      status: 'active',
      requests: 124,
      limit: 500,
    },
    {
      key: '2',
      provider: 'Yahoo Finance',
      status: 'warning',
      requests: 350,
      limit: 500,
    },
    {
      key: '3',
      provider: 'Polygon.io',
      status: 'inactive',
      requests: 0,
      limit: 1000,
    },
  ];

  const columns = [
    {
      title: 'Proveedor',
      dataIndex: 'provider',
      key: 'provider',
    },
    {
      title: 'Estado',
      dataIndex: 'status',
      key: 'status',
      render: (status) => {
        if (status === 'active') {
          return <Badge status="success" text="Activo" />;
        } else if (status === 'warning') {
          return <Badge status="warning" text="Advertencia" />;
        }
        return <Badge status="error" text="Inactivo" />;
      },
    },
    {
      title: 'Solicitudes',
      dataIndex: 'requests',
      key: 'requests',
    },
    {
      title: 'Límite',
      dataIndex: 'limit',
      key: 'limit',
    },
    {
      title: 'Uso',
      key: 'usage',
      render: (_, record) => (
        <Progress 
          percent={Math.round((record.requests / record.limit) * 100)} 
          size="small" 
          status={
            record.requests / record.limit > 0.9 
              ? 'exception' 
              : record.requests / record.limit > 0.7 
                ? 'warning' 
                : 'normal'
          }
        />
      ),
    },
  ];

  return (
    <div>
      <Card title={
        <Space>
          <Title level={3} style={{ margin: 0 }}>
            Ejemplo de Tema inBestia
            <Switch
              checkedChildren={<BulbFilled />}
              unCheckedChildren={<BulbOutlined />}
              checked={isDarkMode}
              onChange={onThemeChange}
              style={{ marginLeft: 16 }}
            />
          </Title>
        </Space>
      }>
        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          <div>
            <Title level={4}>Sistema Multi-Provider</Title>
            <Paragraph>
              Panel de control para visualizar el estado y rendimiento de múltiples proveedores de datos financieros.
            </Paragraph>
          </div>

          <Divider>Estado de Proveedores</Divider>
          
          <Row gutter={[16, 16]}>
            <Col span={8}>
              <Card>
                <Statistic 
                  title="Alpha Vantage" 
                  value={92} 
                  suffix="%" 
                  valueStyle={{ color: '#3f8600' }}
                  prefix={<CheckCircleOutlined />} 
                />
                <Progress percent={92} status="success" />
              </Card>
            </Col>
            <Col span={8}>
              <Card>
                <Statistic 
                  title="Yahoo Finance" 
                  value={74} 
                  suffix="%" 
                  valueStyle={{ color: '#faad14' }}
                  prefix={<ExclamationCircleOutlined />} 
                />
                <Progress percent={74} status="normal" />
              </Card>
            </Col>
            <Col span={8}>
              <Card>
                <Statistic 
                  title="Polygon.io" 
                  value={0} 
                  suffix="%" 
                  valueStyle={{ color: '#cf1322' }}
                  prefix={<CloseCircleOutlined />} 
                />
                <Progress percent={0} status="exception" />
              </Card>
            </Col>
          </Row>

          <Divider>Notificaciones</Divider>
          
          <Space direction="vertical" style={{ width: '100%' }}>
            <Alert
              message="Error"
              description="Polygon.io API no disponible. Se está utilizando caché hasta que se restablezca la conexión."
              type="error"
              showIcon
            />
            <Alert
              message="Advertencia"
              description="Yahoo Finance API se está acercando al límite de solicitudes diarias (70%)."
              type="warning"
              showIcon
            />
            <Alert
              message="Éxito"
              description="Reconciliación de datos completada para AAPL, MSFT, GOOG."
              type="success"
              showIcon
            />
            <Alert
              message="Información"
              description="Próxima actualización programada para datos históricos: 2 horas."
              type="info"
              showIcon
            />
          </Space>

          <Divider>Tabla de Proveedores</Divider>
          
          <Table 
            dataSource={dataSource} 
            columns={columns} 
            pagination={false}
            size="middle"
          />

          <Divider>Controles de Interfaz</Divider>
          
          <Tabs defaultActiveKey="1">
            <TabPane 
              tab={<span><LineChartOutlined />Gráficos</span>}
              key="1"
            >
              <Space>
                <Radio.Group defaultValue="line">
                  <Radio.Button value="line">Línea</Radio.Button>
                  <Radio.Button value="bar"><BarChartOutlined /> Barras</Radio.Button>
                  <Radio.Button value="pie"><PieChartOutlined /> Pie</Radio.Button>
                </Radio.Group>
                <Select defaultValue="day" style={{ width: 120 }}>
                  <Option value="hour">Hora</Option>
                  <Option value="day">Día</Option>
                  <Option value="week">Semana</Option>
                  <Option value="month">Mes</Option>
                </Select>
                <DatePicker />
              </Space>
            </TabPane>
            <TabPane 
              tab={<span><DatabaseOutlined />Datos</span>}
              key="2"
            >
              <Form layout="vertical">
                <Row gutter={16}>
                  <Col span={12}>
                    <Form.Item
                      label="Símbolo"
                    >
                      <Input placeholder="Ej: AAPL, MSFT" />
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item
                      label="Proveedor"
                    >
                      <Select placeholder="Seleccionar proveedor">
                        <Option value="alpha">Alpha Vantage</Option>
                        <Option value="yahoo">Yahoo Finance</Option>
                        <Option value="polygon">Polygon.io</Option>
                      </Select>
                    </Form.Item>
                  </Col>
                </Row>
                <Row>
                  <Col span={24}>
                    <Form.Item>
                      <Checkbox>Incluir datos en caché</Checkbox>
                    </Form.Item>
                  </Col>
                </Row>
                <Row>
                  <Col span={24}>
                    <Form.Item>
                      <Button type="primary">Consultar</Button>
                    </Form.Item>
                  </Col>
                </Row>
              </Form>
            </TabPane>
          </Tabs>

          <Divider>Etiquetas y Badges</Divider>
          
          <Space wrap>
            <Tag color="success">Activo</Tag>
            <Tag color="warning">Advertencia</Tag>
            <Tag color="error">Error</Tag>
            <Tag color="processing">Procesando</Tag>
            <Tag icon={<CheckCircleOutlined />} color="success">Reconciliado</Tag>
            <Badge count={5}>
              <Button>Alertas</Button>
            </Badge>
            <Badge dot>
              <Button type="primary">Notificaciones</Button>
            </Badge>
          </Space>

          <Divider>Botones y Acciones</Divider>
          
          <Space wrap>
            <Button type="primary">Principal</Button>
            <Button type="default">Predeterminado</Button>
            <Button type="dashed">Discontinuo</Button>
            <Button type="link">Enlace</Button>
            <Button type="primary" danger>Peligro</Button>
            <Button type="primary" icon={<InfoCircleOutlined />}>Con Icono</Button>
          </Space>
        </Space>
      </Card>
    </div>
  );
};

export default ThemeExample;
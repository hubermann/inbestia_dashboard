import React, { useState } from 'react';
import { 
  Card, 
  Row, 
  Col, 
  Typography, 
  Statistic, 
  Progress, 
  Space, 
  Divider, 
  Table, 
  Tag,
  Badge,
  Tabs,
  Radio,
  DatePicker,
  Button,
  Alert,
  Spin
} from 'antd';
import {
  ArrowUpOutlined,
  ArrowDownOutlined,
  CheckCircleOutlined,
  ExclamationCircleOutlined,
  CloseCircleOutlined,
  LineChartOutlined,
  BarChartOutlined,
  PieChartOutlined,
  SyncOutlined,
  DashboardOutlined,
  DatabaseOutlined,
  ApiOutlined
} from '@ant-design/icons';

import { useGetSystemMetricsQuery, useGetProviderStatusQuery } from '../../store/services/metrics';
import { mockSystemMetrics, mockProviderStatus } from '../../store/mockData';

const { Title, Text, Paragraph } = Typography;
const { TabPane } = Tabs;
const { RangePicker } = DatePicker;

const Dashboard = () => {
  const [timeRange, setTimeRange] = useState('day');
  
  // Obtener datos de la API
  const { 
    data: metricsData, 
    isLoading: metricsLoading, 
    isError: metricsError 
  } = useGetSystemMetricsQuery();
  
  const { 
    data: providersData, 
    isLoading: providersLoading, 
    isError: providersError 
  } = useGetProviderStatusQuery();
  
  // Usar datos mock si la API falla
  const metrics = metricsError ? mockSystemMetrics : metricsData || mockSystemMetrics;
  const providerData = providersError ? mockProviderStatus : providersData || mockProviderStatus;

  // Datos de ejemplo para la tabla de alertas recientes
  const alertsData = [
    {
      key: '1',
      timestamp: '2023-04-15 14:32',
      type: 'error',
      message: 'Polygon.io API no disponible',
      status: 'active'
    },
    {
      key: '2',
      timestamp: '2023-04-15 12:18',
      type: 'warning',
      message: 'Yahoo Finance API cerca del límite diario (70%)',
      status: 'active'
    },
    {
      key: '3',
      timestamp: '2023-04-15 10:45',
      type: 'success',
      message: 'Reconciliación de datos completada para AAPL, MSFT, GOOG',
      status: 'resolved'
    },
    {
      key: '4',
      timestamp: '2023-04-15 09:20',
      type: 'info',
      message: 'Actualización de caché programada para datos históricos',
      status: 'info'
    }
  ];

  // Columnas para la tabla de proveedores
  const providerColumns = [
    {
      title: 'Proveedor',
      dataIndex: 'name',
      key: 'name',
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
      title: 'Uptime',
      dataIndex: 'uptime',
      key: 'uptime',
      render: (uptime) => (
        uptime > 0 ? `${uptime}%` : 'N/A'
      ),
    },
    {
      title: 'Latencia',
      dataIndex: 'latency',
      key: 'latency',
      render: (latency) => (
        latency > 0 ? `${latency} ms` : 'N/A'
      ),
    },
    {
      title: 'Tasa de Éxito',
      dataIndex: 'successRate',
      key: 'successRate',
      render: (rate) => (
        rate > 0 ? `${rate}%` : 'N/A'
      ),
    },
    {
      title: 'Uso API',
      key: 'usage',
      render: (_, record) => (
        record.requests > 0 ? (
          <Space direction="vertical" style={{ width: '100%' }}>
            <Text>{record.requests} / {record.limit}</Text>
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
          </Space>
        ) : (
          'N/A'
        )
      ),
    },
  ];

  // Columnas para la tabla de alertas
  const alertColumns = [
    {
      title: 'Hora',
      dataIndex: 'timestamp',
      key: 'timestamp',
    },
    {
      title: 'Tipo',
      dataIndex: 'type',
      key: 'type',
      render: (type) => {
        if (type === 'error') {
          return <Tag color="error" icon={<CloseCircleOutlined />}>Error</Tag>;
        } else if (type === 'warning') {
          return <Tag color="warning" icon={<ExclamationCircleOutlined />}>Advertencia</Tag>;
        } else if (type === 'success') {
          return <Tag color="success" icon={<CheckCircleOutlined />}>Éxito</Tag>;
        }
        return <Tag color="processing" icon={<SyncOutlined spin />}>Info</Tag>;
      },
    },
    {
      title: 'Mensaje',
      dataIndex: 'message',
      key: 'message',
    },
    {
      title: 'Estado',
      dataIndex: 'status',
      key: 'status',
      render: (status) => {
        if (status === 'active') {
          return <Badge status="processing" text="Activo" />;
        } else if (status === 'resolved') {
          return <Badge status="success" text="Resuelto" />;
        }
        return <Badge status="default" text="Info" />;
      },
    },
  ];

  // Renderizar una tarjeta de métrica
  const renderMetricCard = (metric) => {
    const {
      name,
      value,
      unit,
      description,
      trend,
      previousValue
    } = metric;

    // Determinar color basado en el nombre de la métrica y su valor
    let color = '#1890ff'; // Default blue
    let status = 'normal';
    let icon = <DashboardOutlined />;
    
    if (name.includes('Proveedores')) {
      icon = <ApiOutlined />;
      if (value <= 1) {
        color = '#f5222d'; // Red for critical
        status = 'exception';
      } else if (value <= 2) {
        color = '#faad14'; // Yellow for warning
        status = 'warning';
      } else {
        color = '#52c41a'; // Green for good
        status = 'success';
      }
    } else if (name.includes('CPU') || name.includes('Memory')) {
      icon = <DatabaseOutlined />;
      if (value >= 90) {
        color = '#f5222d';
        status = 'exception';
      } else if (value >= 70) {
        color = '#faad14';
        status = 'warning';
      } else {
        color = '#52c41a';
        status = 'success';
      }
    } else if (name.includes('Cache')) {
      icon = <DatabaseOutlined />;
      if (value <= 50) {
        color = '#f5222d';
        status = 'exception';
      } else if (value <= 75) {
        color = '#faad14';
        status = 'warning';
      } else {
        color = '#52c41a';
        status = 'success';
      }
    }

    // Determinar el ícono de tendencia
    let trendIcon = null;
    let trendColor = '';
    
    if (trend === 'up') {
      trendIcon = <ArrowUpOutlined />;
      trendColor = (name.includes('CPU') || name.includes('Memory')) ? '#f5222d' : '#52c41a';
    } else if (trend === 'down') {
      trendIcon = <ArrowDownOutlined />;
      trendColor = (name.includes('CPU') || name.includes('Memory')) ? '#52c41a' : '#f5222d';
    }

    return (
      <Card>
        <Statistic
          title={
            <Space>
              {icon && <span style={{ color }}>{icon}</span>}
              <span>{name}</span>
            </Space>
          }
          value={value}
          suffix={unit}
          valueStyle={{ color }}
        />
        <Progress
          percent={name.includes('Cache') ? value : (name.includes('Proveedores') ? value / 3 * 100 : value)}
          status={status}
        />
        {trend !== 'stable' && previousValue && (
          <div style={{ marginTop: 8, fontSize: 12, color: trendColor }}>
            {trendIcon} vs anterior: {previousValue}
          </div>
        )}
      </Card>
    );
  };

  // Mostrar spinner mientras se cargan los datos
  if ((metricsLoading || providersLoading) && !(metrics && providerData)) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div>
      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        <Space style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
          <Title level={2}>Dashboard Multi-Provider</Title>
          <Space>
            <Radio.Group value={timeRange} onChange={(e) => setTimeRange(e.target.value)}>
              <Radio.Button value="hour">Hora</Radio.Button>
              <Radio.Button value="day">Día</Radio.Button>
              <Radio.Button value="week">Semana</Radio.Button>
              <Radio.Button value="month">Mes</Radio.Button>
            </Radio.Group>
            <RangePicker />
            <Button type="primary" icon={<SyncOutlined />}>Actualizar</Button>
          </Space>
        </Space>

        {providersError || metricsError ? (
          <Alert
            message="Error de conexión"
            description="No se pudieron cargar algunos datos del sistema. Se están mostrando datos de muestra."
            type="error"
            showIcon
            action={
              <Button size="small" type="primary">
                Reintentar
              </Button>
            }
          />
        ) : (
          providerData.some(p => p.status === 'inactive') && (
            <Alert
              message="Estado del Sistema"
              description="Polygon.io API no está disponible actualmente. Se está utilizando caché para las solicitudes a este proveedor."
              type="warning"
              showIcon
              action={
                <Button size="small" danger>
                  Ver Detalles
                </Button>
              }
            />
          )
        )}

        <Row gutter={[16, 16]}>
          {metrics.map((metric, index) => (
            <Col key={index} xs={24} sm={12} md={6}>
              {renderMetricCard(metric)}
            </Col>
          ))}
        </Row>

        <Divider orientation="left">Estado de Proveedores</Divider>

        <Tabs defaultActiveKey="providers">
          <TabPane 
            tab={<span><ApiOutlined />Proveedores</span>} 
            key="providers"
          >
            <Card>
              <Table 
                columns={providerColumns} 
                dataSource={providerData} 
                pagination={false} 
                size="middle"
                loading={providersLoading}
              />
            </Card>
          </TabPane>
          <TabPane 
            tab={<span><ExclamationCircleOutlined />Alertas Recientes</span>} 
            key="alerts"
          >
            <Card>
              <Table 
                columns={alertColumns} 
                dataSource={alertsData} 
                pagination={false} 
                size="middle"
              />
            </Card>
          </TabPane>
          <TabPane 
            tab={<span><LineChartOutlined />Gráficos</span>} 
            key="charts"
          >
            <Card>
              <Paragraph>
                Aquí se mostrarán gráficos de rendimiento y métricas clave para los proveedores.
                Se pueden incluir gráficos de latencia, tasas de error, uso de API, etc.
              </Paragraph>
              <Space>
                <Button icon={<LineChartOutlined />}>Latencia</Button>
                <Button icon={<BarChartOutlined />}>Uso de API</Button>
                <Button icon={<PieChartOutlined />}>Distribución</Button>
              </Space>
            </Card>
          </TabPane>
        </Tabs>
      </Space>
    </div>
  );
};

export default Dashboard;
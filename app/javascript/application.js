// Entry point for the build script in your package.json
import "@hotwired/turbo-rails"
import "./controllers"
import "./provider_card_mounter"
// Importar directamente los componentes
import AssetAnalysis from './components/AssetAnalysis'
import SystemMonitoring from './components/SystemMonitoring'
import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import { ConfigProvider, Layout, Menu, Switch, theme, Button, Dropdown, Avatar, Space, Divider, Row, Col, Card, Statistic, Progress, Table, Tabs, Badge, Typography, Tag } from 'antd';
import { 
  HomeOutlined, 
  LineChartOutlined, 
  SettingOutlined,
  BellOutlined,
  UserOutlined,
  LogoutOutlined,
  AppstoreOutlined,
  DatabaseOutlined,
  BarChartOutlined,
  CloudSyncOutlined,
  BulbOutlined,
  BulbFilled,
  ArrowUpOutlined, 
  ArrowDownOutlined,
  DollarOutlined,
  TeamOutlined,
  CheckCircleOutlined,
  WarningOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  StockOutlined,
  ApiOutlined,
  AreaChartOutlined,
  HistoryOutlined,
  DashboardOutlined,
  FileSearchOutlined,
  AlertOutlined,
  SearchOutlined,
  SyncOutlined,
  QuestionCircleOutlined,
  SwapOutlined,
  DesktopOutlined
} from '@ant-design/icons';

const { Header, Content, Footer, Sider } = Layout;
const { defaultAlgorithm, darkAlgorithm } = theme;
const { TabPane } = Tabs;
const { Title, Text } = Typography;

// Hook para gestionar el tema y guardarlo en localStorage
const useTheme = () => {
  // Verificar si hay un tema guardado, por defecto usar tema claro
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const savedTheme = localStorage.getItem('inbestia-theme');
    return savedTheme === 'dark';
  });

  // Guardar el cambio de tema en localStorage
  useEffect(() => {
    localStorage.setItem('inbestia-theme', isDarkMode ? 'dark' : 'light');
    
    // Actualizar el color de fondo del body según el tema
    document.body.style.backgroundColor = isDarkMode ? '#161616' : '#f5f5f5';
    // Añadir/quitar una clase para poder aplicar estilos CSS
    if (isDarkMode) {
      document.body.classList.add('dark-theme');
    } else {
      document.body.classList.remove('dark-theme');
    }
  }, [isDarkMode]);

  return {
    isDarkMode,
    toggleTheme: () => setIsDarkMode(!isDarkMode)
  };
};

// Componente para el logo de inBestia con animación y estilo mejorado
const Logo = ({ collapsed, isDarkMode }) => (
  <div className="logo-container" style={{ 
    padding: collapsed ? '8px 8px' : '16px 24px',
    overflow: 'hidden',
    transition: 'all 0.3s',
    textAlign: 'center',
    height: '64px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: collapsed ? 'center' : 'flex-start',
    backgroundColor: isDarkMode ? '#161616' : '#001529'
  }}>
    <div style={{ 
      display: 'inline-flex',
      alignItems: 'center' 
    }}>
      {/* Ícono de gráfico como parte del logo */}
      <div style={{ 
        backgroundColor: '#1677ff',
        color: 'white',
        borderRadius: '50%',
        width: '28px',
        height: '28px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}>
        <StockOutlined />
      </div>
      
      {/* Texto del logo que aparece/desaparece según si está colapsado */}
      {!collapsed && (
        <div style={{
          marginLeft: '12px',
          fontSize: '18px',
          fontWeight: 'bold',
          color: 'white',
          letterSpacing: '0.5px',
          textTransform: 'uppercase'
        }}>
          inBestia
        </div>
      )}
    </div>
  </div>
);

// Componente de menú de notificaciones mejorado con badge
const NotificationsMenu = () => {
  const notificationsItems = [
    {
      key: '1',
      label: 'Alpha Vantage API límite de cuota alcanzado',
      icon: <AlertOutlined style={{ color: '#ff4d4f' }} />,
      description: 'Hace 5 minutos'
    },
    {
      key: '2',
      label: 'Yahoo Finance operando en modo degradado',
      icon: <WarningOutlined style={{ color: '#faad14' }} />,
      description: 'Hace 20 minutos'
    },
    {
      key: '3',
      label: 'Nueva actualización de datos completada',
      icon: <CheckCircleOutlined style={{ color: '#52c41a' }} />,
      description: 'Hace 1 hora'
    }
  ];

  const notificationsMenu = {
    items: notificationsItems.map(notification => ({
      key: notification.key,
      label: (
        <div>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            {notification.icon}
            <span style={{ marginLeft: 8 }}>{notification.label}</span>
          </div>
          <div style={{ fontSize: '12px', color: '#8c8c8c', marginTop: 4, marginLeft: 24 }}>
            {notification.description}
          </div>
        </div>
      )
    })),
    footer: {
      label: (
        <div style={{ textAlign: 'center', padding: '8px 0' }}>
          Ver todas las notificaciones
        </div>
      )
    }
  };

  return (
    <Dropdown menu={notificationsMenu} placement="bottomRight" arrow trigger={['click']}>
      <Badge count={3} size="small">
        <Button type="text" icon={<BellOutlined style={{ fontSize: '16px', color: 'white' }} />} />
      </Badge>
    </Dropdown>
  );
};

// Componente de perfil del usuario mejorado
const UserProfile = () => {
  const items = [
    {
      key: '1',
      label: (
        <div style={{ padding: '4px 0' }}>
          <div style={{ fontWeight: 'bold' }}>Admin</div>
          <div style={{ fontSize: '12px', color: '#8c8c8c' }}>Administrador</div>
        </div>
      ),
      icon: null,
    },
    {
      type: 'divider',
    },
    {
      key: '2',
      label: 'Mi Perfil',
      icon: <UserOutlined />,
    },
    {
      key: '3',
      label: 'Configuración',
      icon: <SettingOutlined />,
    },
    {
      key: '4',
      label: 'Ayuda',
      icon: <QuestionCircleOutlined />,
    },
    {
      type: 'divider',
    },
    {
      key: '5',
      label: 'Cerrar Sesión',
      icon: <LogoutOutlined />,
      danger: true,
    },
  ];

  return (
    <Dropdown menu={{ items }} placement="bottomRight" arrow trigger={['click']}>
      <div style={{ 
        display: 'flex', 
        alignItems: 'center', 
        cursor: 'pointer',
        padding: '0 8px',
        color: 'white'
      }}>
        <Avatar 
          size="small" 
          icon={<UserOutlined />} 
          style={{ backgroundColor: '#1677ff' }} 
        />
        <span style={{ marginLeft: 8 }}>Admin</span>
      </div>
    </Dropdown>
  );
};

// Componente de sección de contenido mejorado con opciones de sombra y bordes
const ContentSection = ({ title, subtitle, children, extra }) => {
  const {
    token: { colorBgContainer, borderRadiusLG, boxShadow },
  } = theme.useToken();

  return (
    <div
      style={{
        padding: 24,
        minHeight: 360,
        background: colorBgContainer,
        borderRadius: borderRadiusLG,
        marginBottom: 24,
        boxShadow: 'rgba(0, 0, 0, 0.05) 0px 1px 2px 0px',
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <div>
          <Title level={4} style={{ marginBottom: 0 }}>{title}</Title>
          {subtitle && <Text type="secondary">{subtitle}</Text>}
        </div>
        {extra && <div>{extra}</div>}
      </div>
      <div>
        {children}
      </div>
    </div>
  );
};

// Componente de Dashboard de Análisis mejorado con datos más realistas
const DashboardAnalysis = ({ isDarkMode }) => {
  // Datos simulados para la tabla
  const tableColumns = [
    { 
      title: 'Rank', 
      dataIndex: 'rank', 
      key: 'rank',
      width: 80,
      render: (rank) => (
        <div style={{ 
          backgroundColor: rank <= 3 ? '#f6ffed' : undefined,
          border: rank <= 3 ? '1px solid #b7eb8f' : undefined,
          color: rank <= 3 ? '#52c41a' : undefined,
          borderRadius: '20px',
          width: '30px',
          height: '30px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontWeight: 'bold',
        }}>
          {rank}
        </div>
      )
    },
    { 
      title: 'Symbol', 
      dataIndex: 'symbol', 
      key: 'symbol',
      render: (text) => <Text strong>{text}</Text>
    },
    { 
      title: 'Score', 
      dataIndex: 'score', 
      key: 'score', 
      sorter: (a, b) => a.score - b.score,
      render: (score) => (
        <Progress 
          percent={score} 
          strokeColor={score > 80 ? '#52c41a' : score > 70 ? '#1677ff' : '#faad14'} 
          size="small" 
          format={(percent) => `${percent}%`}
        />
      )
    },
    { 
      title: 'Change', 
      dataIndex: 'change', 
      key: 'change',
      align: 'right',
      render: (change, record) => {
        const isPositive = change > 0;
        return (
          <Text style={{ 
            color: isPositive ? '#52c41a' : '#ff4d4f',
            fontWeight: 'bold'
          }}>
            {isPositive ? '+' : ''}{change}%
          </Text>
        );
      }
    },
    {
      title: 'Action',
      key: 'action',
      width: 120,
      render: (_, record) => (
        <Space size="small">
          <Button type="text" icon={<SearchOutlined />} size="small" />
          <Button type="text" icon={<BarChartOutlined />} size="small" />
        </Space>
      ),
    }
  ];

  const tableData = [
    { key: 1, rank: 1, symbol: 'AAPL', score: 92, change: 2.3 },
    { key: 2, rank: 2, symbol: 'MSFT', score: 87, change: 1.8 },
    { key: 3, rank: 3, symbol: 'AMZN', score: 78, change: -0.5 },
    { key: 4, rank: 4, symbol: 'GOOGL', score: 76, change: 3.1 },
    { key: 5, rank: 5, symbol: 'TSLA', score: 71, change: -1.2 },
  ];

  const {
    token: { colorBgContainer, colorTextSecondary, colorBgLayout },
  } = theme.useToken();
  
  return (
    <>
      <Row gutter={[24, 24]}>
        <Col xs={24} sm={12} lg={6}>
          <Card hoverable>
            <Statistic 
              title="Assets Monitored" 
              value={512}
              precision={0}
              valueStyle={{ color: '#1677ff' }}
              prefix={<StockOutlined />}
              suffix=""
            />
            <div style={{ color: colorTextSecondary, fontSize: '12px', marginTop: '8px' }}>
              <span style={{ color: '#52c41a' }}><ArrowUpOutlined /> 12%</span> vs last month
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card hoverable>
            <Statistic 
              title="API Requests" 
              value={24893}
              precision={0} 
              valueStyle={{ color: '#1677ff' }}
              prefix={<ApiOutlined />}
            />
            <div style={{ color: colorTextSecondary, fontSize: '12px', marginTop: '8px' }}>
              Today's usage
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card hoverable>
            <Statistic 
              title="Error Rate" 
              value={0.31}
              precision={2} 
              valueStyle={{ color: '#52c41a' }}
              prefix={<ArrowDownOutlined />}
              suffix="%"
            />
            <div style={{ color: colorTextSecondary, fontSize: '12px', marginTop: '8px' }}>
              <span style={{ color: '#52c41a' }}><ArrowDownOutlined /> 1.2%</span> improvement
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card hoverable>
            <Statistic 
              title="Avg Response Time" 
              value={243}
              precision={0} 
              valueStyle={{ color: '#1677ff' }}
              prefix={<SyncOutlined />}
              suffix="ms"
            />
            <div style={{ color: colorTextSecondary, fontSize: '12px', marginTop: '8px' }}>
              <span style={{ color: '#52c41a' }}><ArrowDownOutlined /> 18ms</span> since yesterday
            </div>
          </Card>
        </Col>
      </Row>
      
      <Row gutter={[24, 24]} style={{ marginTop: 24 }}>
        <Col span={24} lg={16}>
          <ContentSection 
            title="API Usage Trends" 
            subtitle="Solicitudes por proveedor en el tiempo"
            extra={
              <Button type="primary" icon={<DownloadOutlined />} size="small">
                Export
              </Button>
            }
          >
            <Tabs defaultActiveKey="1">
              <TabPane tab="Daily" key="1">
                <div style={{ 
                  height: 300, 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  background: isDarkMode ? 'rgba(255,255,255,0.04)' : '#f0f2f5',
                  borderRadius: '6px'
                }}>
                  [Gráfico de tendencia diaria]
                </div>
              </TabPane>
              <TabPane tab="Weekly" key="2">
                <div style={{ 
                  height: 300, 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  background: isDarkMode ? 'rgba(255,255,255,0.04)' : '#f0f2f5',
                  borderRadius: '6px'
                }}>
                  [Gráfico de tendencia semanal]
                </div>
              </TabPane>
              <TabPane tab="Monthly" key="3">
                <div style={{ 
                  height: 300, 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  background: isDarkMode ? 'rgba(255,255,255,0.04)' : '#f0f2f5',
                  borderRadius: '6px'
                }}>
                  [Gráfico de tendencia mensual]
                </div>
              </TabPane>
            </Tabs>
          </ContentSection>
        </Col>
        <Col span={24} lg={8}>
          <ContentSection 
            title="Provider Status" 
            subtitle="Estado actual y cuotas de API"
          >
            <div style={{ padding: 8 }}>
              <div style={{ marginBottom: 24 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <span><b>Alpha Vantage</b></span>
                  <Tag color="success" icon={<CheckCircleOutlined />}>Operativo</Tag>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: 4 }}>
                  <span>Uso: 7,813 / 10,000</span>
                  <span>78%</span>
                </div>
                <Progress percent={78} status="active" size="small" />
              </div>
              <div style={{ marginBottom: 24 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <span><b>Yahoo Finance</b></span>
                  <Tag color="warning" icon={<WarningOutlined />}>Degradado</Tag>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: 4 }}>
                  <span>Uso: 4,456 / 10,000</span>
                  <span>45%</span>
                </div>
                <Progress percent={45} status="active" strokeColor="#faad14" size="small" />
              </div>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <span><b>Polygon.io</b></span>
                  <Tag color="success" icon={<CheckCircleOutlined />}>Operativo</Tag>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: 4 }}>
                  <span>Uso: 9,234 / 10,000</span>
                  <span>92%</span>
                </div>
                <Progress percent={92} status="active" size="small" />
              </div>
            </div>
          </ContentSection>
        </Col>
      </Row>
      
      <Row gutter={[24, 24]} style={{ marginTop: 24 }}>
        <Col span={24}>
          <ContentSection 
            title="Top Performing Assets" 
            subtitle="Assets con mejor puntuación según el algoritmo inBestia"
            extra={
              <Space>
                <Button type="text" icon={<ReloadOutlined />} />
                <Button>View All</Button>
              </Space>
            }
          >
            <Table 
              columns={tableColumns} 
              dataSource={tableData} 
              pagination={false}
              style={{ overflowX: 'auto' }}
            />
          </ContentSection>
        </Col>
      </Row>
    </>
  );
};

// Componente DownloadOutlined para el botón de exportar
const DownloadOutlined = () => (
  <svg viewBox="64 64 896 896" focusable="false" data-icon="download" width="1em" height="1em" fill="currentColor" aria-hidden="true">
    <path d="M505.7 661a8 8 0 0012.6 0l112-141.7c4.1-5.2.4-12.9-6.3-12.9h-74.1V168c0-4.4-3.6-8-8-8h-60c-4.4 0-8 3.6-8 8v338.3H400c-6.7 0-10.4 7.7-6.3 12.9l112 141.8zM878 626h-60c-4.4 0-8 3.6-8 8v154H214V634c0-4.4-3.6-8-8-8h-60c-4.4 0-8 3.6-8 8v198c0 17.7 14.3 32 32 32h684c17.7 0 32-14.3 32-32V634c0-4.4-3.6-8-8-8z"></path>
  </svg>
);

// Componente ReloadOutlined para el botón de recargar
const ReloadOutlined = () => (
  <svg viewBox="64 64 896 896" focusable="false" data-icon="reload" width="1em" height="1em" fill="currentColor" aria-hidden="true">
    <path d="M909.1 209.3l-56.4 44.1C775.8 155.1 656.2 92 521.9 92 290 92 102.3 279.5 102 511.5 101.7 743.7 289.8 932 521.9 932c181.3 0 335.8-115 394.6-276.1 1.5-4.2-.7-8.9-4.9-10.3l-56.7-19.5a8 8 0 00-10.1 4.8c-1.8 5-3.8 10-5.9 14.9-17.3 41-42.1 77.8-73.7 109.4A344.77 344.77 0 01655.9 829c-42.3 17.9-87.4 27-133.8 27-46.5 0-91.5-9.1-133.8-27A341.5 341.5 0 01279 755.2a342.16 342.16 0 01-73.7-109.4c-17.9-42.4-27-87.4-27-133.9s9.1-91.5 27-133.9c17.3-41 42.1-77.8 73.7-109.4 31.6-31.6 68.4-56.4 109.3-73.8 42.3-17.9 87.4-27 133.8-27 46.5 0 91.5 9.1 133.8 27a341.5 341.5 0 01109.3 73.8c9.9 9.9 19.2 20.4 27.8 31.4l-60.2 47a8 8 0 003 14.1l175.6 43c5 1.2 9.9-2.6 9.9-7.7l.8-180.9c-.1-6.6-7.8-10.3-13-6.2z"></path>
  </svg>
);

// Componente de Estado del Sistema (mejorado)
const SystemStatusDashboard = ({ isDarkMode }) => {
  const providerData = [
    { 
      name: 'Alpha Vantage', 
      status: 'operativo', 
      usage: 78, 
      statusColor: 'green',
      tag: 'success',
      description: 'Funcionando normalmente',
      responseTime: '215ms',
      errorRate: '0.21%',
      lastUpdate: '1 minuto atrás'
    },
    { 
      name: 'Yahoo Finance', 
      status: 'degradado', 
      usage: 45, 
      statusColor: 'orange',
      tag: 'warning',
      description: 'Latencia elevada detectada',
      responseTime: '435ms',
      errorRate: '2.5%',
      lastUpdate: '3 minutos atrás'
    },
    { 
      name: 'Polygon.io', 
      status: 'operativo', 
      usage: 92, 
      statusColor: 'green',
      tag: 'success',
      description: 'Funcionando normalmente',
      responseTime: '178ms',
      errorRate: '0.1%',
      lastUpdate: '2 minutos atrás'
    }
  ];
  
  return (
    <Row gutter={[24, 24]}>
      {providerData.map((provider) => (
        <Col key={provider.name} xs={24} md={8}>
          <Card 
            title={
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>{provider.name}</span>
                <Tag color={provider.tag} icon={provider.status === 'operativo' ? <CheckCircleOutlined /> : <WarningOutlined />}>
                  {provider.status === 'operativo' ? 'Operativo' : 'Degradado'}
                </Tag>
              </div>
            }
            hoverable
          >
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: '12px', color: '#8c8c8c', marginBottom: 4 }}>
                {provider.description}
              </div>
            </div>
            
            <div style={{ marginBottom: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                <span>Uso de API</span>
                <span>{provider.usage}%</span>
              </div>
              <Progress 
                percent={provider.usage} 
                size="small" 
                status={provider.usage > 90 ? "exception" : "active"}
                strokeColor={provider.usage > 90 ? "#ff4d4f" : provider.usage > 70 ? "#faad14" : "#52c41a"}
              />
            </div>
            
            <Row gutter={[16, 16]}>
              <Col span={8}>
                <Statistic 
                  title="Tiempo resp." 
                  value={provider.responseTime} 
                  valueStyle={{ fontSize: '14px' }}
                />
              </Col>
              <Col span={8}>
                <Statistic 
                  title="Error rate" 
                  value={provider.errorRate} 
                  valueStyle={{ fontSize: '14px' }}
                />
              </Col>
              <Col span={8}>
                <Statistic 
                  title="Actualizado" 
                  value={provider.lastUpdate} 
                  valueStyle={{ fontSize: '14px' }}
                />
              </Col>
            </Row>
          </Card>
        </Col>
      ))}
      
      <Col span={24}>
        <ContentSection 
          title="Historial de disponibilidad" 
          subtitle="Últimas 24 horas"
        >
          <div style={{ 
            height: 300, 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center', 
            background: isDarkMode ? 'rgba(255,255,255,0.04)' : '#f0f2f5',
            borderRadius: '6px'
          }}>
            [Gráfico de disponibilidad]
          </div>
        </ContentSection>
      </Col>
    </Row>
  );
};

// Componente de Análisis de Calidad de Datos (mejorado)
const DataQualityDashboard = ({ isDarkMode }) => {
  const datasetOptions = [
    { label: 'AAPL', value: 'aapl' },
    { label: 'MSFT', value: 'msft' },
    { label: 'GOOGL', value: 'googl' },
    { label: 'AMZN', value: 'amzn' },
  ];
  
  const timeRangeOptions = [
    { label: 'Último día', value: '1d' },
    { label: 'Última semana', value: '1w' },
    { label: 'Último mes', value: '1m' },
    { label: 'Último trimestre', value: '3m' },
  ];
  
  return (
    <>
      <Row gutter={[24, 24]}>
        <Col span={24}>
          <ContentSection 
            title="Comparativa entre proveedores" 
            subtitle="Análisis de discrepancias en datos de precio"
            extra={
              <Space>
                <Select 
                  defaultValue="aapl"
                  options={datasetOptions}
                  style={{ width: 120 }}
                />
                <Select 
                  defaultValue="1w"
                  options={timeRangeOptions}
                  style={{ width: 120 }}
                />
                <Button type="primary">Actualizar</Button>
              </Space>
            }
          >
            <div style={{ 
              height: 400, 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center', 
              background: isDarkMode ? 'rgba(255,255,255,0.04)' : '#f0f2f5',
              borderRadius: '6px'
            }}>
              [Gráfico Comparativo de Precios]
            </div>
          </ContentSection>
        </Col>
      </Row>
      
      <Row gutter={[24, 24]} style={{ marginTop: 24 }}>
        <Col span={12}>
          <ContentSection title="Estadísticas de Discrepancia" subtitle="Desviación por proveedor">
            <div style={{ 
              height: 300, 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center', 
              background: isDarkMode ? 'rgba(255,255,255,0.04)' : '#f0f2f5',
              borderRadius: '6px'
            }}>
              [Gráfico de Estadísticas]
            </div>
          </ContentSection>
        </Col>
        <Col span={12}>
          <ContentSection title="Detección de Outliers" subtitle="Valores atípicos identificados">
            <div style={{ 
              height: 300, 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center', 
              background: isDarkMode ? 'rgba(255,255,255,0.04)' : '#f0f2f5',
              borderRadius: '6px'
            }}>
              [Gráfico de Outliers]
            </div>
          </ContentSection>
        </Col>
      </Row>
    </>
  );
};

// Componente Select para los filtros
const Select = ({ options, defaultValue, style }) => {
  return (
    <div style={{ ...style, display: 'inline-block' }}>
      <select 
        defaultValue={defaultValue} 
        style={{ 
          padding: '4px 11px',
          borderRadius: '6px',
          border: '1px solid #d9d9d9',
          width: '100%'
        }}
      >
        {options.map(option => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
};

// Componente principal
const App = () => {
  const [collapsed, setCollapsed] = React.useState(false);
  // Inicializar la pestaña activa basándonos en la ruta actual
  const [activeTab, setActiveTab] = React.useState(() => {
    const path = window.location.pathname;
    if (path.startsWith('/analysis')) return '/analysis';
    if (path === '/') return '/dashboard';
    return path;
  });
  const { isDarkMode, toggleTheme } = useTheme();
  
  const items = [
    {
      key: '/dashboard',
      icon: <DashboardOutlined />,
      label: 'Inicio/Resumen',
    },
    {
      key: '/analysis',
      icon: <StockOutlined />,
      label: 'Análisis de Activos',
    },
    {
      key: '/compare',
      icon: <SwapOutlined />,
      label: 'Comparador de Activos',
    },
    {
      key: '/historical',
      icon: <HistoryOutlined />,
      label: 'Datos Históricos',
    },
    {
      key: '/indicators',
      icon: <BarChartOutlined />,
      label: 'Indicadores Técnicos',
    },
    {
      key: '/monitoring',
      icon: <DesktopOutlined />,
      label: 'Monitoreo del Sistema',
    },
    {
      key: '/settings',
      icon: <SettingOutlined />,
      label: 'Configuración',
    },
  ];

  // Renderizar el contenido según la pestaña activa
  const renderContent = () => {
    // Comprobar la URL actual para determinar si estamos en la página de análisis
    const isAnalysisPath = window.location.pathname.startsWith('/analysis');
    
    // Si estamos en la ruta de análisis, activar la pestaña correspondiente
    if (isAnalysisPath && activeTab !== '/analysis') {
      setActiveTab('/analysis');
    }
    
    switch (activeTab) {
      case '/dashboard':
        return <DashboardAnalysis isDarkMode={isDarkMode} />;
      case '/analysis':
        // Montar el componente AssetAnalysis directamente aquí
        return <AssetAnalysis />;
      case '/compare':
        return <div>Comparador de Activos</div>;
      case '/historical':
        return <div>Datos Históricos</div>;
      case '/indicators':
        return <div>Indicadores Técnicos</div>;
      case '/monitoring':
        return <SystemMonitoring />; // Usar el componente actualizado
      case '/settings':
        return <div>Configuración</div>;
      default:
        return <DashboardAnalysis isDarkMode={isDarkMode} />;
    }
  };

  // Títulos según la pestaña activa
  const getContentTitle = () => {
    switch (activeTab) {
      case '/dashboard':
        return 'Inicio/Resumen';
      case '/analysis':
        return 'Análisis de Activos';
      case '/compare':
        return 'Comparador de Activos';
      case '/historical':
        return 'Datos Históricos';
      case '/indicators':
        return 'Indicadores Técnicos';
      case '/monitoring':
        return 'Monitoreo del Sistema';
      case '/settings':
        return 'Configuración';
      default:
        return 'Inicio/Resumen';
    }
  };

  // Obtenemos los colores del tema actual
  const {
    token: { colorBgContainer, colorBgLayout },
  } = theme.useToken();

  return (
    <ConfigProvider
      theme={{
        algorithm: isDarkMode ? darkAlgorithm : defaultAlgorithm,
        token: {
          colorPrimary: '#1677ff',
          borderRadius: 6,
        },
      }}
    >
      <Layout style={{ minHeight: '100vh', background: 'transparent' }}>
        <Sider 
          trigger={null} 
          collapsible 
          collapsed={collapsed}
          width={256}
          style={{
            overflow: 'auto',
            height: '100vh',
            position: 'fixed',
            left: 0,
            top: 0,
            bottom: 0,
            zIndex: 10,
            boxShadow: '2px 0 8px 0 rgba(29, 35, 41, 0.05)',
          }}
        >
          <Logo collapsed={collapsed} isDarkMode={isDarkMode} />
          <Menu
            theme="dark"
            defaultSelectedKeys={['/dashboard']}
            mode="inline"
            items={items}
            onSelect={({ key }) => setActiveTab(key)}
          />
        </Sider>
        <Layout style={{ marginLeft: collapsed ? 80 : 256, transition: 'all 0.2s', background: 'transparent' }}>
          <Header style={{ 
            padding: '0 16px', 
            background: isDarkMode ? '#161616' : colorBgContainer,
            boxShadow: '0 1px 4px rgba(0, 21, 41, 0.08)',
            position: 'sticky',
            top: 0,
            zIndex: 9,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <Button
                type="text"
                icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
                onClick={() => setCollapsed(!collapsed)}
                style={{
                  fontSize: '16px',
                  width: 48,
                  height: 48,
                  color: isDarkMode ? 'white' : undefined,
                }}
              />
              <span style={{ 
                marginLeft: 12,
                fontSize: '16px',
                fontWeight: 'bold',
                color: isDarkMode ? 'white' : undefined
              }}>
                {getContentTitle()}
              </span>
            </div>
            <Space>
              <ThemeSwitch isDarkMode={isDarkMode} toggleTheme={toggleTheme} />
              <NotificationsMenu />
              <UserProfile />
            </Space>
          </Header>
          <Content style={{ 
            margin: '0',
            padding: '16px',
            minHeight: 'calc(100vh - 64px - 69px)', // Altura total menos header y footer
            background: isDarkMode ? '#161616' : colorBgLayout,
            flex: '1 1 auto'
          }}>
            {renderContent()}
          </Content>
          <Footer style={{ 
            textAlign: 'center',
            background: isDarkMode ? '#161616' : undefined,
            color: isDarkMode ? 'rgba(255, 255, 255, 0.65)' : undefined,
            padding: '16px 50px'
          }}>
            InBestia Dashboard ©{new Date().getFullYear()} Creado por inBestia Team
          </Footer>
        </Layout>
      </Layout>
    </ConfigProvider>
  );
};

// Componente ThemeSwitch mejorado
const ThemeSwitch = ({ isDarkMode, toggleTheme }) => (
  <Switch
    checkedChildren={<BulbFilled />}
    unCheckedChildren={<BulbOutlined />}
    checked={isDarkMode}
    onChange={toggleTheme}
    style={{ margin: '0 16px' }}
  />
);

// Función para mostrar errores en la página
const showError = (message, error = null) => {
  const container = document.getElementById('react-app');
  if (container) {
    container.innerHTML = `
      <div style="padding: 20px; border: 1px solid #ff4d4f; margin: 20px; background: #fff2f0;">
        <h2 style="color: #ff4d4f;">Error al cargar la aplicación</h2>
        <p>${message}</p>
        ${error ? `<pre style="background: #f5f5f5; padding: 10px; overflow: auto;">${error.stack || error.message}</pre>` : ''}
        <p>Revisa la consola del navegador para más detalles.</p>
      </div>
    `;
  }
};

// Función para manejar la navegación del menú
const handleMenuNavigation = (event) => {
  const target = event.target.closest('a, .ant-menu-item');
  if (target) {
    const href = target.getAttribute('href');
    const dataKey = target.getAttribute('data-key');
    
    // Para los enlaces del menú a /analysis, prevenir la navegación normal
    // y manejarla dentro del SPA de React
    if ((href === '/analysis' || dataKey === '/analysis') && 
        !window.location.pathname.startsWith('/analysis')) {
      event.preventDefault();
      setActiveTab('/analysis');
      window.history.pushState({}, '', '/analysis');
    }
  }
};

// Montar React cuando el documento esté listo
document.addEventListener('DOMContentLoaded', () => {
  console.log('DOM cargado, intentando montar React...');
  
  // Agregar manejador de eventos para la navegación
  setTimeout(() => {
    document.body.addEventListener('click', handleMenuNavigation);
  }, 500); // Darle tiempo al menú para renderizarse
  
  // Agregar listener para eventos popstate
  window.addEventListener('popstate', (event) => {
    // Actualizaciones necesarias para el estado de navegación
    if (window.location.pathname === '/analysis') {
      console.log('En página de análisis, no se montará el contenedor React principal');
      // No hacer nada si estamos en la página de análisis
      return;
    }
  });
  
  // Si estamos en la página de análisis, montar React y preparar para el componente de análisis
  const isAnalysisPage = window.location.pathname.startsWith('/analysis');
  if (isAnalysisPage) {
    console.log('En página de análisis, montando layout principal y preparando para el componente de análisis');
  }
  
  const container = document.getElementById('react-app');
  
  if (!container) {
    console.error('No se encontró el contenedor #react-app');
    showError('No se encontró el contenedor para montar React (#react-app)');
    return;
  }

  console.log('Contenedor React encontrado, montando aplicación...');
  
  try {
    const root = ReactDOM.createRoot(container);
    root.render(
      <React.StrictMode>
        <App />
      </React.StrictMode>
    );
    console.log('React montado correctamente');
  } catch (error) {
    console.error('Error al montar React:', error);
    showError('Error al montar la aplicación React', error);
  }
});

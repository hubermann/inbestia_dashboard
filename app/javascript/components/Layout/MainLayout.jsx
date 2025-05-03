import React, { useState } from 'react';
import { 
  Layout, 
  Menu, 
  theme, 
  Button, 
  Switch,
  Space,
  Avatar,
  Dropdown,
  Badge,
  Breadcrumb,
  Divider,
  Typography
} from 'antd';
import {
  DashboardOutlined,
  ApiOutlined,
  BarChartOutlined,
  MonitorOutlined,
  LineChartOutlined,
  StockOutlined,
  AreaChartOutlined,
  CompareOutlined,
  HistoryOutlined,
  FundOutlined,
  BugOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  UserOutlined,
  SettingOutlined,
  LogoutOutlined,
  BellOutlined,
  BulbOutlined,
  BulbFilled
} from '@ant-design/icons';
import { Link, useLocation } from 'react-router-dom';

const { Header, Content, Footer, Sider } = Layout;
const { Title } = Typography;

const MainLayout = ({ children, isDarkMode, onThemeChange }) => {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const {
    token: { colorBgContainer, borderRadiusLG, colorPrimary, colorTextSecondary },
  } = theme.useToken();

  // Obtener el nombre de la ruta actual para las breadcrumbs
  const getRouteTitle = (pathname) => {
    const path = pathname === '/' ? '/dashboard' : pathname;
    const route = menuItems.find(item => item.key === path);
    return route ? route.label.props.children : 'Página';
  };

  // Determinar la ruta activa para las breadcrumbs
  const activeRoute = location.pathname === '/' ? '/dashboard' : location.pathname;
  const activeRouteTitle = getRouteTitle(activeRoute);

  const menuItems = [
    {
      key: '/dashboard',
      icon: <DashboardOutlined />,
      label: <Link to="/dashboard">Inicio/Resumen</Link>,
    },
    {
      key: '/analysis',
      icon: <StockOutlined />,
      label: <Link to="/analysis">Análisis de Activos</Link>,
    },
    {
      key: '/technical-indicators',
      icon: <LineChartOutlined />,
      label: <Link to="/technical-indicators">Indicadores Técnicos</Link>,
    },
    {
      key: '/compare',
      icon: <CompareOutlined />,
      label: <Link to="/compare">Comparador de Activos</Link>,
    },
    {
      key: '/historical',
      icon: <HistoryOutlined />,
      label: <Link to="/historical">Datos Históricos</Link>,
    },
    {
      key: '/indicators',
      icon: <FundOutlined />,
      label: <Link to="/indicators">Indicadores Técnicos</Link>,
    },
    {
      key: '/monitoring',
      icon: <MonitorOutlined />,
      label: <Link to="/monitoring">Monitoreo del Sistema</Link>,
    },
    {
      key: '/settings',
      icon: <SettingOutlined />,
      label: <Link to="/settings">Configuración</Link>,
    },
  ];

  // Menú de usuario
  const userMenu = [
    {
      key: '1',
      label: 'Perfil',
      icon: <UserOutlined />,
    },
    {
      key: '2',
      label: 'Configuración',
      icon: <SettingOutlined />,
    },
    {
      type: 'divider',
    },
    {
      key: '3',
      label: 'Cerrar Sesión',
      icon: <LogoutOutlined />,
    },
  ];

  // Menú de notificaciones
  const notificationItems = [
    {
      key: '1',
      label: 'Polygon.io API no disponible',
      icon: <Badge status="error" />,
    },
    {
      key: '2',
      label: 'Yahoo Finance API cerca del límite',
      icon: <Badge status="warning" />,
    },
    {
      key: '3',
      label: 'Reconciliación de datos completada',
      icon: <Badge status="success" />,
    },
  ];

  // Renderizar el avatar y menú del usuario
  const AvatarDropdown = () => (
    <Dropdown menu={{ items: userMenu }} placement="bottomRight">
      <Space className="user-dropdown" style={{ cursor: 'pointer' }}>
        <Avatar icon={<UserOutlined />} />
        <span>Admin</span>
      </Space>
    </Dropdown>
  );

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider 
        collapsible 
        collapsed={collapsed} 
        onCollapse={(value) => setCollapsed(value)}
        style={{
          overflow: 'auto',
          height: '100vh',
          position: 'sticky',
          left: 0,
          top: 0,
          bottom: 0,
        }}
        theme={isDarkMode ? 'dark' : 'light'}
      >
        <div className="logo" style={{ 
          height: 64, 
          display: 'flex', 
          justifyContent: 'center', 
          alignItems: 'center',
          padding: '16px',
          overflow: 'hidden'
        }}>
          {collapsed ? (
            <span style={{ color: colorPrimary, fontSize: 24, fontWeight: 'bold' }}>iB</span>
          ) : (
            <Space direction="vertical" align="center" style={{ width: '100%' }}>
              <Title level={4} style={{ margin: 0, color: colorPrimary }}>inBestia</Title>
              <div style={{ color: colorTextSecondary, fontSize: 12 }}>Multi-Provider</div>
            </Space>
          )}
        </div>
        <Menu
          theme={isDarkMode ? 'dark' : 'light'}
          defaultSelectedKeys={[activeRoute]}
          mode="inline"
          items={menuItems}
        />
        {!collapsed && (
          <div style={{ 
            padding: '16px', 
            position: 'absolute', 
            bottom: 48, 
            width: '100%',
            display: 'flex',
            justifyContent: 'center'
          }}>
            <Switch
              checkedChildren={<BulbFilled />}
              unCheckedChildren={<BulbOutlined />}
              checked={isDarkMode}
              onChange={onThemeChange}
            />
          </div>
        )}
      </Sider>
      <Layout>
        <Header style={{ 
          padding: '0 16px', 
          background: colorBgContainer, 
          display: 'flex', 
          alignItems: 'center',
          justifyContent: 'space-between',
          boxShadow: '0 1px 4px rgba(0,21,41,.08)',
          position: 'sticky',
          top: 0,
          zIndex: 1000
        }}>
          <Space>
            <Button 
              type="text"
              icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
              onClick={() => setCollapsed(!collapsed)}
            />
          </Space>
          <Space size="large">
            <Dropdown 
              menu={{ items: notificationItems }} 
              placement="bottomRight"
              arrow
            >
              <Badge count={3}>
                <Button type="text" icon={<BellOutlined />} size="large" />
              </Badge>
            </Dropdown>
            <Link to="/debug">
              <Button 
                icon={<BugOutlined />}
                type={window.useMockApi ? 'warning' : 'primary'}
                size="small"
              >
                {window.useMockApi ? 'MOCK' : 'REAL'}
              </Button>
            </Link>
            <AvatarDropdown />
          </Space>
        </Header>
        <Content style={{ margin: '16px' }}>
          <Breadcrumb 
            style={{ marginBottom: 16 }}
            items={[
              { 
                title: <Link to="/dashboard"><DashboardOutlined /> Dashboard</Link> 
              },
              { 
                title: activeRouteTitle
              }
            ]}
          />
          <div
            style={{
              background: colorBgContainer,
              borderRadius: borderRadiusLG,
              padding: 24,
              minHeight: 280,
            }}
          >
            <div id="main-content-container">
              {children}
            </div>
          </div>
        </Content>
        <Footer style={{ 
          textAlign: 'center',
          padding: '12px 50px',
          background: colorBgContainer
        }}>
          <Divider style={{ margin: '8px 0' }} />
          inBestia Dashboard ©{new Date().getFullYear()} - Sistema Multi-Provider
        </Footer>
      </Layout>
    </Layout>
  );
};

export default MainLayout;
import React, { useState } from 'react';
import { Layout, Menu, theme, Switch, Typography } from 'antd';
import {
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  DashboardOutlined,
  BarChartOutlined,
  SettingOutlined,
  BulbOutlined,
  LineChartOutlined,
  ApiOutlined,
  FundOutlined,
} from '@ant-design/icons';
import { Link, useLocation } from 'react-router-dom';

const { Header, Sider, Content, Footer } = Layout;
const { Title } = Typography;

const MainLayout = ({ children, isDarkMode, onThemeChange }) => {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const currentPath = location ? location.pathname : '/dashboard';
  
  const {
    token: { colorBgContainer, borderRadiusLG },
  } = theme.useToken();

  const menuItems = [
    {
      key: '/dashboard',
      icon: <DashboardOutlined />,
      label: <Link to="/dashboard">Dashboard</Link>,
    },
    {
      key: '/technical_indicators',
      icon: <FundOutlined />,
      label: <Link to="/technical_indicators">Indicadores Técnicos</Link>,
    },
    {
      key: '/analysis',
      icon: <ApiOutlined />,
      label: <Link to="/analysis">Análisis de Activos</Link>,
    },
    {
      key: '/analytics',
      icon: <BarChartOutlined />,
      label: <Link to="/analytics">Analytics</Link>,
    },
    {
      key: '/settings',
      icon: <SettingOutlined />,
      label: <Link to="/settings">Settings</Link>,
    },
  ];

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider trigger={null} collapsible collapsed={collapsed}>
        <div style={{ height: 32, margin: 16, background: 'rgba(255, 255, 255, 0.2)' }} />
        <Menu
          theme="dark"
          mode="inline"
          defaultSelectedKeys={[currentPath]}
          items={menuItems}
        />
      </Sider>
      <Layout>
        <Header
          style={{
            padding: 0,
            background: colorBgContainer,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center' }}>
            {React.createElement(collapsed ? MenuUnfoldOutlined : MenuFoldOutlined, {
              className: 'trigger',
              onClick: () => setCollapsed(!collapsed),
              style: { fontSize: '18px', padding: '0 24px' },
            })}
            <Title level={4} style={{ margin: 0 }}>InBestia Dashboard</Title>
          </div>
          <div style={{ paddingRight: 24, display: 'flex', alignItems: 'center', gap: 8 }}>
            <BulbOutlined />
            <Switch
              checked={isDarkMode}
              onChange={onThemeChange}
              checkedChildren="🌙"
              unCheckedChildren="☀️"
            />
          </div>
        </Header>
        <Content
          style={{
            margin: '24px 16px',
            padding: 24,
            background: colorBgContainer,
            borderRadius: borderRadiusLG,
          }}
        >
          {children}
        </Content>
        <Footer style={{ textAlign: 'center' }}>
          InBestia Dashboard ©{new Date().getFullYear()} Created with Ant Design
        </Footer>
      </Layout>
    </Layout>
  );
};

export default MainLayout;
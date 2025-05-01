import React, { useState } from 'react';
import { Layout, Menu, theme, Button } from 'antd';
import {
  DashboardOutlined,
  ApiOutlined,
  BarChartOutlined,
  MonitorOutlined,
  LineChartOutlined,
  AreaChartOutlined,
  BugOutlined
} from '@ant-design/icons';
import { Link, useLocation } from 'react-router-dom';

const { Header, Content, Footer } = Layout;

const MainLayout = ({ children }) => {
  const location = useLocation();
  const {
    token: { colorBgContainer, borderRadiusLG },
  } = theme.useToken();

  const menuItems = [
    {
      key: '/',
      icon: <DashboardOutlined />,
      label: <Link to="/">Dashboard</Link>,
    },
    {
      key: '/system',
      icon: <ApiOutlined />,
      label: <Link to="/system">System</Link>,
    },
    {
      key: '/data-quality',
      icon: <BarChartOutlined />,
      label: <Link to="/data-quality">Data Quality</Link>,
    },
    {
      key: '/monitoring',
      icon: <MonitorOutlined />,
      label: <Link to="/monitoring">Monitoring</Link>,
    },
    {
      key: '/financial',
      icon: <LineChartOutlined />,
      label: <Link to="/financial">Financial</Link>,
    },
    {
      key: '/analytics',
      icon: <AreaChartOutlined />,
      label: <Link to="/analytics">Analytics</Link>,
    },
  ];

  return (
    <Layout className="min-h-screen">
      <Header style={{ background: colorBgContainer, padding: '0 16px' }} className="flex items-center justify-between">
        <div className="flex items-center">
          <div className="logo flex items-center">
            <span className="text-xl font-bold text-blue-600">inBestia</span>
            <span className="ml-2 text-xl font-semibold text-gray-700">Dashboard</span>
          </div>
          <Menu
            mode="horizontal"
            selectedKeys={[location.pathname]}
            items={menuItems}
            className="ml-8 border-none flex-1"
          />
        </div>
        <Link to="/debug">
          <Button 
            icon={<BugOutlined />}
            type={window.useMockApi ? 'warning' : 'primary'}
            size="small"
          >
            {window.useMockApi ? 'MOCK' : 'REAL'}
          </Button>
        </Link>
      </Header>
      <Content style={{ padding: '24px' }}>
        <div
          style={{
            background: colorBgContainer,
            borderRadius: borderRadiusLG,
            padding: 24,
            minHeight: 280,
          }}
        >
          {children}
        </div>
      </Content>
      <Footer style={{ textAlign: 'center' }}>
        inBestia Dashboard ©{new Date().getFullYear()} - Multi-Provider System
      </Footer>
    </Layout>
  );
};

export default MainLayout; 
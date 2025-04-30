import React, { useEffect } from 'react';
import { Layout, Menu, theme } from 'antd';
import { Link, useLocation } from 'react-router-dom';
import { getMenuRoutes, prefetchRoute } from '../../routes';

const { Header, Content, Footer, Sider } = Layout;

const MainLayout = ({ children }) => {
  const location = useLocation();
  const {
    token: { colorBgContainer, borderRadiusLG },
  } = theme.useToken();

  const menuRoutes = getMenuRoutes();
  const menuItems = menuRoutes.map(route => ({
    key: route.path,
    icon: route.meta.icon,
    label: (
      <Link 
        to={route.path}
        onMouseEnter={() => prefetchRoute(route.path)}
      >
        {route.meta.title}
      </Link>
    ),
  }));

  // Prefetch rutas prioritarias después del montaje inicial
  useEffect(() => {
    if ('requestIdleCallback' in window) {
      const highPriorityRoutes = menuRoutes
        .filter(route => route.meta.priority === 'high')
        .map(route => route.path);

      window.requestIdleCallback(() => {
        highPriorityRoutes.forEach(path => {
          if (path !== location.pathname) {
            prefetchRoute(path);
          }
        });
      });
    }
  }, []);

  // Observar el viewport para prefetch de rutas medias
  useEffect(() => {
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach(entry => {
            if (entry.isIntersecting) {
              const path = entry.target.getAttribute('data-path');
              if (path) {
                prefetchRoute(path);
                observer.unobserve(entry.target);
              }
            }
          });
        },
        { rootMargin: '50px' }
      );

      const mediumPriorityLinks = document.querySelectorAll('[data-priority="medium"]');
      mediumPriorityLinks.forEach(link => observer.observe(link));

      return () => observer.disconnect();
    }
  }, [menuItems]);

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider
        breakpoint="lg"
        collapsedWidth="0"
        style={{
          background: colorBgContainer,
        }}
      >
        <div className="demo-logo-vertical" style={{ 
          height: '64px', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          background: '#001529',
          color: 'white',
          fontSize: '20px',
          fontWeight: 'bold'
        }}>
          inBestia
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
        />
      </Sider>
      <Layout>
        <Header style={{ 
          padding: 0, 
          background: colorBgContainer,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'flex-end',
          paddingRight: '24px'
        }}>
          <span style={{ marginRight: '16px' }}>Bienvenido, Usuario</span>
        </Header>
        <Content style={{ margin: '24px 16px' }}>
          <div
            style={{
              padding: 24,
              minHeight: 360,
              background: colorBgContainer,
              borderRadius: borderRadiusLG,
            }}
          >
            {children}
          </div>
        </Content>
        <Footer style={{ textAlign: 'center' }}>
          inBestia Dashboard ©{new Date().getFullYear()} Created with Ant Design
        </Footer>
      </Layout>
    </Layout>
  );
};

export default MainLayout; 
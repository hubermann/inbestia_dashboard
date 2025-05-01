// Entry point for the build script in your package.json
import "@hotwired/turbo-rails"
import "./controllers"
import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import { ConfigProvider, Layout, Menu, Switch, theme, Button, Dropdown, Avatar, Space, Divider } from 'antd';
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
  BulbFilled
} from '@ant-design/icons';

const { Header, Content, Footer, Sider } = Layout;
const { defaultAlgorithm, darkAlgorithm } = theme;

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
  }, [isDarkMode]);

  return {
    isDarkMode,
    toggleTheme: () => setIsDarkMode(!isDarkMode)
  };
};

// Componente ThemeSwitch para cambiar entre tema claro y oscuro
const ThemeSwitch = ({ isDarkMode, toggleTheme }) => (
  <Switch
    checkedChildren={<BulbFilled />}
    unCheckedChildren={<BulbOutlined />}
    checked={isDarkMode}
    onChange={toggleTheme}
    style={{ marginRight: 16 }}
  />
);

// Mock del logo (o puedes usar una imagen real)
const Logo = ({ isDarkMode }) => (
  <div className="logo" style={{ 
    height: 32, 
    margin: 16, 
    background: isDarkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(255, 255, 255, 0.3)', 
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 'bold',
    fontSize: '18px',
    color: 'white'
  }}>
    InBestia
  </div>
);

// Componente de perfil del usuario
const UserProfile = () => {
  const items = [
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
      label: 'Cerrar sesión',
      icon: <LogoutOutlined />,
      danger: true,
    },
  ];

  return (
    <Dropdown menu={{ items }} placement="bottomRight">
      <Button type="text" icon={<Avatar size="small" icon={<UserOutlined />} />} style={{ color: 'white' }}>
        Admin
      </Button>
    </Dropdown>
  );
};

// Componente de menú de notificaciones
const NotificationsMenu = () => {
  return (
    <Button type="text" icon={<BellOutlined style={{ fontSize: '16px', color: 'white' }} />} />
  );
};

// Componente de sección de contenido
const ContentSection = ({ title, children }) => {
  const {
    token: { colorBgContainer, borderRadiusLG },
  } = theme.useToken();

  return (
    <div
      style={{
        padding: 24,
        minHeight: 360,
        background: colorBgContainer,
        borderRadius: borderRadiusLG,
        marginBottom: 24
      }}
    >
      <h2>{title}</h2>
      {children}
    </div>
  );
};

// Componente principal
const App = () => {
  const [collapsed, setCollapsed] = React.useState(false);
  const { isDarkMode, toggleTheme } = useTheme();
  
  const items = [
    {
      key: '1',
      icon: <HomeOutlined />,
      label: 'Dashboard',
    },
    {
      key: '2',
      icon: <DatabaseOutlined />,
      label: 'Proveedores',
      children: [
        {
          key: '2-1',
          label: 'Estado de APIs',
        },
        {
          key: '2-2',
          label: 'Límites y Cuotas',
        },
      ],
    },
    {
      key: '3',
      icon: <LineChartOutlined />,
      label: 'Calidad de Datos',
      children: [
        {
          key: '3-1',
          label: 'Comparativas',
        },
        {
          key: '3-2',
          label: 'Detección de Outliers',
        },
        {
          key: '3-3',
          label: 'Cobertura',
        },
      ],
    },
    {
      key: '4',
      icon: <BarChartOutlined />,
      label: 'Análisis Financiero',
    },
    {
      key: '5',
      icon: <CloudSyncOutlined />,
      label: 'Sincronización',
    },
    {
      key: '6',
      icon: <SettingOutlined />,
      label: 'Configuración',
    },
  ];

  return (
    <ConfigProvider
      theme={{
        algorithm: isDarkMode ? darkAlgorithm : defaultAlgorithm,
        token: {
          colorPrimary: '#1677ff',
        },
      }}
    >
      <Layout style={{ minHeight: '100vh' }}>
        <Sider collapsible collapsed={collapsed} onCollapse={(value) => setCollapsed(value)}>
          <Logo isDarkMode={isDarkMode} />
          <Menu
            theme="dark"
            defaultSelectedKeys={['1']}
            mode="inline"
            items={items}
          />
        </Sider>
        <Layout>
          <Header style={{ 
            padding: 0, 
            background: isDarkMode ? '#141414' : '#001529', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'flex-end', 
            paddingRight: 24 
          }}>
            <Space>
              <ThemeSwitch isDarkMode={isDarkMode} toggleTheme={toggleTheme} />
              <NotificationsMenu />
              <UserProfile />
            </Space>
          </Header>
          <Content style={{ margin: '16px 16px' }}>
            <ContentSection title="Estado del Sistema">
              <p>Vista general de los proveedores y sus estados actuales.</p>
              <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', marginTop: '24px' }}>
                {['Alpha Vantage', 'Yahoo Finance', 'Polygon.io'].map((provider) => (
                  <div key={provider} style={{
                    padding: '16px',
                    border: '1px solid',
                    borderColor: isDarkMode ? '#303030' : '#f0f0f0',
                    borderRadius: '8px',
                    width: '250px'
                  }}>
                    <h3>{provider}</h3>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      marginBottom: '8px'
                    }}>
                      <div style={{
                        width: '12px',
                        height: '12px',
                        borderRadius: '50%',
                        background: provider === 'Yahoo Finance' ? 'orange' : 'green'
                      }}></div>
                      <span>{provider === 'Yahoo Finance' ? 'Degradado' : 'Operativo'}</span>
                    </div>
                    <div>
                      <div>Límite API: 85%</div>
                      <div style={{
                        height: '6px',
                        background: isDarkMode ? '#303030' : '#f0f0f0',
                        borderRadius: '3px',
                        overflow: 'hidden',
                        marginTop: '4px'
                      }}>
                        <div style={{
                          height: '100%',
                          width: '85%',
                          background: provider === 'Yahoo Finance' ? 'orange' : 'green'
                        }}></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </ContentSection>
            
            <ContentSection title="Análisis de Calidad de Datos">
              <p>Comparativa entre diferentes proveedores para AAPL (últimos 7 días)</p>
              <div style={{ 
                height: '200px', 
                background: isDarkMode ? '#141414' : '#f0f0f0', 
                borderRadius: '4px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                [Gráfico Comparativo - Placeholder]
              </div>
            </ContentSection>
          </Content>
          <Footer style={{ 
            textAlign: 'center',
            background: isDarkMode ? '#141414' : undefined,
            color: isDarkMode ? 'rgba(255, 255, 255, 0.65)' : undefined
          }}>
            InBestia Dashboard ©{new Date().getFullYear()} Creado por inBestia Team
          </Footer>
        </Layout>
      </Layout>
    </ConfigProvider>
  );
};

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

// Montar React cuando el documento esté listo
document.addEventListener('DOMContentLoaded', () => {
  console.log('DOM cargado, intentando montar React...');
  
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
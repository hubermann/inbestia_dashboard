// Componente de layout común para todas las páginas
import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';

import { 
  ConfigProvider, 
  Layout, 
  Menu, 
  Switch, 
  Button, 
  Dropdown, 
  Avatar, 
  Space, 
  Badge,
  theme
} from 'antd';
import { 
  DashboardOutlined, 
  LineChartOutlined, 
  StockOutlined, 
  BarChartOutlined, 
  HistoryOutlined, 
  DesktopOutlined, 
  SettingOutlined,
  BellOutlined,
  UserOutlined,
  LogoutOutlined,
  QuestionCircleOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  BulbOutlined,
  BulbFilled,
  CheckCircleOutlined,
  WarningOutlined,
  SwapOutlined
} from '@ant-design/icons';

const { Header, Sider } = Layout;
const { defaultAlgorithm, darkAlgorithm } = theme;

// Hook para gestionar el tema y guardarlo en localStorage
const useTheme = () => {
  // Verificar si hay un tema guardado, por defecto tema claro
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const savedTheme = localStorage.getItem('inbestia-theme') || document.cookie.includes('theme=dark');
    return savedTheme === 'dark';
  });

  // Guardar cambio de tema en localStorage y cookies
  useEffect(() => {
    localStorage.setItem('inbestia-theme', isDarkMode ? 'dark' : 'light');
    
    // Establecer cookie para renderizado del lado del servidor
    document.cookie = `theme=${isDarkMode ? 'dark' : 'light'}; path=/; max-age=31536000`;
    
    // Actualizar color de fondo del body según el tema
    document.body.style.backgroundColor = isDarkMode ? '#161616' : '#f5f5f5';
    
    // Añadir/quitar clase para aplicar estilos CSS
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
      {/* Icono de gráfico como parte del logo */}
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
      
      {/* Texto del logo que aparece/desaparece según el estado colapsado */}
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

// Componente mejorado de menú de notificaciones con badge
const NotificationsMenu = () => {
  const notificationsItems = [
    {
      key: '1',
      label: 'Alpha Vantage API quota limit reached',
      icon: <AlertOutlined style={{ color: '#ff4d4f' }} />,
      description: '5 minutes ago'
    },
    {
      key: '2',
      label: 'Yahoo Finance operating in degraded mode',
      icon: <WarningOutlined style={{ color: '#faad14' }} />,
      description: '20 minutes ago'
    },
    {
      key: '3',
      label: 'New data update completed',
      icon: <CheckCircleOutlined style={{ color: '#52c41a' }} />,
      description: '1 hour ago'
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
          View all notifications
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

// Componente AlertOutlined para menú de notificaciones
const AlertOutlined = ({ style }) => (
  <svg viewBox="64 64 896 896" focusable="false" data-icon="alert" width="1em" height="1em" fill="currentColor" aria-hidden="true" style={style}>
    <path d="M512 244c176.18 0 319 142.82 319 319v233a32 32 0 01-32 32H225a32 32 0 01-32-32V563c0-176.18 142.82-319 319-319zM484 68h56a8 8 0 018 8v96a8 8 0 01-8 8h-56a8 8 0 01-8-8V76a8 8 0 018-8zM177.25 191.66a8 8 0 0111.32 0l67.88 67.88a8 8 0 010 11.31l-39.6 39.6a8 8 0 01-11.31 0l-67.88-67.88a8 8 0 010-11.31l39.6-39.6zm669.6 0l39.6 39.6a8 8 0 010 11.3l-67.88 67.9a8 8 0 01-11.32 0l-39.6-39.6a8 8 0 010-11.32l67.89-67.88a8 8 0 0111.31 0zM192 892h640a32 32 0 0132 32v24a8 8 0 01-8 8H168a8 8 0 01-8-8v-24a32 32 0 0132-32zm148-317v253h64V575h-64zm288 0v253h64V575h-64z"></path>
  </svg>
);

// Componente mejorado de perfil de usuario
const UserProfile = () => {
  const items = [
    {
      key: '1',
      label: (
        <div style={{ padding: '4px 0' }}>
          <div style={{ fontWeight: 'bold' }}>Admin</div>
          <div style={{ fontSize: '12px', color: '#8c8c8c' }}>Administrator</div>
        </div>
      ),
      icon: null,
    },
    {
      type: 'divider',
    },
    {
      key: '2',
      label: 'My Profile',
      icon: <UserOutlined />,
    },
    {
      key: '3',
      label: 'Settings',
      icon: <SettingOutlined />,
    },
    {
      key: '4',
      label: 'Help',
      icon: <QuestionCircleOutlined />,
    },
    {
      type: 'divider',
    },
    {
      key: '5',
      label: 'Logout',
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

// Componente mejorado de ThemeSwitch
const ThemeSwitch = ({ isDarkMode, toggleTheme }) => (
  <Switch
    checkedChildren={<BulbFilled />}
    unCheckedChildren={<BulbOutlined />}
    checked={isDarkMode}
    onChange={toggleTheme}
    style={{ margin: '0 16px' }}
  />
);

// Componente principal de layout
const LayoutComponent = () => {
  // Estado para colapso de sidebar
  const [collapsed, setCollapsed] = useState(false);
  
  // Inicializar configuración de tema
  const { isDarkMode, toggleTheme } = useTheme();

  // Obtener ruta actual para selección de menú activo
  const getCurrentPath = () => {
    return window.location.pathname;
  };
  
  // Obtener la clave seleccionada para el menú
  const getSelectedKey = () => {
    const currentPath = getCurrentPath();
    if (currentPath === '/') return ['dashboard'];
    if (currentPath.includes('/asset_analysis')) return ['asset_analysis'];
    if (currentPath.includes('/asset_comparison')) return ['asset_comparison'];
    if (currentPath.includes('/historical_data')) return ['historical_data'];
    if (currentPath.includes('/technical_indicators')) return ['technical_indicators'];
    if (currentPath.includes('/system_monitoring')) return ['system_monitoring'];
    if (currentPath.includes('/configuration')) return ['configuration'];
    return ['dashboard']; // Por defecto dashboard
  };

  // Definir items del menú con enlaces del lado del servidor
  const menuItems = [
    {
      key: 'dashboard',
      icon: <DashboardOutlined />,
      label: <a href="/">Dashboard</a>,
    },
    {
      key: 'asset_analysis',
      icon: <LineChartOutlined />,
      label: <a href="/asset_analysis">Asset Analysis</a>,
    },
    {
      key: 'asset_comparison',
      icon: <SwapOutlined />,
      label: <a href="/asset_comparison">Asset Comparison</a>,
    },
    {
      key: 'historical_data',
      icon: <HistoryOutlined />,
      label: <a href="/historical_data">Historical Data</a>,
    },
    {
      key: 'technical_indicators',
      icon: <BarChartOutlined />,
      label: <a href="/technical_indicators">Technical Indicators</a>,
    },
    {
      key: 'system_monitoring',
      icon: <DesktopOutlined />,
      label: <a href="/system_monitoring">System Monitoring</a>,
    },
    {
      key: 'configuration',
      icon: <SettingOutlined />,
      label: <a href="/configuration">Configuration</a>,
    },
  ];

  // Función para obtener el título del contenido basado en la ruta actual
  const getContentTitle = () => {
    const currentPath = getCurrentPath();
    if (currentPath === '/') return 'Dashboard';
    if (currentPath.includes('/asset_analysis')) return 'Asset Analysis';
    if (currentPath.includes('/asset_comparison')) return 'Asset Comparison';
    if (currentPath.includes('/historical_data')) return 'Historical Data';
    if (currentPath.includes('/technical_indicators')) return 'Technical Indicators';
    if (currentPath.includes('/system_monitoring')) return 'System Monitoring';
    if (currentPath.includes('/configuration')) return 'Configuration';
    return 'Dashboard'; // Por defecto dashboard
  };

  // Ocultar pantalla de carga una vez que el componente de layout está montado
  useEffect(() => {
    const loadingContainers = document.querySelectorAll('.loading-container');
    loadingContainers.forEach(container => {
      if (container) {
        container.style.display = 'none';
      }
    });
  }, []);

  // Actualizar la clase del body cuando el sidebar cambia
  useEffect(() => {
    if (collapsed) {
      document.body.classList.add('sidebar-collapsed');
    } else {
      document.body.classList.remove('sidebar-collapsed');
    }
    
    // Actualizar posición del contenedor de contenido
    const contentContainer = document.getElementById('main-content');
    if (contentContainer) {
      if (collapsed) {
        contentContainer.classList.add('collapsed');
      } else {
        contentContainer.classList.remove('collapsed');
      }
    }
  }, [collapsed]);
  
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
      <Sider 
        trigger={null} 
        collapsible 
        collapsed={collapsed}
        width={256}
        theme="dark"
        style={{
          overflow: 'auto',
          height: '100vh',
          position: 'fixed',
          left: 0,
          top: 0,
          bottom: 0,
          zIndex: 10,
        }}
      >
        <Logo collapsed={collapsed} isDarkMode={isDarkMode} />
        <Menu
          theme="dark"
          selectedKeys={getSelectedKey()}
          mode="inline"
          items={menuItems}
        />
      </Sider>

      <Header style={{ 
        padding: '0 16px', 
        background: isDarkMode ? '#161616' : '#fff',
        boxShadow: '0 1px 4px rgba(0, 21, 41, 0.08)',
        position: 'fixed',
        top: 0,
        right: 0,
        left: collapsed ? '80px' : '256px',
        zIndex: 9,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        transition: 'left 0.2s',
        height: '64px',
        width: 'auto'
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
    </ConfigProvider>
  );
};

// Función para manejar cualquier error relacionado con el layout
const handleLayoutError = (error) => {
  console.error('Error en componente de layout:', error);
  const container = document.getElementById('app');
  if (container) {
    container.innerHTML = `
      <div style="padding: 20px; border: 1px solid #ff4d4f; margin: 20px; background: #fff2f0;">
        <h2 style="color: #ff4d4f;">Error cargando componente de layout</h2>
        <p>${error.message}</p>
        <pre style="background: #f5f5f5; padding: 10px; overflow: auto;">${error.stack || error.message}</pre>
        <p>Revisa la consola del navegador para más detalles.</p>
      </div>
    `;
  }
};

// Montar la aplicación React cuando el documento esté listo
document.addEventListener('DOMContentLoaded', () => {
  console.log('DOM cargado, montando componente de layout...');
  
  const container = document.getElementById('app');
  
  if (!container) {
    console.error('No se pudo encontrar el elemento #app');
    return;
  }

  try {
    const root = createRoot(container);
    root.render(<LayoutComponent />);
    
    console.log('Componente de layout montado exitosamente');
  } catch (error) {
    handleLayoutError(error);
  }
});

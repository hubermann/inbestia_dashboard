// Common layout component that will be loaded on all pages
import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';

// Import Turbo configuration and navigation enhancements
import './turbo_config';
import './turbo_navigation';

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

const { Header, Content, Footer, Sider } = Layout;
const { defaultAlgorithm, darkAlgorithm } = theme;

// Hook to manage theme and save it in localStorage
const useTheme = () => {
  // Check if there's a saved theme, default to light theme
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const savedTheme = localStorage.getItem('inbestia-theme') || document.cookie.includes('theme=dark');
    return savedTheme === 'dark';
  });

  // Save theme change to localStorage and cookies
  useEffect(() => {
    localStorage.setItem('inbestia-theme', isDarkMode ? 'dark' : 'light');
    
    // Set cookie for server-side rendering
    document.cookie = `theme=${isDarkMode ? 'dark' : 'light'}; path=/; max-age=31536000`;
    
    // Update body background color based on theme
    document.body.style.backgroundColor = isDarkMode ? '#161616' : '#f5f5f5';
    
    // Add/remove a class to apply CSS styles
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

// Component for the inBestia logo with animation and improved style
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
      {/* Chart icon as part of the logo */}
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
      
      {/* Logo text that appears/disappears based on collapsed state */}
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

// Improved notifications menu component with badge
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

// AlertOutlined component for notifications menu
const AlertOutlined = ({ style }) => (
  <svg viewBox="64 64 896 896" focusable="false" data-icon="alert" width="1em" height="1em" fill="currentColor" aria-hidden="true" style={style}>
    <path d="M512 244c176.18 0 319 142.82 319 319v233a32 32 0 01-32 32H225a32 32 0 01-32-32V563c0-176.18 142.82-319 319-319zM484 68h56a8 8 0 018 8v96a8 8 0 01-8 8h-56a8 8 0 01-8-8V76a8 8 0 018-8zM177.25 191.66a8 8 0 0111.32 0l67.88 67.88a8 8 0 010 11.31l-39.6 39.6a8 8 0 01-11.31 0l-67.88-67.88a8 8 0 010-11.31l39.6-39.6zm669.6 0l39.6 39.6a8 8 0 010 11.3l-67.88 67.9a8 8 0 01-11.32 0l-39.6-39.6a8 8 0 010-11.32l67.89-67.88a8 8 0 0111.31 0zM192 892h640a32 32 0 0132 32v24a8 8 0 01-8 8H168a8 8 0 01-8-8v-24a32 32 0 0132-32zm148-317v253h64V575h-64zm288 0v253h64V575h-64z"></path>
  </svg>
);

// Improved user profile component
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

// ThemeSwitch enhanced component
const ThemeSwitch = ({ isDarkMode, toggleTheme }) => (
  <Switch
    checkedChildren={<BulbFilled />}
    unCheckedChildren={<BulbOutlined />}
    checked={isDarkMode}
    onChange={toggleTheme}
    style={{ margin: '0 16px' }}
  />
);

// Main layout component
const AppLayout = ({ currentPath }) => {
  // State for sidebar collapse
  const [collapsed, setCollapsed] = useState(false);
  
  // Initialize theme settings
  const { isDarkMode, toggleTheme } = useTheme();
  
  // Get the current path from the data attribute for active menu selection
  const getSelectedKey = () => {
    if (currentPath === '/') return ['dashboard'];
    if (currentPath.includes('/asset_analysis')) return ['asset_analysis'];
    if (currentPath.includes('/asset_comparison')) return ['asset_comparison'];
    if (currentPath.includes('/historical_data')) return ['historical_data'];
    if (currentPath.includes('/technical_indicators')) return ['technical_indicators'];
    if (currentPath.includes('/system_monitoring')) return ['system_monitoring'];
    if (currentPath.includes('/configuration')) return ['configuration'];
    return ['dashboard']; // Default to dashboard
  };

  // Define menu items with server-side links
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

  // Function to get the content title based on current path
  const getContentTitle = () => {
    if (currentPath === '/') return 'Dashboard';
    if (currentPath.includes('/asset_analysis')) return 'Asset Analysis';
    if (currentPath.includes('/asset_comparison')) return 'Asset Comparison';
    if (currentPath.includes('/historical_data')) return 'Historical Data';
    if (currentPath.includes('/technical_indicators')) return 'Technical Indicators';
    if (currentPath.includes('/system_monitoring')) return 'System Monitoring';
    if (currentPath.includes('/configuration')) return 'Configuration';
    return 'Dashboard'; // Default to dashboard
  };

  // Hide loading screen once layout component is mounted
  useEffect(() => {
    const loadingContainer = document.querySelector('.loading-container');
    if (loadingContainer) {
      loadingContainer.style.display = 'none';
    }
    
    // Position the content container based on the layout
    const contentContainer = document.getElementById('content-container');
    if (contentContainer) {
      contentContainer.style.marginLeft = collapsed ? '80px' : '256px';
      contentContainer.style.transition = 'all 0.2s';
    }
  }, [collapsed]);

  // Update content container position when collapsing/expanding sidebar
  useEffect(() => {
    const contentContainer = document.getElementById('content-container');
    if (contentContainer) {
      contentContainer.style.marginLeft = collapsed ? '80px' : '256px';
    }
  }, [collapsed]);
  
  // Listen for path changes from Turbo
  useEffect(() => {
    const handlePathChange = (event) => {
      console.log('Path changed:', event.detail.path);
      // Update the container path attribute
      const container = document.getElementById('layout-container');
      if (container) {
        container.setAttribute('data-current-path', event.detail.path);
      }
    };
    
    document.addEventListener('pathChanged', handlePathChange);
    return () => {
      document.removeEventListener('pathChanged', handlePathChange);
    };
  }, []);
  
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
            selectedKeys={getSelectedKey()}
            mode="inline"
            items={menuItems}
          />
        </Sider>
        <Layout style={{ marginLeft: collapsed ? 80 : 256, transition: 'all 0.2s', background: 'transparent' }}>
          <Header style={{ 
            padding: '0 16px', 
            background: isDarkMode ? '#161616' : '#fff',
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
          {/* No Content section - the actual content will be rendered by Rails */}
        </Layout>
      </Layout>
    </ConfigProvider>
  );
};

// Function to handle any layout-related errors
const handleLayoutError = (error) => {
  console.error('Error in layout component:', error);
  const container = document.getElementById('layout-container');
  if (container) {
    container.innerHTML = `
      <div style="padding: 20px; border: 1px solid #ff4d4f; margin: 20px; background: #fff2f0;">
        <h2 style="color: #ff4d4f;">Error loading layout component</h2>
        <p>${error.message}</p>
        <pre style="background: #f5f5f5; padding: 10px; overflow: auto;">${error.stack || error.message}</pre>
        <p>Check the browser console for more details.</p>
      </div>
    `;
  }
};

// Mount the React app when the document is ready
document.addEventListener('DOMContentLoaded', () => {
  console.log('DOM loaded, mounting layout component...');
  
  const container = document.getElementById('layout-container');
  
  if (!container) {
    console.error('Could not find #layout-container element');
    return;
  }

  try {
    // Get the current path from data attribute
    const currentPath = container.getAttribute('data-current-path') || window.currentPath || '/';
    
    console.log('Mounting layout component with currentPath:', currentPath);
    
    const root = createRoot(container);
    root.render(<AppLayout currentPath={currentPath} />);
    
    console.log('Layout component mounted successfully');
  } catch (error) {
    handleLayoutError(error);
  }
});

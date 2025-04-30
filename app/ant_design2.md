#!/bin/bash

# Este script instala y configura Ant Design para tu aplicación Rails inBestia Dashboard

# 1. Instalar dependencias de Ant Design y React
echo "Instalando dependencias de Ant Design y React..."
yarn add antd @ant-design/icons @ant-design/pro-components react react-dom react-rails @rails/webpacker

# 2. Configurar React Rails
echo "Configurando React Rails..."
bundle add react-rails
rails generate react:install

# 3. Crear estructura de directorios para componentes React con Ant Design
mkdir -p app/javascript/components/Layout
mkdir -p app/javascript/components/Dashboard
mkdir -p app/javascript/components/Providers
mkdir -p app/javascript/components/Analytics
mkdir -p app/javascript/components/Admin
mkdir -p app/javascript/config

# 4. Crear archivo de configuración del tema de Ant Design
cat > app/javascript/config/theme.js << 'EOL'
// Configuración del tema de Ant Design para inBestia Dashboard
export const theme = {
  token: {
    colorPrimary: '#1890ff',
    colorSuccess: '#52c41a',
    colorWarning: '#faad14',
    colorError: '#f5222d',
    colorInfo: '#1890ff',
    borderRadius: 4,
    wireframe: false,
  },
};

export default theme;
EOL

# 5. Crear archivo principal de aplicación React
cat > app/javascript/components/App.jsx << 'EOL'
import React from 'react';
import { ConfigProvider, Layout } from 'antd';
import { theme } from '../config/theme';
import MainLayout from './Layout/MainLayout';

const App = () => {
  return (
    <ConfigProvider theme={theme}>
      <MainLayout />
    </ConfigProvider>
  );
};

export default App;
EOL

# 6. Crear componente de layout principal
cat > app/javascript/components/Layout/MainLayout.jsx << 'EOL'
import React, { useState } from 'react';
import { 
  Layout, 
  Menu, 
  theme as antTheme,
  Breadcrumb 
} from 'antd';
import {
  DashboardOutlined,
  LineChartOutlined,
  ApiOutlined,
  SettingOutlined,
  BarsOutlined,
  AreaChartOutlined,
  ClockCircleOutlined
} from '@ant-design/icons';

const { Header, Content, Footer, Sider } = Layout;

const MainLayout = () => {
  const [collapsed, setCollapsed] = useState(false);
  const {
    token: { colorBgContainer, borderRadiusLG },
  } = antTheme.useToken();

  const menuItems = [
    {
      key: 'dashboard',
      icon: <DashboardOutlined />,
      label: 'Dashboard',
    },
    {
      key: 'system-health',
      icon: <ApiOutlined />,
      label: 'Salud del Sistema',
      children: [
        {
          key: 'provider-status',
          label: 'Estado de Proveedores',
        },
        {
          key: 'api-limits',
          label: 'Límites de API',
        },
        {
          key: 'latency-stats',
          label: 'Estadísticas de Latencia',
        },
      ],
    },
    {
      key: 'data-quality',
      icon: <LineChartOutlined />,
      label: 'Calidad de Datos',
      children: [
        {
          key: 'provider-comparison',
          label: 'Comparativa de Proveedores',
        },
        {
          key: 'outliers',
          label: 'Detección de Outliers',
        },
        {
          key: 'data-coverage',
          label: 'Cobertura de Datos',
        },
      ],
    },
    {
      key: 'realtime',
      icon: <ClockCircleOutlined />,
      label: 'Tiempo Real',
      children: [
        {
          key: 'recent-activity',
          label: 'Actividad Reciente',
        },
        {
          key: 'active-errors',
          label: 'Errores Activos',
        },
        {
          key: 'system-performance',
          label: 'Performance del Sistema',
        },
      ],
    },
    {
      key: 'financial',
      icon: <AreaChartOutlined />,
      label: 'Análisis Financiero',
      children: [
        {
          key: 'top-assets',
          label: 'Top Activos',
        },
        {
          key: 'asset-comparison',
          label: 'Comparativa de Activos',
        },
        {
          key: 'score-breakdown',
          label: 'Desglose de Puntuación',
        },
      ],
    },
    {
      key: 'admin',
      icon: <SettingOutlined />,
      label: 'Administración',
      children: [
        {
          key: 'sync-management',
          label: 'Gestión de Sincronización',
        },
        {
          key: 'reconciliation-config',
          label: 'Config. Reconciliación',
        },
        {
          key: 'backfill',
          label: 'Backfill de Datos',
        },
        {
          key: 'cache-management',
          label: 'Gestión de Caché',
        },
      ],
    },
    {
      key: 'history',
      icon: <BarsOutlined />,
      label: 'Histórico',
      children: [
        {
          key: 'historical-stats',
          label: 'Estadísticas Históricas',
        },
        {
          key: 'provider-reliability',
          label: 'Confiabilidad de Proveedores',
        },
        {
          key: 'strategy-performance',
          label: 'Desempeño de Estrategias',
        },
      ],
    },
  ];

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider 
        collapsible 
        collapsed={collapsed} 
        onCollapse={(value) => setCollapsed(value)}
      >
        <div style={{ 
          height: 32, 
          margin: 16, 
          background: 'rgba(255, 255, 255, 0.2)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          color: 'white',
          fontWeight: 'bold' 
        }}>
          inBestia Dashboard
        </div>
        <Menu 
          theme="dark" 
          defaultSelectedKeys={['dashboard']} 
          mode="inline"
          items={menuItems}
        />
      </Sider>
      <Layout>
        <Header style={{ padding: 0, background: colorBgContainer }} />
        <Content style={{ margin: '0 16px' }}>
          <Breadcrumb style={{ margin: '16px 0' }}>
            <Breadcrumb.Item>Dashboard</Breadcrumb.Item>
            <Breadcrumb.Item>Principal</Breadcrumb.Item>
          </Breadcrumb>
          <div
            style={{
              padding: 24,
              minHeight: 360,
              background: colorBgContainer,
              borderRadius: borderRadiusLG,
            }}
          >
            Contenido del dashboard irá aquí
          </div>
        </Content>
        <Footer style={{ textAlign: 'center' }}>
          inBestia Dashboard ©{new Date().getFullYear()} Creado por el equipo inBestia
        </Footer>
      </Layout>
    </Layout>
  );
};

export default MainLayout;
EOL

# 7. Crear componente de ejemplo para el estado de proveedores
cat > app/javascript/components/Providers/ProviderStatusDashboard.jsx << 'EOL'
import React from 'react';
import { Row, Col, Card, Badge, Statistic, Progress, Space, Typography, Tooltip } from 'antd';
import { CheckCircleOutlined, WarningOutlined, CloseCircleOutlined, InfoCircleOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;

// Datos de ejemplo - estos vendrían de tu API
const providersData = [
  {
    name: 'Alpha Vantage',
    status: 'active',
    uptime: 99.8,
    apiLimit: 80,
    requestsToday: 432,
    totalLimit: 500,
    latency: 245, // ms
    successRate: 98.5,
  },
  {
    name: 'Yahoo Finance',
    status: 'warning',
    uptime: 97.2,
    apiLimit: 45,
    requestsToday: 225,
    totalLimit: 500,
    latency: 320, // ms
    successRate: 92.3,
  },
  {
    name: 'Polygon.io',
    status: 'inactive',
    uptime: 0,
    apiLimit: 0,
    requestsToday: 0,
    totalLimit: 1000,
    latency: 0, // ms
    successRate: 0,
  }
];

// Componente para mostrar el estado del proveedor
const ProviderStatusCard = ({ provider }) => {
  // Determinar color y texto según el estado
  let statusConfig = {
    color: 'green',
    text: 'Activo',
    icon: <CheckCircleOutlined />,
  };
  
  if (provider.status === 'warning') {
    statusConfig = {
      color: 'gold',
      text: 'Degradado',
      icon: <WarningOutlined />,
    };
  } else if (provider.status === 'inactive') {
    statusConfig = {
      color: 'red',
      text: 'Inactivo',
      icon: <CloseCircleOutlined />,
    };
  }

  return (
    <Card 
      title={
        <Space>
          <Badge status={statusConfig.color} />
          <span>{provider.name}</span>
        </Space>
      }
      extra={
        <Tooltip title="Última actualización: hace 5 minutos">
          <InfoCircleOutlined />
        </Tooltip>
      }
    >
      <Row gutter={[16, 16]}>
        <Col span={12}>
          <Statistic 
            title="Estado" 
            value={statusConfig.text} 
            valueStyle={{ color: provider.status === 'active' ? 'green' : provider.status === 'warning' ? 'gold' : 'red' }}
            prefix={statusConfig.icon}
          />
        </Col>
        <Col span={12}>
          <Statistic 
            title="Uptime" 
            value={provider.uptime} 
            suffix="%" 
            precision={1}
          />
        </Col>
        <Col span={24}>
          <Title level={5}>Límite de API</Title>
          <Progress 
            percent={provider.apiLimit} 
            status={provider.apiLimit > 90 ? 'exception' : (provider.apiLimit > 70 ? 'warning' : 'normal')}
          />
          <Text type="secondary">
            {provider.requestsToday} / {provider.totalLimit} solicitudes
          </Text>
        </Col>
        <Col span={12}>
          <Statistic 
            title="Latencia" 
            value={provider.latency} 
            suffix="ms"
            valueStyle={{ color: provider.latency > 300 ? 'red' : provider.latency > 200 ? 'gold' : 'green' }}
          />
        </Col>
        <Col span={12}>
          <Statistic 
            title="Tasa de Éxito" 
            value={provider.successRate} 
            suffix="%"
            precision={1}
            valueStyle={{ color: provider.successRate < 90 ? 'red' : provider.successRate < 95 ? 'gold' : 'green' }}
          />
        </Col>
      </Row>
    </Card>
  );
};

const ProviderStatusDashboard = () => {
  return (
    <div>
      <Title level={2}>Estado de Proveedores</Title>
      <Row gutter={[16, 16]}>
        {providersData.map((provider) => (
          <Col xs={24} md={12} lg={8} key={provider.name}>
            <ProviderStatusCard provider={provider} />
          </Col>
        ))}
      </Row>
    </div>
  );
};

export default ProviderStatusDashboard;
EOL

# 8. Actualizar el application.js para importar y configurar Ant Design
cat > app/javascript/application.js << 'EOL'
// Entry point for the build script
import "@hotwired/turbo-rails"
import "./controllers"
import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './components/App';

// Importar estilos de Ant Design
import 'antd/dist/reset.css';

// Montar la aplicación React cuando se cargue el documento
document.addEventListener('turbo:load', () => {
  const container = document.getElementById('react-app');
  if (container) {
    const root = createRoot(container);
    root.render(<App />);
  }
});
EOL

# 9. Crear controller y vista para el dashboard principal
rails generate controller Dashboard index

# 10. Actualizar la vista del dashboard para incluir el contenedor React
cat > app/views/dashboard/index.html.erb << 'EOL'
<div id="react-app" class="h-screen w-full"></div>
EOL

# 11. Crear componente ViewComponent para el dashboard
rails generate component Dashboard

cat > app/components/dashboard_component.rb << 'EOL'
# frozen_string_literal: true

class DashboardComponent < ViewComponent::Base
  def initialize
    # Puedes pasar props a tu componente React aquí
  end
end
EOL

cat > app/components/dashboard_component.html.erb << 'EOL'
<div id="react-app" class="h-screen w-full"></div>
EOL

# 12. Actualizar las rutas para el dashboard
cat > config/routes.rb << 'EOL'
Rails.application.routes.draw do
  # Define your application routes per the DSL in https://guides.rubyonrails.org/routing.html

  # Reveal health status on /up that returns 200 if the app boots with no exceptions
  get "up" => "rails/health#show", as: :rails_health_check

  # Dashboard routes
  get 'dashboard', to: 'dashboard#index'
  
  # API routes for dashboard data
  namespace :api do
    namespace :v1 do
      resources :providers, only: [:index, :show] do
        collection do
          get :status
          get :latency
          get :success_rate
        end
      end
      
      resources :metrics, only: [:index] do
        collection do
          get :system_performance
          get :cache_stats
        end
      end
      
      resources :assets, only: [:index, :show] do
        collection do
          get :top_rated
          get :compare
        end
      end
      
      resources :reconciliation, only: [:index, :create, :update] do
        collection do
          get :strategies
          post :apply
        end
      end
    end
  end
  
  # Root path
  root to: 'dashboard#index'
end
EOL

echo "Configuración inicial completada. A continuación, puedes ejecutar tu servidor Rails:"
echo "bin/dev"
echo ""
echo "Recuerda ajustar el application.js y el package.json según sea necesario para tu entorno específico."
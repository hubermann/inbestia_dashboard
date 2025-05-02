Guía de Implementación de Páginas en inBestia Dashboard
Este documento describe el proceso correcto para agregar nuevas páginas al dashboard de inBestia tras la migración de Tailwind a Ant Design, asegurando que se mantenga la consistencia del layout y evitando problemas comunes.
Arquitectura General
El dashboard de inBestia está construido como una Single Page Application (SPA) usando React con Ant Design para los componentes de UI. La aplicación se sirve desde Rails, pero la mayor parte de la lógica de UI se ejecuta en el lado del cliente.
Estructura Clave

React App Principal: Todo el contenido se renderiza dentro de un único div con id react-app
Layout Principal: Todas las páginas comparten el mismo layout con sidebar, header y footer
Rutas React: La navegación se maneja internamente sin recargar la página completa

Creación de Nuevas Páginas
1. Crear el Componente React
Crear un nuevo componente en el directorio apropiado:
/app/javascript/components/NombrePagina/index.jsx
Ejemplo básico de estructura:
jsximport React, { useState, useEffect } from 'react';
import { 
  Card, 
  Row, 
  Col, 
  Typography,
  // Otros componentes Ant Design necesarios 
} from 'antd';

const { Title, Text } = Typography;

const NuevaPagina = () => {
  // Estado y efectos
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);

  useEffect(() => {
    // Cargar datos iniciales si es necesario
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      // Llamar API para obtener datos
      const response = await fetch('/api/v1/endpoint');
      const result = await response.json();
      if (result.success) {
        setData(result.data);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <Title level={2}>Título de la Nueva Página</Title>
      
      <Row gutter={[24, 24]}>
        <Col span={24}>
          <Card loading={loading}>
            {/* Contenido de la página */}
            <Text>Contenido de la página...</Text>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default NuevaPagina;
2. Agregar la Ruta en el Router de React
Modificar el archivo de rutas de React:
/app/javascript/routes.js
Ejemplo:
jsximport React, { lazy } from 'react';

// Importar los componentes con lazy loading
const Dashboard = lazy(() => import('./components/Dashboard'));
const AssetAnalysis = lazy(() => import('./components/AssetAnalysis'));
const NuevaPagina = lazy(() => import('./components/NuevaPagina'));

export const routes = [
  {
    path: '/',
    element: <Dashboard />,
  },
  {
    path: '/dashboard',
    element: <Dashboard />,
  },
  {
    path: '/analysis',
    element: <AssetAnalysis />,
  },
  {
    path: '/analysis/:id',
    element: <AssetAnalysis />,
  },
  {
    path: '/nueva-pagina',
    element: <NuevaPagina />,
  },
];
3. Agregar el Item en el Menú
Modificar el componente MainLayout.jsx para incluir la nueva página en el menú lateral:
jsx// En app/javascript/components/Layout/MainLayout.jsx

const menuItems = [
  {
    key: '/dashboard',
    icon: <DashboardOutlined />,
    label: <Link to="/dashboard">Inicio/Resumen</Link>,
  },
  // ... otros items existentes
  {
    key: '/nueva-pagina',
    icon: <AnotherOutlined />, // Usar el ícono apropiado
    label: <Link to="/nueva-pagina">Nueva Página</Link>,
  },
];
4. Crear la Ruta en Rails (Controlador y Vista)
Controlador:
Crear o modificar el controlador en Rails:
ruby# app/controllers/nueva_pagina_controller.rb
class NuevaPaginaController < ApplicationController
  def index
    # No es necesario preparar datos complejos aquí, ya que serán manejados por React
    # Solo configurar variables básicas para SEO o metadatos si es necesario
    @page_title = "Nueva Página - inBestia Dashboard"
  end
end
Vista:
Crear una vista mínima:
erb<%# app/views/nueva_pagina/index.html.erb %>
<%# Este archivo puede estar vacío, todo el contenido será renderizado por React %>
<% content_for :page_scripts do %>
  <%# Scripts específicos para esta página, si son necesarios %>
<% end %>
Ruta de Rails:
Agregar la ruta en config/routes.rb:
rubyRails.application.routes.draw do
  # ... otras rutas
  
  get 'nueva-pagina', to: 'nueva_pagina#index'
  
  # Siempre incluir una regla para redirigir rutas no reconocidas a la aplicación React
  get '*path', to: 'application#index', constraints: lambda { |req|
    req.path.exclude? 'rails/active_storage' and 
    req.path.exclude? 'cable' and
    req.path.exclude? 'api/'
  }
end
Manejo de Navegación y Estado
Navegación dentro de la Aplicación
Para la navegación dentro de la aplicación, NUNCA uses redirecciones tradicionales con window.location.href, ya que eso provocará una recarga completa de la página y perderás el estado.
En su lugar, usa el sistema de navegación de React Router:
jsximport { useNavigate } from 'react-router-dom';

const MiComponente = () => {
  const navigate = useNavigate();
  
  const handleClick = () => {
    // Navegar programáticamente
    navigate('/nueva-pagina');
  };
  
  return (
    <Button onClick={handleClick}>Ir a Nueva Página</Button>
  );
};
Manejo de Clicks en el Menú
En aplicación principal (application.js), asegúrate de que el manejo de los clicks en el menú lateral esté implementado correctamente:
jsx// Función para manejar la navegación del menú
const handleMenuNavigation = (event) => {
  const target = event.target.closest('a, .ant-menu-item');
  if (target) {
    const href = target.getAttribute('href');
    const dataKey = target.getAttribute('data-key');
    
    // Prevenir la navegación normal y manejarla dentro del SPA
    if (href && !href.startsWith('http')) {
      event.preventDefault();
      setActiveTab(href);
      window.history.pushState({}, '', href);
    }
  }
};
Integración de Layout
Estructura Principal del Layout
El layout principal está definido en app/javascript/components/Layout/MainLayout.jsx y contiene:

Sidebar (Sider) con el menú de navegación
Header con controles de usuario y notificaciones
Content para el contenido principal (donde se renderizan las páginas)
Footer con información del copyright

Definición del Layout Principal
En el componente App.jsx o application.js, se establece el layout principal:
jsxconst AppContent = () => {
  // Estados y hooks...
  
  return (
    <ConfigProvider theme={...}>
      <ErrorBoundary>
        <MainLayout isDarkMode={isDarkMode} onThemeChange={handleThemeChange}>
          <RouteChangeHandler />
          {/* Aquí va el contenido de las rutas */}
          <Suspense fallback={<LoadingFallback />}>
            <Routes location={location}>
              {routes.map((route) => (
                <Route
                  key={route.path}
                  path={route.path}
                  element={
                    <ErrorBoundary>
                      {route.element}
                    </ErrorBoundary>
                  }
                />
              ))}
            </Routes>
          </Suspense>
        </MainLayout>
      </ErrorBoundary>
    </ConfigProvider>
  );
};
Consideraciones Importantes
1. Evitar Contenido Duplicado
NUNCA renderices contenido complejo en las vistas de Rails que vaya a ser renderizado también por React. Esto causa problemas como:

Contenido duplicado
Problemas de layout (elementos fuera de su posición)
Inconsistencias visuales

Las vistas de Rails deben ser mínimas, dejando que React maneje toda la UI.
2. No Usar Múltiples Puntos de Montaje React
INCORRECTO:
erb<div id="react-app"></div>
<div id="otro-componente-mount"></div>
CORRECTO:
erb<div id="react-app"></div>
3. Manejo Adecuado del Yield
En el archivo application.html.erb, NO uses el yield principal, ya que causará contenido fuera del layout React:
INCORRECTO:
erb<div id="react-app"></div>
<%= yield %>
CORRECTO:
erb<div id="react-app"></div>
<%= yield :page_scripts %>
4. Inicialización Reactiva
Asegúrate de que el estado inicial de las páginas se determine correctamente basado en la URL actual:
jsxconst [activeTab, setActiveTab] = React.useState(() => {
  const path = window.location.pathname;
  if (path.startsWith('/analysis')) return '/analysis';
  if (path === '/') return '/dashboard';
  return path;
});
Flujo de Datos
Obtención de Datos desde la API
Para cada página, implementa llamadas a la API de forma consistente:
jsxconst fetchData = async () => {
  setLoading(true);
  try {
    const response = await fetch('/api/v1/endpoint');
    const data = await response.json();
    
    if (data.success) {
      setPageData(data.data);
    } else {
      setError(data.error || 'Error desconocido');
    }
  } catch (error) {
    console.error('Error fetching data:', error);
    setError('Error al conectar con el servidor');
  } finally {
    setLoading(false);
  }
};
Puntos de API en Rails
Define endpoints consistentes para tus APIs:
ruby# config/routes.rb
namespace :api do
  namespace :v1 do
    resources :providers, only: [:index, :show]
    resources :assets, only: [:index, :show]
    post 'asset_analysis/analyze', to: 'asset_analysis#analyze'
    
    # Nuevo endpoint para la nueva página
    resources :nueva_pagina, only: [:index, :show, :create, :update, :destroy]
  end
end
Solución de Problemas Comunes
Contenido Fuera del Layout Principal
Síntoma: El contenido aparece debajo del footer o fuera del layout principal.
Solución:

Asegúrate de que la vista Rails no tenga contenido HTML complejo
Elimina cualquier div adicional de montaje React
Verifica que solo estés usando <%= yield :page_scripts %> y no <%= yield %>

Navegación Recarga la Página Completa
Síntoma: Al hacer clic en elementos del menú, la página se recarga completamente.
Solución:

Verifica que estés utilizando el sistema de navegación de React Router
Implementa correctamente el manejador de eventos handleMenuNavigation para prevenir el comportamiento por defecto
Usa window.history.pushState en lugar de window.location.href

Problemas con Rutas Anidadas
Síntoma: Las rutas anidadas como /analysis/:id no funcionan correctamente.
Solución:

Implementa correctamente las rutas anidadas en React Router
Configura las restricciones adecuadas en las rutas de Rails
Maneja tanto la ruta principal (/analysis) como la anidada (/analysis/:id) en el mismo componente

Ejemplo Completo
Para ilustrar todo lo anterior, a continuación se muestra un ejemplo completo de implementación de una nueva página "Market Overview":
1. Componente React
jsx// app/javascript/components/MarketOverview/index.jsx
import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Typography, Table, Spin, Alert, Statistic } from 'antd';
import { ArrowUpOutlined, ArrowDownOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;

const MarketOverview = () => {
  const [loading, setLoading] = useState(true);
  const [marketData, setMarketData] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchMarketData();
  }, []);

  const fetchMarketData = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/v1/market/overview');
      const data = await response.json();
      
      if (data.success) {
        setMarketData(data.data);
      } else {
        setError(data.error || 'Error al cargar datos de mercado');
      }
    } catch (error) {
      console.error('Error fetching market data:', error);
      setError('Error de conexión');
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    {
      title: 'Índice',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: 'Valor',
      dataIndex: 'value',
      key: 'value',
    },
    {
      title: 'Cambio',
      dataIndex: 'change',
      key: 'change',
      render: (change) => {
        const isPositive = change > 0;
        return (
          <Text style={{ color: isPositive ? '#52c41a' : '#ff4d4f' }}>
            {isPositive ? '+' : ''}{change}%
            {isPositive ? <ArrowUpOutlined /> : <ArrowDownOutlined />}
          </Text>
        );
      },
    },
  ];

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <Spin size="large" />
        <p>Cargando datos de mercado...</p>
      </div>
    );
  }

  if (error) {
    return (
      <Alert
        message="Error"
        description={error}
        type="error"
        showIcon
      />
    );
  }

  return (
    <div>
      <Title level={2}>Visión General del Mercado</Title>
      
      <Row gutter={[24, 24]}>
        <Col span={24} md={8}>
          <Card>
            <Statistic
              title="S&P 500"
              value={marketData.sp500?.value || 0}
              precision={2}
              valueStyle={{ color: marketData.sp500?.change > 0 ? '#3f8600' : '#cf1322' }}
              prefix={marketData.sp500?.change > 0 ? <ArrowUpOutlined /> : <ArrowDownOutlined />}
              suffix="%"
            />
          </Card>
        </Col>
        
        <Col span={24} md={8}>
          <Card>
            <Statistic
              title="NASDAQ"
              value={marketData.nasdaq?.value || 0}
              precision={2}
              valueStyle={{ color: marketData.nasdaq?.change > 0 ? '#3f8600' : '#cf1322' }}
              prefix={marketData.nasdaq?.change > 0 ? <ArrowUpOutlined /> : <ArrowDownOutlined />}
              suffix="%"
            />
          </Card>
        </Col>
        
        <Col span={24} md={8}>
          <Card>
            <Statistic
              title="DOW JONES"
              value={marketData.dowjones?.value || 0}
              precision={2}
              valueStyle={{ color: marketData.dowjones?.change > 0 ? '#3f8600' : '#cf1322' }}
              prefix={marketData.dowjones?.change > 0 ? <ArrowUpOutlined /> : <ArrowDownOutlined />}
              suffix="%"
            />
          </Card>
        </Col>
      </Row>
      
      <Row gutter={[24, 24]} style={{ marginTop: 24 }}>
        <Col span={24}>
          <Card title="Índices de Mercado">
            <Table
              columns={columns}
              dataSource={marketData.indices || []}
              rowKey="id"
              pagination={false}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default MarketOverview;
2. Ruta React
jsx// app/javascript/routes.js
import React, { lazy } from 'react';

const Dashboard = lazy(() => import('./components/Dashboard'));
const AssetAnalysis = lazy(() => import('./components/AssetAnalysis'));
const MarketOverview = lazy(() => import('./components/MarketOverview'));

export const routes = [
  {
    path: '/',
    element: <Dashboard />,
  },
  {
    path: '/dashboard',
    element: <Dashboard />,
  },
  {
    path: '/analysis',
    element: <AssetAnalysis />,
  },
  {
    path: '/analysis/:id',
    element: <AssetAnalysis />,
  },
  {
    path: '/market',
    element: <MarketOverview />,
  },
];
3. Menú Item
jsx// En app/javascript/components/Layout/MainLayout.jsx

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
    key: '/market',
    icon: <LineChartOutlined />,
    label: <Link to="/market">Visión General del Mercado</Link>,
  },
  // ... otros items
];
4. Controlador y Vista Rails
ruby# app/controllers/market_controller.rb
class MarketController < ApplicationController
  def index
    @page_title = "Visión General del Mercado - inBestia Dashboard"
  end
end
erb<%# app/views/market/index.html.erb %>
<%# Vista mínima, todo el contenido será renderizado por React %>
5. API Endpoint
ruby# app/controllers/api/v1/market_controller.rb
module Api
  module V1
    class MarketController < ApiController
      def overview
        # Lógica para obtener datos del mercado
        # Puedes conectarte a tus proveedores de datos aquí
        
        # Datos de ejemplo
        market_data = {
          sp500: { value: 4255.15, change: 0.35 },
          nasdaq: { value: 13123.98, change: -0.76 },
          dowjones: { value: 32803.47, change: 0.23 },
          indices: [
            { id: 1, name: 'S&P 500', value: 4255.15, change: 0.35 },
            { id: 2, name: 'NASDAQ', value: 13123.98, change: -0.76 },
            { id: 3, name: 'DOW JONES', value: 32803.47, change: 0.23 },
            { id: 4, name: 'RUSSELL 2000', value: 1961.22, change: -0.12 },
            { id: 5, name: 'VIX', value: 21.15, change: 3.45 }
          ]
        }
        
        render json: { success: true, data: market_data }
      rescue => e
        render json: { success: false, error: e.message }
      end
    end
  end
end
6. Ruta Rails
ruby# config/routes.rb
Rails.application.routes.draw do
  # Rutas principales
  root 'dashboard#index'
  get 'dashboard', to: 'dashboard#index'
  get 'analysis', to: 'analysis#index'
  get 'analysis/:id', to: 'analysis#show'
  get 'market', to: 'market#index'
  
  # API
  namespace :api do
    namespace :v1 do
      resources :providers, only: [:index, :show]
      resources :assets, only: [:index, :show]
      post 'asset_analysis/analyze', to: 'asset_analysis#analyze'
      get 'market/overview', to: 'market#overview'
    end
  end
  
  # Fallback para rutas no reconocidas
  get '*path', to: 'application#index', constraints: lambda { |req|
    req.path.exclude? 'rails/active_storage' and 
    req.path.exclude? 'cable' and
    req.path.exclude? 'api/'
  }
end
Conclusión
Seguir este patrón asegurará que todas las páginas nuevas se integren correctamente en el layout principal y evitará los problemas comunes de contenido duplicado o fuera de posición. Recuerda:

El contenido principal siempre debe renderizarse a través de React
Las vistas de Rails deben ser mínimas
Nunca uses redirecciones tradicionales dentro de la aplicación
Configura adecuadamente las rutas tanto en React como en Rails

Si sigues estas directrices, podrás mantener un dashboard coherente y funcional con Ant Design.
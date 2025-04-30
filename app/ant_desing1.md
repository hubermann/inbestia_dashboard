# Guía de Integración de Componentes Ant Design en Rails

Esta guía explica cómo integrar los componentes React con Ant Design en tu aplicación Ruby on Rails existente para el proyecto inBestia Dashboard.

## 1. Preparación del entorno

### Instalar dependencias

Ejecuta desde la raíz del proyecto:

```bash
# Añadir React y react-rails para integración con Rails
bundle add react-rails
rails g react:install

# Instalar dependencias de Ant Design y otras librerías JavaScript
yarn add antd @ant-design/icons @ant-design/pro-components \
  react react-dom \
  chart.js react-chartjs-2 recharts \
  dayjs lodash
```

### Configurar esbuild para procesar CSS

Modifica el script de build en `package.json` para manejar los estilos de Ant Design:

```json
"scripts": {
  "build": "esbuild app/javascript/*.* --bundle --sourcemap --format=esm --loader:.css=css --outdir=app/assets/builds --public-path=/assets"
}
```

## 2. Estructura del proyecto para los componentes React

Organiza tu código siguiendo esta estructura:

```
app/javascript/
├── components/
│   ├── Dashboard/
│   │   ├── SystemStatus/
│   │   │   └── ProviderStatusDashboard.jsx
│   │   ├── DataQuality/
│   │   │   └── DataQualityAnalysis.jsx
│   │   └── Financial/
│   │       └── FinancialAnalysis.jsx
│   └── Layout/
│       └── MainLayout.jsx
├── hooks/
├── services/
└── utils/
```

## 3. Integración con ViewComponent

Para una mejor integración con Rails, utilizaremos ViewComponent para encapsular nuestros componentes React:

### Crear un componente base para la UI de Ant Design

```ruby
# app/components/ant_design_component.rb
class AntDesignComponent < ViewComponent::Base
  def initialize(component_name:, props: {})
    @component_name = component_name
    @props = props
  end
  
  def react_component
    helpers.react_component(@component_name, @props)
  end
end
```

```erb
<!-- app/components/ant_design_component.html.erb -->
<div class="ant-design-component">
  <%= react_component %>
</div>
```

### Crear componentes específicos para cada sección

```ruby
# app/components/provider_status_component.rb
class ProviderStatusComponent < AntDesignComponent
  def initialize(props: {})
    super(component_name: "ProviderStatusDashboard", props: props)
  end
end
```

```ruby
# app/components/data_quality_component.rb
class DataQualityComponent < AntDesignComponent
  def initialize(props: {})
    super(component_name: "DataQualityAnalysis", props: props)
  end
end
```

```ruby
# app/components/financial_analysis_component.rb
class FinancialAnalysisComponent < AntDesignComponent
  def initialize(props: {})
    super(component_name: "FinancialAnalysis", props: props)
  end
end
```

## 4. Configurar controladores y rutas

### Controladores para las distintas secciones

```ruby
# app/controllers/dashboard_controller.rb
class DashboardController < ApplicationController
  def index
    # Vista principal del dashboard
  end
  
  def system_status
    # Vista de estado del sistema
  end
  
  def data_quality
    # Vista de calidad de datos
  end
  
  def financial_analysis
    # Vista de análisis financiero
  end
end
```

### Configurar rutas

```ruby
# config/routes.rb
Rails.application.routes.draw do
  # Dashboard routes
  get 'dashboard', to: 'dashboard#index'
  get 'dashboard/system-status', to: 'dashboard#system_status'
  get 'dashboard/data-quality', to: 'dashboard#data_quality'
  get 'dashboard/financial-analysis', to: 'dashboard#financial_analysis'
  
  # API routes para los datos
  namespace :api do
    namespace :v1 do
      resources :providers, only: [:index, :show] do
        collection do
          get :status
        end
      end
      
      resources :data_quality, only: [:index] do
        collection do
          get :outliers
          get :coverage
        end
      end
      
      resources :financial, only: [:index] do
        collection do
          get :top_assets
          get :asset_scores
        end
      end
    end
  end
  
  root to: 'dashboard#index'
end
```

## 5. Crear vistas para cada sección

### Vista principal

```erb
<!-- app/views/dashboard/index.html.erb -->
<div id="dashboard-root">
  <%= render(AntDesignComponent.new(component_name: "App", props: {})) %>
</div>
```

### Vistas para secciones específicas

```erb
<!-- app/views/dashboard/system_status.html.erb -->
<div class="dashboard-section">
  <h1>Estado del Sistema</h1>
  <%= render(ProviderStatusComponent.new) %>
</div>
```

```erb
<!-- app/views/dashboard/data_quality.html.erb -->
<div class="dashboard-section">
  <h1>Análisis de Calidad de Datos</h1>
  <%= render(DataQualityComponent.new) %>
</div>
```

```erb
<!-- app/views/dashboard/financial_analysis.html.erb -->
<div class="dashboard-section">
  <h1>Análisis Financiero</h1>
  <%= render(FinancialAnalysisComponent.new) %>
</div>
```

## 6. Crear servicios para obtener datos desde el backend

### Implementar servicios en Ruby para proveer datos a la API

```ruby
# app/services/provider_status_service.rb
class ProviderStatusService
  def self.get_status
    # Lógica para obtener el estado de los proveedores
    {
      providers: [
        {
          name: 'Alpha Vantage',
          status: 'active',
          uptime: 99.8,
          api_limit: 80,
          requests_today: 432,
          total_limit: 500,
          latency: 245,
          success_rate: 98.5
        },
        # Más proveedores...
      ]
    }
  end
end
```

### Crear controladores de API para servir los datos

```ruby
# app/controllers/api/v1/providers_controller.rb
module Api
  module V1
    class ProvidersController < ApplicationController
      def index
        render json: { providers: Provider.all }
      end
      
      def status
        render json: ProviderStatusService.get_status
      end
      
      def show
        provider = Provider.find_by(name: params[:id])
        render json: { provider: provider }
      end
    end
  end
end
```

## 7. Integrar WebSockets para actualizaciones en tiempo real

### Configurar Action Cable

```ruby
# app/channels/dashboard_channel.rb
class DashboardChannel < ApplicationCable::Channel
  def subscribed
    stream_from "dashboard_updates"
  end
  
  def unsubscribed
    # Cleanup
  end
end
```

### Crear servicio para emitir actualizaciones

```ruby
# app/services/dashboard_broadcast_service.rb
class DashboardBroadcastService
  def self.broadcast_provider_status
    ActionCable.server.broadcast(
      'dashboard_updates',
      {
        type: 'provider_status_update',
        data: ProviderStatusService.get_status
      }
    )
  end
  
  def self.broadcast_data_quality_metrics
    ActionCable.server.broadcast(
      'dashboard_updates',
      {
        type: 'data_quality_update',
        data: DataQualityService.get_metrics
      }
    )
  end
end
```

### Implementar listener en React

```javascript
// app/javascript/hooks/useActionCable.js
import { useEffect, useState } from 'react';
import consumer from '../channels/consumer';

export function useActionCable(channel, onReceived) {
  const [subscription, setSubscription] = useState(null);
  
  useEffect(() => {
    const subscription = consumer.subscriptions.create(channel, {
      received: onReceived
    });
    
    setSubscription(subscription);
    
    return () => {
      subscription.unsubscribe();
    };
  }, [channel, onReceived]);
  
  return subscription;
}
```

## 8. Servicios para comunicación con la API

```javascript
// app/javascript/services/api.js
const BASE_URL = '/api/v1';

export const api = {
  // Providers
  getProviders: () => fetch(`${BASE_URL}/providers`).then(res => res.json()),
  getProviderStatus: () => fetch(`${BASE_URL}/providers/status`).then(res => res.json()),
  
  // Data Quality
  getDataQuality: () => fetch(`${BASE_URL}/data_quality`).then(res => res.json()),
  getOutliers: () => fetch(`${BASE_URL}/data_quality/outliers`).then(res => res.json()),
  
  // Financial
  getTopAssets: () => fetch(`${BASE_URL}/financial/top_assets`).then(res => res.json()),
  getAssetScores: (symbol) => fetch(`${BASE_URL}/financial/asset_scores?symbol=${symbol}`).then(res => res.json()),
};
```

## 9. Integración con trabajos en segundo plano

### Configurar Sidekiq para tareas programadas

```ruby
# app/sidekiq/data_sync_job.rb
class DataSyncJob
  include Sidekiq::Job
  
  def perform(provider = nil)
    if provider
      # Sincronizar datos de un proveedor específico
      SyncService.sync_provider(provider)
    else
      # Sincronizar datos de todos los proveedores
      SyncService.sync_all
    end
    
    # Actualizar el dashboard mediante WebSockets
    DashboardBroadcastService.broadcast_provider_status
    DashboardBroadcastService.broadcast_data_quality_metrics
  end
end
```

### Programar tareas con Whenever

```ruby
# config/schedule.rb
every 15.minutes do
  runner "DataSyncJob.perform_async"
end

every 1.day, at: '2:30 am' do
  runner "DataBackfillJob.perform_async"
end
```

## 10. Optimización y consideraciones para producción

### Configurar optimización para producción

```bash
# En producción, asegúrate de compilar activos con:
RAILS_ENV=production bundle exec rails assets:precompile
```

### Configurar caché para reducir solicitudes API

```javascript
// app/javascript/services/cache.js
export class ApiCache {
  constructor(ttl = 60000) { // TTL en milisegundos (default: 1 minuto)
    this.cache = {};
    this.ttl = ttl;
  }
  
  async get(key, fetchFn) {
    const now = Date.now();
    
    // Si no está en caché o está expirado
    if (!this.cache[key] || (now - this.cache[key].timestamp > this.ttl)) {
      try {
        const data = await fetchFn();
        this.cache[key] = {
          data,
          timestamp: now
        };
      } catch (error) {
        // Si falla la solicitud, usar datos en caché expirados si existen
        if (this.cache[key]) {
          console.warn(`Error fetching fresh data for ${key}, using stale cache.`);
        } else {
          throw error;
        }
      }
    }
    
    return this.cache[key].data;
  }
  
  invalidate(key) {
    delete this.cache[key];
  }
  
  invalidateAll() {
    this.cache = {};
  }
}

// Uso:
// const apiCache = new ApiCache();
// const data = await apiCache.get('providers', api.getProviders);
```

## Ejemplo de implementación

### Actualizar un componente React para usar los servicios

```jsx
// app/javascript/components/Dashboard/SystemStatus/ProviderStatusDashboard.jsx
import React, { useState, useEffect } from 'react';
import { Card, Row, Col, ... } from 'antd';
import { api } from '../../../services/api';
import { ApiCache } from '../../../services/cache';
import { useActionCable } from '../../../hooks/useActionCable';

const apiCache = new ApiCache(30000); // 30 segundos TTL

const ProviderStatusDashboard = () => {
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Cargar datos iniciales
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const data = await apiCache.get('provider_status', api.getProviderStatus);
        setProviders(data.providers);
      } catch (error) {
        console.error('Error fetching provider status:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, []);
  
  // Suscribirse a actualizaciones en tiempo real
  useActionCable('DashboardChannel', (data) => {
    if (data.type === 'provider_status_update') {
      setProviders(data.data.providers);
      // Actualizar la caché con los nuevos datos
      apiCache.cache['provider_status'] = {
        data: data.data,
        timestamp: Date.now()
      };
    }
  });
  
  // Renderizar el componente...
}

export default ProviderStatusDashboard;
```

## Conclusión y siguientes pasos

1. **Enfoque incremental**: Comienza implementando una sección a la vez, comenzando con el layout principal y el estado del sistema
2. **Testing**: Implementa pruebas unitarias para los servicios de Rails y tests de integración para los componentes React
3. **Documentación**: Mantén documentación actualizada sobre la estructura del proyecto y cómo añadir nuevos componentes
4. **Optimización**: Una vez implementada la funcionalidad básica, optimiza el rendimiento con técnicas como code-splitting y lazy loading

### Orden recomendado de implementación:

1. Layout principal y navegación
2. Panel de estado de proveedores
3. Análisis de calidad de datos
4. Análisis financiero
5. Herramientas de administración
6. Funcionalidades avanzadas de personalización
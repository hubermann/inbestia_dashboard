# Plan de Implementación para inBestia Dashboard usando Ant Design

## Resumen Ejecutivo

Este documento detalla el plan para implementar Ant Design en el dashboard de inBestia, manteniendo la compatibilidad con la configuración Docker existente y optimizando el rendimiento.

## Fase 1: Configuración y Estructura Base (2 semanas)

### 1.1 Integración con Docker Existente

1. **Mantener Dockerfile Actual**
   ```dockerfile
   # Mantener la configuración base existente
   ARG RUBY_VERSION=3.2.2
   FROM registry.docker.com/library/ruby:$RUBY_VERSION-slim as base
   
   # Agregar soporte para Ant Design en la etapa de build existente
   FROM base as build
   RUN apt-get update -qq && \
       apt-get install --no-install-recommends -y \
       build-essential curl git libpq-dev libvips \
       node-gyp pkg-config python-is-python3 less

   # Mantener la instalación de Node y Yarn como está
   ARG NODE_VERSION=18.19.0
   ARG YARN_VERSION=1.22.22
   
   # Agregar instalación de dependencias de Ant Design
   COPY package.json yarn.lock ./
   RUN yarn install --frozen-lockfile
   ```

2. **Actualizar docker-compose.yml manteniendo configuración**
   ```yaml
   services:
     rails:
       # Mantener configuración existente
       command: >
         bash -c "apt-get update -qq &&
         apt-get install -y build-essential libpq-dev nodejs npm git curl iputils-ping net-tools &&
         npm install -g yarn &&
         rm -f tmp/pids/server.pid &&
         bundle install &&
         yarn install &&
         yarn build:dev &&  # Nuevo script para desarrollo
         bin/rails db:prepare &&
         bin/rails server -b 0.0.0.0"
       environment:
         # Mantener variables existentes
         - DATABASE_URL=postgres://postgres:postgres@db:5432/inbestia_dashboard_development
         - INBESTIA_API_URL=http://host.docker.internal:8080
         - INBESTIA_API_KEY=inbestia2025key
         - INBESTIA_API_TIMEOUT=30
         - USE_MOCK_API=false
         # Agregar variables para desarrollo de React/Ant Design
         - NODE_ENV=development
         - WEBPACKER_DEV_SERVER_HOST=0.0.0.0
   ```

### 1.2 Configuración de Build y Assets

1. **Actualizar package.json**
   ```json
   {
     "name": "app",
     "private": true,
     "scripts": {
       "build": "esbuild app/javascript/*.* --bundle --sourcemap --format=esm --outdir=app/assets/builds --public-path=/assets",
       "build:dev": "esbuild app/javascript/*.* --bundle --sourcemap --format=esm --outdir=app/assets/builds --public-path=/assets --watch",
       "build:prod": "RAILS_ENV=production esbuild app/javascript/*.* --bundle --minify --format=esm --outdir=app/assets/builds --public-path=/assets"
     },
     "dependencies": {
       "antd": "^5.0.0",
       "@ant-design/icons": "^5.0.0",
       "@ant-design/pro-components": "^5.0.0",
       "react": "^18.0.0",
       "react-dom": "^18.0.0",
       "@reduxjs/toolkit": "^2.0.0",
       "react-redux": "^9.0.0",
       // Mantener dependencias existentes
       "@hotwired/stimulus": "^3.2.2",
       "@hotwired/turbo-rails": "^8.0.13",
       "@rails/actioncable": "^7.0.6",
       "chart.js": "^4.4.0",
       "chartkick": "^5.0.1"
     }
   }
   ```

2. **Configuración de esbuild para optimización**
   ```javascript
   // config/esbuild.config.js
   const esbuild = require('esbuild');
   const path = require('path');

   const isProd = process.env.RAILS_ENV === 'production';

   async function build() {
     const context = await esbuild.context({
       entryPoints: ['app/javascript/application.js'],
       bundle: true,
       sourcemap: !isProd,
       outdir: path.join(process.cwd(), 'app/assets/builds'),
       publicPath: '/assets',
       loader: {
         '.js': 'jsx',
         '.png': 'file',
         '.svg': 'file',
         '.ttf': 'file',
       },
       splitting: true,
       format: 'esm',
       minify: isProd,
       target: ['es2020'],
       plugins: [
         // Plugin para CSS Modules
         {
           name: 'css-module',
           setup(build) {
             build.onResolve({ filter: /\.module\.css$/ }, args => ({
               path: args.path,
               namespace: 'css-module',
             }));
           },
         },
       ],
     });

     if (process.argv.includes('--watch')) {
       await context.watch();
     } else {
       await context.rebuild();
       await context.dispose();
     }
   }

   build().catch(e => {
     console.error(e);
     process.exit(1);
   });
   ```

### 1.3 Estructura de Componentes Optimizada

1. **Configuración de Store con Redux Toolkit**
   ```javascript
   // app/javascript/store/index.js
   import { configureStore } from '@reduxjs/toolkit';
   import { setupListeners } from '@reduxjs/toolkit/query';
   import { metricsApi } from './services/metrics';

   export const store = configureStore({
     reducer: {
       [metricsApi.reducerPath]: metricsApi.reducer,
     },
     middleware: (getDefault) => 
       getDefault().concat(metricsApi.middleware),
   });

   setupListeners(store.dispatch);
   ```

2. **API Service con RTK Query**
   ```javascript
   // app/javascript/store/services/metrics.js
   import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

   export const metricsApi = createApi({
     reducerPath: 'metricsApi',
     baseQuery: fetchBaseQuery({ baseUrl: '/api/v1/' }),
     endpoints: (builder) => ({
       getSystemMetrics: builder.query({
         query: () => 'system_metrics',
         providesTags: ['SystemMetrics'],
       }),
       getProviderStatus: builder.query({
         query: () => 'provider_status',
         providesTags: ['ProviderStatus'],
       }),
     }),
   });

   export const {
     useGetSystemMetricsQuery,
     useGetProviderStatusQuery,
   } = metricsApi;
   ```

## Fase 2: Implementación de Componentes (3 semanas)

### 2.1 Componentes Base con Code Splitting

1. **Layout Principal con Lazy Loading**
   ```javascript
   // app/javascript/components/App.jsx
   import React, { Suspense } from 'react';
   import { Spin } from 'antd';
   import { Provider } from 'react-redux';
   import { store } from '../store';

   const Dashboard = React.lazy(() => import('./Dashboard'));
   const SystemHealth = React.lazy(() => import('./SystemHealth'));
   const Analytics = React.lazy(() => import('./Analytics'));

   const App = () => (
     <Provider store={store}>
       <Suspense fallback={<Spin size="large" />}>
         <Routes>
           <Route path="/" element={<Dashboard />} />
           <Route path="/health" element={<SystemHealth />} />
           <Route path="/analytics" element={<Analytics />} />
         </Routes>
       </Suspense>
     </Provider>
   );
   ```

2. **Componentes Optimizados**
   ```javascript
   // app/javascript/components/Dashboard/SystemMetrics.jsx
   import React from 'react';
   import { Card, Row, Col, Statistic } from 'antd';
   import { useGetSystemMetricsQuery } from '../../store/services/metrics';

   export const SystemMetrics = () => {
     const { data, isLoading } = useGetSystemMetricsQuery();

     if (isLoading) return <Spin />;

     return (
       <Row gutter={[16, 16]}>
         {data?.metrics.map(metric => (
           <Col key={metric.id} xs={24} sm={12} lg={6}>
             <Card>
               <Statistic
                 title={metric.title}
                 value={metric.value}
                 precision={2}
                 suffix="%"
               />
             </Card>
           </Col>
         ))}
       </Row>
     );
   };
   ```

### 2.2 Integración con WebSockets

1. **Canal de ActionCable para Métricas en Tiempo Real**
   ```javascript
   // app/javascript/channels/metrics_channel.js
   import consumer from "./consumer";
   import { store } from '../store';
   import { metricsApi } from '../store/services/metrics';

   consumer.subscriptions.create("MetricsChannel", {
     received(data) {
       store.dispatch(
         metricsApi.util.updateQueryData(
           'getSystemMetrics',
           undefined,
           (draft) => {
             Object.assign(draft, data);
           }
         )
       );
     }
   });
   ```

## Fase 3: Optimización y Testing (2 semanas)

### 3.1 Optimización de Performance

1. **Configuración de Cache**
   ```javascript
   // app/javascript/utils/cache.js
   import { setupCache } from '@rtk-query/rtk-query/cache';
   import { metricsApi } from '../store/services/metrics';

   setupCache({
     api: metricsApi,
     ttl: 60, // Cache por 60 segundos
   });
   ```

2. **Optimización de Imágenes y Assets**
   ```javascript
   // config/environments/production.rb
   Rails.application.configure do
     # Habilitar compresión gzip
     config.middleware.use Rack::Deflater
     
     # Configurar CDN si está disponible
     config.action_controller.asset_host = ENV['ASSET_HOST']
   end
   ```

### 3.2 Testing

1. **Tests de Componentes**
   ```javascript
   // app/javascript/components/__tests__/SystemMetrics.test.jsx
   import { render, screen } from '@testing-library/react';
   import { SystemMetrics } from '../Dashboard/SystemMetrics';

   describe('SystemMetrics', () => {
     it('renders metrics correctly', () => {
       render(<SystemMetrics />);
       expect(screen.getByText('CPU Usage')).toBeInTheDocument();
     });
   });
   ```

## Consideraciones Finales

1. **Compatibilidad con Docker**
   - Mantener los volúmenes y configuración existente
   - No modificar la estructura de red Docker
   - Preservar las variables de entorno actuales

2. **Performance**
   - Implementar code splitting para reducir el bundle inicial
   - Utilizar lazy loading para componentes grandes
   - Mantener el cache de datos optimizado

3. **Mantenibilidad**
   - Documentar todos los componentes nuevos
   - Mantener la estructura de directorios clara
   - Seguir las convenciones de nombres existentes
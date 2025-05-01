# Guía de Migración de Tailwind CSS a Ant Design

## Introducción

Este documento proporciona instrucciones detalladas sobre cómo migrar componentes de Tailwind CSS a Ant Design en el proyecto inBestia Dashboard.

## Preparación del Entorno

### 1. Asegúrate de tener la configuración correcta

Antes de comenzar la migración, verifica que tengas la configuración necesaria:

```bash
# Verificar directorios y permisos
node scripts/verify-assets.js

# Limpiar archivos antiguos si es necesario
yarn clean

# Reconstruir assets
yarn build:dev
```

### 2. Ejecutar el servidor en modo desarrollo

```bash
# Iniciar en modo desarrollo
bin/dev

# O si prefieres usar Docker
docker-compose up -d
```

## Proceso de Migración para Componentes

### 1. Migración de Componentes Individuales

Para cada componente que necesites migrar, sigue estos pasos:

1. **Identificar el componente Tailwind**:
   - Analiza el HTML/ERB actual y las clases de Tailwind utilizadas
   - Identifica la funcionalidad que necesitas replicar

2. **Buscar el componente equivalente en Ant Design**:
   - Consulta la [documentación oficial de Ant Design](https://ant.design/components/overview/)
   - Identifica el componente que mejor se adapte a tus necesidades

3. **Crear el nuevo componente React**:
   - Crea un nuevo archivo JSX en `app/javascript/components/`
   - Importa los componentes necesarios de Ant Design
   - Crea la estructura básica del componente

4. **Migrar la funcionalidad**:
   - Convierte las clases Tailwind a propiedades de estilo de Ant Design
   - Reemplaza elementos HTML con componentes Ant Design
   - Asegúrate de mantener toda la funcionalidad existente

### 2. Ejemplo de Migración: Botón

**Componente con Tailwind:**

```html
<button class="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded">
  Enviar
</button>
```

**Componente con Ant Design:**

```jsx
import React from 'react';
import { Button } from 'antd';

const SubmitButton = ({ onClick }) => {
  return (
    <Button type="primary" onClick={onClick}>
      Enviar
    </Button>
  );
};

export default SubmitButton;
```

### 3. Ejemplo de Migración: Card

**Componente con Tailwind:**

```html
<div class="max-w-sm rounded overflow-hidden shadow-lg">
  <div class="px-6 py-4">
    <div class="font-bold text-xl mb-2">Título de la Card</div>
    <p class="text-gray-700 text-base">
      Contenido de la card con información importante.
    </p>
  </div>
</div>
```

**Componente con Ant Design:**

```jsx
import React from 'react';
import { Card } from 'antd';

const InfoCard = ({ title, content }) => {
  return (
    <Card title={title} style={{ width: 300 }}>
      <p>{content}</p>
    </Card>
  );
};

export default InfoCard;
```

## Migración de Layouts

### 1. Layout Principal

Para el layout principal de la aplicación, Ant Design proporciona componentes específicos:

```jsx
import React, { useState } from 'react';
import { Layout, Menu } from 'antd';
import {
  MenuUnfoldOutlined,
  MenuFoldOutlined,
  UserOutlined,
  LineChartOutlined,
  DatabaseOutlined,
} from '@ant-design/icons';

const { Header, Sider, Content } = Layout;

const MainLayout = ({ children }) => {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider trigger={null} collapsible collapsed={collapsed}>
        <div className="logo" />
        <Menu theme="dark" mode="inline" defaultSelectedKeys={['1']}>
          <Menu.Item key="1" icon={<UserOutlined />}>
            Dashboard
          </Menu.Item>
          <Menu.Item key="2" icon={<LineChartOutlined />}>
            Análisis
          </Menu.Item>
          <Menu.Item key="3" icon={<DatabaseOutlined />}>
            Proveedores
          </Menu.Item>
        </Menu>
      </Sider>
      <Layout className="site-layout">
        <Header className="site-layout-background" style={{ padding: 0 }}>
          {React.createElement(collapsed ? MenuUnfoldOutlined : MenuFoldOutlined, {
            className: 'trigger',
            onClick: () => setCollapsed(!collapsed),
          })}
        </Header>
        <Content
          className="site-layout-background"
          style={{
            margin: '24px 16px',
            padding: 24,
            minHeight: 280,
          }}
        >
          {children}
        </Content>
      </Layout>
    </Layout>
  );
};

export default MainLayout;
```

## Solución de Problemas Comunes

### 1. Problema: Errores de Chunks en esbuild

Si recibes errores de carga de chunks en el navegador:

1. **Verifica la configuración de esbuild**:
   - Asegúrate de que la configuración de `splitting: true` está correcta
   - Verifica que `chunkNames` y `assetNames` están configurados correctamente

2. **Solución rápida**:
   ```bash
   yarn clean && yarn build:dev
   ```

3. **Verificar cambios en application.html.erb**:
   - Asegúrate de que el script se carga como módulo ESM:
   ```html
   <script type="module" src="/assets/application.js"></script>
   ```

### 2. Problema: Estilos no se aplican correctamente

Si los componentes de Ant Design no se ven correctamente:

1. **Verifica la carga de CSS de Ant Design**:
   - Asegúrate de que has importado el CSS de Ant Design:
   ```jsx
   import 'antd/dist/reset.css';
   ```

2. **Solución**:
   - Añade el CSS de Ant Design a través de CDN en application.html.erb:
   ```html
   <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/antd/5.15.3/reset.min.css" />
   ```

### 3. Problema: Conflictos entre Tailwind y Ant Design

Durante la transición, pueden existir conflictos de estilos:

1. **Priorizar estilos**:
   - Usa `!important` con precaución cuando sea necesario
   - Considera el uso de `styled-components` para aislar estilos

2. **Enfocar migración por secciones**:
   - Migra una sección completa a la vez en lugar de componentes dispersos
   - Esto reduce la posibilidad de conflictos de estilos

## Recursos Útiles

- [Documentación de Ant Design](https://ant.design/docs/react/introduce)
- [Ejemplos de Layouts de Ant Design](https://ant.design/components/layout)
- [Guía de Migración de Estilos CSS](https://ant.design/docs/react/migration-v5)
- [Configuración de esbuild](https://esbuild.github.io/api/)

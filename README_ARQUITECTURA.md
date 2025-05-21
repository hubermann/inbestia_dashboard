# Nueva Arquitectura de inBestia Dashboard

## Visión General

La aplicación inBestia Dashboard ha migrado de una Aplicación de Página Única (SPA) a un enfoque híbrido Rails + React, donde:

- Cada página es servida por Rails y carga su propio JavaScript específico
- Los componentes React se montan individualmente en cada página
- La navegación utiliza Turbo para transiciones fluidas
- El layout general (encabezado y barra lateral) es compartido por todas las páginas

## Estructura de Archivos

```
app/
├── javascript/
│   ├── controllers/         # Controladores Stimulus si son necesarios
│   ├── pages/               # Componentes React específicos de cada página
│   │   ├── dashboard.js     # Componente principal para la página Dashboard
│   │   ├── asset_analysis.js # Componente principal para Asset Analysis
│   │   └── ...
│   ├── dashboard.js         # Bundle para la página Dashboard
│   ├── asset_analysis.js    # Bundle para la página Asset Analysis
│   ├── system_monitoring.js # Bundle para la página System Monitoring
│   ├── layout_bundle.js     # Bundle para el layout compartido (sidebar + header)
│   └── application.js       # Entry point principal
├── views/
│   ├── layouts/
│   │   └── inbestia_dashboard.html.erb  # Layout principal
│   ├── dashboard/
│   │   └── index.html.erb   # Vista para Dashboard
│   ├── asset_analysis/
│   │   └── index.html.erb   # Vista para Asset Analysis
│   └── ...
```

## Convenciones

### Vistas en Rails

Cada vista debe:
1. Definir el título de la página con `content_for :title`
2. Cargar su propio JavaScript con `content_for :page_bundle`
3. Tener un único div contenedor con un ID significativo (ej: `<div id="dashboard-root">`)
4. Pasar los datos iniciales al JavaScript con el atributo `data-initial-data`

Ejemplo:
```erb
<% content_for :title, "Dashboard" %>

<% content_for :page_bundle do %>
  <script type="module" src="/assets/dashboard.js"></script>
<% end %>

<div id="dashboard-root" data-initial-data="<%= @initial_data.to_json %>">
  <div class="loading-container"><!-- Loader --></div>
</div>
```

### Archivos JavaScript

Cada página debe tener:
1. Un componente React principal en `/app/javascript/pages/` (ej: `dashboard.js`)
2. Un archivo de entrada que importa el componente (ej: `/app/javascript/dashboard.js`)

El componente principal debe:
1. Montarse en el div contenedor usando `createRoot`
2. Obtener los datos iniciales del atributo `data-initial-data`
3. Manejar el tema oscuro/claro

## Añadir una Nueva Vista

Para agregar una nueva vista:

1. Crear el controlador y la vista en Rails
```ruby
# app/controllers/nueva_vista_controller.rb
class NuevaVistaController < ApplicationController
  def index
    @initial_data = {
      # Datos iniciales para la página
    }
  end
end
```

2. Crear la vista con el contenedor para el componente React
```erb
<%# app/views/nueva_vista/index.html.erb %>
<% content_for :title, "Nueva Vista" %>

<% content_for :page_bundle do %>
  <script type="module" src="/assets/nueva_vista.js"></script>
<% end %>

<div id="nueva-vista-root" data-initial-data="<%= @initial_data.to_json %>">
  <div class="loading-container">
    <div style="text-align: center; padding: 40px;">
      <div class="ant-spin ant-spin-lg ant-spin-spinning">
        <span class="ant-spin-dot ant-spin-dot-spin">
          <i class="ant-spin-dot-item"></i>
          <i class="ant-spin-dot-item"></i>
          <i class="ant-spin-dot-item"></i>
          <i class="ant-spin-dot-item"></i>
        </span>
      </div>
      <div style="margin-top: 16px;">Cargando datos...</div>
    </div>
  </div>
</div>
```

3. Crear el componente React en `/app/javascript/pages/`
```javascript
// app/javascript/pages/nueva_vista.js
import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { ConfigProvider, theme /* otros componentes */ } from 'antd';

const NuevaVista = ({ initialData }) => {
  // Implementación del componente
  return (
    <div>
      {/* Contenido del componente */}
    </div>
  );
};

// Punto de montaje del componente
document.addEventListener('DOMContentLoaded', () => {
  const container = document.getElementById('nueva-vista-root');
  
  if (container) {
    const root = createRoot(container);
    
    // Obtener datos iniciales
    let initialData = null;
    try {
      const dataAttribute = container.getAttribute('data-initial-data');
      if (dataAttribute) {
        initialData = JSON.parse(dataAttribute);
      }
    } catch (error) {
      console.error('Error parsing initial data:', error);
    }
    
    // Determinar el tema
    const isDarkMode = document.body.classList.contains('dark-theme');
    
    // Renderizar el componente
    root.render(
      <ConfigProvider
        theme={{
          algorithm: isDarkMode ? theme.darkAlgorithm : theme.defaultAlgorithm,
          token: {
            colorPrimary: '#1677ff',
            borderRadius: 6,
          },
        }}
      >
        <NuevaVista initialData={initialData} />
      </ConfigProvider>
    );
  }
});
```

4. Crear el archivo de entrada en `/app/javascript/`
```javascript
// app/javascript/nueva_vista.js
import './pages/nueva_vista';

console.log('Nueva Vista bundle loaded');
```

5. Agregar la ruta en `config/routes.rb`
```ruby
Rails.application.routes.draw do
  # ... otras rutas
  get 'nueva-vista', to: 'nueva_vista#index'
  # ...
end
```

## Consideraciones Importantes

1. **Evitar duplicidad**: No renderices contenido en las vistas de Rails que también renderizará React
2. **Un solo contenedor**: Cada vista debe tener un único contenedor React con un ID único
3. **Separación clara de responsabilidades**: 
   - Rails: Rutas, controladores, datos iniciales
   - React: UI, interactividad, manejo de estado
4. **Transiciones fluidas**: Usa Turbo para navegación entre páginas
5. **Tema coherente**: Asegúrate de que todas las páginas manejen correctamente el tema claro/oscuro

## Sistema de Gestión de Temas

La aplicación utiliza un sistema centralizado de gestión de temas que permite cambiar entre tema claro y oscuro de manera consistente en todos los componentes.

### Estructura de Archivos para Temas

```
app/javascript/
├── utils/
│   ├── theme_manager.js    # Singleton que gestiona el estado del tema a nivel global
│   └── theme_provider.js   # Componente Provider y hook para React
└── layout_bundle.js        # Implementa el switch de tema en el header
```

### Componentes del Sistema de Temas

1. **ThemeManager**: Implementa el patrón singleton para mantener un estado global del tema.
   - Guarda preferencias en localStorage y cookies para persistencia
   - Proporciona métodos para obtener y cambiar el tema
   - Emite eventos para notificar cambios de tema a todos los componentes
   - Se encarga de añadir/quitar la clase 'dark-theme' al body

2. **ThemeProvider/useTheme**: Implementa el patrón provider/context de React.
   - Proporciona un contexto React para acceder al tema desde cualquier componente
   - Ofrece un hook `useTheme()` para consumir el contexto fácilmente
   - Se sincroniza automáticamente con el ThemeManager global
   - Configura el ConfigProvider de Ant Design con el algoritmo de tema correcto

### Uso del Sistema de Temas en Componentes

Para que un componente use el sistema de temas:

1. Envuelve tu componente principal con ThemeProvider:

```javascript
root.render(
  <ThemeProvider>
    <TuComponente initialData={initialData} />
  </ThemeProvider>
);
```

2. Usa el hook useTheme dentro de tu componente:

```javascript
const MiComponente = () => {
  const { isDarkMode, toggleTheme } = useTheme();
  
  return (
    <div style={{ background: isDarkMode ? '#141414' : '#fff' }}>
      <button onClick={toggleTheme}>Cambiar tema</button>
      {/* resto del componente */}
    </div>
  );
};
```

Este sistema garantiza que todos los componentes reaccionen instantáneamente a los cambios de tema, independientemente de dónde se origine el cambio, y que la preferencia del usuario se mantenga entre sesiones.

## Manejo del Layout

El layout principal está definido en `app/views/layouts/inbestia_dashboard.html.erb` y contiene:

- Un div para el layout React (`<div id="app">`)
- Un div para el contenido de cada página (`<div id="main-content">`)
- Scripts comunes y específicos de cada página

El componente de layout en `layout_bundle.js` es responsable de:

1. Renderizar la barra lateral (Sider)
2. Renderizar el encabezado (Header)
3. Manejar el estado de colapso de la barra lateral
4. Manejar el cambio de tema claro/oscuro

## Compilación de Assets

Para reconstruir los assets después de cambios:

```bash
yarn clean && yarn build:dev
```

## Solución de Problemas Comunes

### Error de carga de chunks
Si ves errores como "Error loading chunk", ejecuta `yarn clean && yarn build:dev` para regenerar los assets.

### Problemas con el layout
Si el contenido se muestra incorrectamente (por ejemplo, tapado por el header o fuera del layout):

1. Verifica que el contenedor tenga el ID correcto
2. Asegúrate de que el contenido esté dentro del div `main-content`
3. Verifica que los estilos de margen y padding sean correctos:
   ```css
   .main-content {
     margin-left: 256px; /* o 80px cuando la barra está colapsada */
     padding-top: 88px; /* para evitar que el header tape el contenido */
   }
   ```

### Problemas con el tema oscuro/claro
Si el tema no se aplica correctamente:

1. Asegúrate de que el componente obtenga el estado del tema del body: `document.body.classList.contains('dark-theme')`
2. Usa el algoritmo correcto de Ant Design: `theme.darkAlgorithm` o `theme.defaultAlgorithm`
3. Verifica que `layout_bundle.js` esté aplicando la clase `dark-theme` al body
4. Comprueba que estás usando el ThemeProvider y el hook useTheme correctamente
5. Verifica que el ThemeManager esté inicializado correctamente

## Migración desde el SPA Anterior

Si tienes componentes del SPA anterior que quieres migrar al nuevo enfoque:

1. Separa la lógica del componente de cualquier dependencia del router o estado global
2. Crea una nueva página siguiendo las convenciones mencionadas
3. Migra la lógica del componente a la nueva estructura
4. Elimina el componente antiguo una vez que la migración esté completa
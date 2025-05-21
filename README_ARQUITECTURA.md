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
2. Crear el componente React en `/app/javascript/pages/`
3. Crear el archivo de entrada en `/app/javascript/`
4. Actualizar los scripts del package.json si es necesario

## Compilación de Assets

Para reconstruir los assets después de cambios:

```bash
yarn clean && yarn build:dev
```

## Errores Comunes

- **Error de carga de chunks**: Si ves errores como "Error loading chunk", ejecuta `yarn clean && yarn build:dev`
- **Problemas con el layout**: Si el contenido se muestra incorrectamente, verifica que el contenedor tenga el ID correcto y que el componente se monte correctamente

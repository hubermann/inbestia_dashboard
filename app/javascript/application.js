// Entry point for the build script in your package.json
import "@hotwired/turbo-rails"
import "./controllers"

// Esta aplicación está dividida en múltiples bundles específicos para cada página
// Cada página carga su propio JavaScript según sea necesario a través de content_for :page_bundle

// Agregamos comentarios acerca de las convenciones nuevas a seguir:
// 1. Cada página debe tener un único div contenedor con un id único y significativo (ej: dashboard-root)
// 2. Los componentes React deben montarse en el contenedor de la página usando createRoot
// 3. Cada página debe tener su propio archivo JavaScript en app/javascript/pages
// 4. Los archivos JavaScript de cada página deben ser importados por un bundle principal en app/javascript/[nombre_pagina].js

console.log('inBestia Dashboard initialized');

# Limpieza de Archivos Tailwind después de Migración a Ant Design

Este documento identifica los archivos relacionados con Tailwind CSS que pueden eliminarse después de la migración completa a Ant Design.

## Archivos Tailwind que pueden eliminarse

1. **Archivos de configuración**:
   - `/Users/gabrielhubermann/Development/inbestia_dashboard/tailwind.config.js`
   - `/Users/gabrielhubermann/Development/inbestia_dashboard/config/tailwind/tailwind.config.js`

2. **Archivos de estilos**:
   - `/Users/gabrielhubermann/Development/inbestia_dashboard/app/assets/stylesheets/application.tailwind.css`
   - `/Users/gabrielhubermann/Development/inbestia_dashboard/app/assets/stylesheets/tailwind.css`
   - `/Users/gabrielhubermann/Development/inbestia_dashboard/app/assets/builds/tailwind.css`

3. **Archivos compilados en public**:
   - `/Users/gabrielhubermann/Development/inbestia_dashboard/public/assets/tailwind-*.css`
   - `/Users/gabrielhubermann/Development/inbestia_dashboard/public/assets/tailwind-*.css.gz`

## Configuraciones a modificar

1. **package.json**:
   - Eliminar o actualizar el script `build:css` que actualmente usa Tailwind:
     ```json
     "build:css": "tailwindcss -i ./app/assets/stylesheets/application.tailwind.css -o ./public/assets/application.css --minify"
     ```
   - Considerar crear un nuevo script para compilar solo CSS de Ant Design si es necesario

2. **Dependencias a eliminar** (después de asegurarse que todo funciona):
   - `"tailwindcss": "^3.3.3"`
   - `"@tailwindcss/aspect-ratio": "^0.4.2"`
   - `"@tailwindcss/forms": "^0.5.5"`
   - `"@tailwindcss/typography": "^0.5.9"`
   - `"autoprefixer": "^10.4.14"` (si solo se usaba para Tailwind)
   - `"postcss": "^8.4.27"` (si solo se usaba para Tailwind)
   - `"postcss-cli": "^10.1.0"` (si solo se usaba para Tailwind)

## Referencias a Tailwind en otros archivos

1. **Archivos HTML/ERB**:
   - Buscar y eliminar cualquier clase de Tailwind (clases como `text-lg`, `flex`, `p-4`, etc.)
   - Reemplazar con estilos inline o clases de Ant Design según corresponda

2. **Archivos JavaScript**:
   - Buscar referencias a clases de Tailwind en componentes React
   - Actualizar a estilos inline o componentes de Ant Design

## Proceso de limpieza recomendado

1. **Hacer backup** de todos los archivos y cambios antes de eliminar nada
2. **Documentar** todos los componentes donde se ha completado la migración
3. **Eliminar primero** los archivos de configuración y estilos que son claramente de Tailwind
4. **Actualizar scripts** en package.json para reflejar la eliminación de Tailwind
5. **Hacer pruebas** exhaustivas para verificar que todo sigue funcionando correctamente
6. **Finalmente eliminar** las dependencias de Tailwind del package.json y ejecutar `yarn install`

## Nota de precaución

Es recomendable realizar esta limpieza solo cuando se haya completado totalmente la migración a Ant Design y se tenga la certeza de que Tailwind ya no se está utilizando en ninguna parte de la aplicación. Si hay alguna duda, es mejor mantener los archivos Tailwind temporalmente hasta completar la migración en su totalidad.
# Personalización del Tema Oscuro

Actualmente, el tema oscuro utiliza un gris oscuro (#161616) en lugar de negro puro para reducir la fatiga visual y mejorar la legibilidad. Este documento explica cómo puedes personalizar aún más los colores del tema oscuro.

## Ubicaciones de los colores del tema oscuro

Los colores del tema oscuro están definidos en varios lugares:

### 1. Archivo JavaScript principal (application.js)

```javascript
// Actualizar el color de fondo del body según el tema
document.body.style.backgroundColor = isDarkMode ? '#161616' : '#f5f5f5';

// Color de fondo del logo
backgroundColor: isDarkMode ? '#161616' : '#001529'

// Color de fondo del header
background: isDarkMode ? '#161616' : colorBgContainer,

// Color de fondo del contenido principal
background: isDarkMode ? '#161616' : colorBgLayout,

// Color de fondo del footer
background: isDarkMode ? '#161616' : undefined,
```

### 2. Archivo HTML/CSS (application.html.erb)

```css
/* Estilos para modo oscuro */
body.dark-theme {
  background-color: #161616;
  color: rgba(255, 255, 255, 0.85);
}
```

## Paletas de grises recomendadas

Aquí hay algunas opciones de paletas de grises oscuros que puedes usar:

### Opción 1: Grises azulados
- Fondo principal: `#161B22`
- Elementos de UI: `#21262D`
- Bordes: `#30363D`
- Texto: `rgba(255, 255, 255, 0.85)`

### Opción 2: Grises cálidos
- Fondo principal: `#1A1A1A`
- Elementos de UI: `#252525`
- Bordes: `#333333`
- Texto: `rgba(255, 255, 255, 0.85)`

### Opción 3: Grises neutrales
- Fondo principal: `#181818`
- Elementos de UI: `#222222`
- Bordes: `#2A2A2A`
- Texto: `rgba(255, 255, 255, 0.85)`

## Cómo probar diferentes colores

Para probar rápidamente diferentes tonos de gris, puedes seguir estos pasos:

1. **Modificar todos los valores #161616 por tu color preferido**:
   - Edita los archivos `app/javascript/application.js` y `app/views/layouts/application.html.erb`
   - Reemplaza todas las ocurrencias de `#161616` por el color que desees probar

2. **Recompilar los assets**:
   ```bash
   yarn clean && yarn build:dev
   ```

3. **Refrescar la página** y cambiar al tema oscuro para ver los resultados

## Configuración avanzada con Ant Design

Para una personalización más avanzada, puedes modificar el objeto `theme` en el `ConfigProvider`:

```javascript
<ConfigProvider
  theme={{
    algorithm: isDarkMode ? darkAlgorithm : defaultAlgorithm,
    token: {
      colorPrimary: '#1677ff',
      borderRadius: 6,
      // Puedes añadir más personalizaciones aquí
      colorBgContainer: isDarkMode ? '#222222' : undefined,
      colorBgLayout: isDarkMode ? '#181818' : undefined,
    },
  }}
>
  {/* Contenido de la aplicación */}
</ConfigProvider>
```

Esto te permite personalizar no solo los colores de fondo sino también otros aspectos del tema como colores de texto, bordes, etc.

## Valores recomendados para inBestia

Basado en el diseño actual, recomendamos estos valores para el tema oscuro:

```javascript
// Fondo principal
const darkBackground = '#161616';  // o '#181818' para un gris más neutral

// Elementos de UI
const darkElements = '#222222';

// Bordes y separadores
const darkBorders = '#2A2A2A';

// Texto
const darkText = 'rgba(255, 255, 255, 0.85)';
const darkTextSecondary = 'rgba(255, 255, 255, 0.65)';
```

Estos valores proporcionan un buen balance entre contraste y suavidad visual para largas sesiones de uso.
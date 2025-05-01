# Solución al problema de marcos en el cambio de tema

Se ha solucionado el problema del marco blanco que aparecía al cambiar al tema oscuro. La solución implementada incluye varios cambios para asegurar una experiencia coherente entre los modos claro y oscuro.

## Cambios realizados

### 1. Aplicación del tema a nivel de document.body

```javascript
useEffect(() => {
  localStorage.setItem('inbestia-theme', isDarkMode ? 'dark' : 'light');
  
  // Actualizar el color de fondo del body según el tema
  document.body.style.backgroundColor = isDarkMode ? '#141414' : '#f5f5f5';
  // Añadir/quitar una clase para poder aplicar estilos CSS
  if (isDarkMode) {
    document.body.classList.add('dark-theme');
  } else {
    document.body.classList.remove('dark-theme');
  }
}, [isDarkMode]);
```

Este cambio asegura que el color de fondo se aplique al documento completo y no solo a componentes específicos.

### 2. Estilos CSS para el modo oscuro/claro

```css
/* Estilos para modo oscuro */
body.dark-theme {
  background-color: #141414;
  color: rgba(255, 255, 255, 0.85);
}

/* Estilos para modo claro */
body:not(.dark-theme) {
  background-color: #f5f5f5;
  color: rgba(0, 0, 0, 0.85);
}
```

Estos estilos aseguran que todo el documento tenga el color de fondo correcto según el tema seleccionado.

### 3. Transparencia en los componentes Layout

```javascript
<Layout style={{ minHeight: '100vh', background: 'transparent' }}>
  {/* ... */}
  <Layout style={{ marginLeft: collapsed ? 80 : 256, transition: 'all 0.2s', background: 'transparent' }}>
    {/* ... */}
  </Layout>
</Layout>
```

Al establecer los fondos como transparentes, se permite que el color de fondo del documento se muestre correctamente, eliminando los marcos no deseados.

### 4. Eliminación de márgenes innecesarios en el Content

```javascript
<Content style={{ 
  margin: '0',
  padding: '16px',
  minHeight: 280,
  background: isDarkMode ? '#141414' : colorBgLayout,
  flex: '1 1 auto'
}}>
  {renderContent()}
</Content>
```

Se eliminaron los márgenes y se ajustó el padding para evitar espacios en blanco alrededor del contenido.

### 5. Estilos CSS adicionales para sobrescribir comportamientos por defecto

```css
/* Eliminar marcos y fondos no deseados */
.ant-layout-content {
  margin: 0 !important;
  background: transparent !important;
}

/* Asegurar que el layout principal ocupa todo el espacio */
.ant-layout-has-sider {
  height: 100%;
  overflow: hidden;
}
```

Estos estilos sobrescriben cualquier propiedad que Ant Design pueda aplicar automáticamente y que genere los marcos no deseados.

## Cómo compilar los cambios

Para aplicar estos cambios, ejecuta:

```bash
yarn clean && yarn build:dev
```

## Verificación

Para verificar que la solución funciona correctamente:

1. Carga la página en modo claro (predeterminado)
2. Haz clic en el interruptor de tema para cambiar al modo oscuro
3. Verifica que no aparecen marcos blancos alrededor del contenido
4. Navega entre las diferentes secciones del menú para comprobar que la solución funciona en todas las páginas
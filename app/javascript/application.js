// Entry point for the build script in your package.json
import "@hotwired/turbo-rails"
import "./controllers"
import React from 'react';
import ReactDOM from 'react-dom/client';

const App = () => {
  const [count, React.useState(0)];
  
  return React.createElement('div', { 
    style: { 
      padding: '20px', 
      maxWidth: '800px', 
      margin: '0 auto', 
      fontFamily: 'Arial, sans-serif' 
    } 
  }, [
    React.createElement('h1', { 
      style: { color: '#1890ff' }, 
      key: 'title' 
    }, 'inBestia Dashboard'),
    
    React.createElement('p', { 
      key: 'description' 
    }, 'Si puedes ver este mensaje, React está funcionando correctamente.'),
    
    React.createElement('div', { 
      style: {
        padding: '20px',
        background: '#f0f2f5',
        borderRadius: '8px',
        marginTop: '20px'
      },
      key: 'testCard'
    }, 'Esta es una tarjeta de prueba para verificar que el layout de Ant Design funciona.')
  ]);
};

// Montar React cuando el documento esté listo
document.addEventListener('DOMContentLoaded', () => {
  console.log('DOM cargado, intentando montar React...');
  
  // Buscar el contenedor para React
  const container = document.getElementById('react-app');
  
  if (container) {
    console.log('Contenedor React encontrado, montando aplicación...');
    try {
      ReactDOM.createRoot(container).render(
        React.createElement(App)
      );
      console.log('React montado correctamente');
    } catch (error) {
      console.error('Error al montar React:', error.message);
      
      // Fallback: mostrar mensaje simple si React falla
      container.innerHTML = `
        <div style="padding: 20px; border: 1px solid #ddd; margin-top: 20px;">
          <h2 style="color: red;">Error al cargar React</h2>
          <p>${error.message}</p>
          <p>Revisa la consola para más detalles.</p>
        </div>
      `;
    }
  } else {
    console.error('No se encontró el contenedor #react-app');
  }
});

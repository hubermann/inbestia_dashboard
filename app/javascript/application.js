// Entry point for the build script in your package.json
import "@hotwired/turbo-rails"
import "./controllers"
import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './components/App';
import 'antd/dist/reset.css';

document.addEventListener('DOMContentLoaded', () => {
  const container = document.getElementById('root');
  const root = createRoot(container);
  
  root.render(
    <React.StrictMode>
      <App>
        {/* El contenido de las vistas de Rails se insertará aquí */}
        <div id="rails-content"></div>
      </App>
    </React.StrictMode>
  );
});

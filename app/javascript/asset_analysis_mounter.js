import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ConfigProvider, theme } from 'antd';

import AssetAnalysis from './components/AssetAnalysis';

// Función para cargar Chart.js
function loadChartJs() {
  return new Promise((resolve, reject) => {
    if (window.Chart) {
      resolve(window.Chart);
      return;
    }
    
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/chart.js@3.9.1/dist/chart.min.js';
    script.async = true;
    script.onload = () => resolve(window.Chart);
    script.onerror = (err) => reject(err);
    document.head.appendChild(script);
  });
}

// Función para montar el componente AssetAnalysis
window.mountAssetAnalysis = async function(container, symbol) {
  if (!container) {
    console.error('Container element not found');
    return;
  }
  
  console.log('Mounting AssetAnalysis on container:', container.id);
  
  // Cargar Chart.js primero
  try {
    await loadChartJs();
    console.log('Chart.js loaded successfully');
  } catch (error) {
    console.error('Failed to load Chart.js:', error);
  }
  
  // Crear una instancia de React root
  const root = createRoot(container);
  
  // Determinar si debe usarse el tema oscuro
  const isDarkMode = localStorage.getItem('inbestia-theme') === 'dark';
  const { defaultAlgorithm, darkAlgorithm } = theme;
  
  // Actualizar el menú lateral para que la opción de análisis esté activa
  setTimeout(() => {
    try {
      document.querySelectorAll('.ant-menu-item').forEach(item => {
        // Desactivar todos los items
        item.classList.remove('ant-menu-item-selected');
        
        // Si es el item de análisis, activarlo
        if (item.textContent.includes('Análisis') || 
            item.getAttribute('data-key') === '/analysis') {
          item.classList.add('ant-menu-item-selected');
          console.log('Menú de análisis activado');
        }
      });
    } catch (e) {
      console.warn('Error al actualizar estado del menú:', e);
    }
  }, 100);
  
  // Renderizar el componente dentro del BrowserRouter para que useParams funcione
  try {
    root.render(
      <React.StrictMode>
        <ConfigProvider
          theme={{
            algorithm: isDarkMode ? darkAlgorithm : defaultAlgorithm,
            token: {
              colorPrimary: '#1677ff',
              borderRadius: 6,
            },
          }}
        >
          <BrowserRouter>
            <div style={{ padding: '20px' }}>
              <Routes>
                <Route path="/analysis/:id" element={<AssetAnalysis />} />
                <Route path="/analysis" element={<AssetAnalysis />} />
                <Route path="*" element={<AssetAnalysis />} />
              </Routes>
            </div>
          </BrowserRouter>
        </ConfigProvider>
      </React.StrictMode>
    );
    console.log('AssetAnalysis component mounted successfully');
  } catch (error) {
    console.error('Error mounting AssetAnalysis component:', error);
    container.innerHTML = '<div style="color: red; padding: 20px;">Error al montar el componente. Por favor, recarga la página.</div>';
  }
  
  // Actualizar el menú lateral para marcar como activo el item de Análisis
  setTimeout(() => {
    try {
      const menuItems = document.querySelectorAll('.ant-menu-item');
      if (menuItems) {
        // Eliminar la clase 'ant-menu-item-selected' de todos los elementos del menú
        menuItems.forEach(item => {
          item.classList.remove('ant-menu-item-selected');
        });
        
        // Encontrar el elemento de menú de análisis y marcarlo como seleccionado
        const analysisMenuItem = Array.from(menuItems).find(item => 
          item.textContent.includes('Análisis') || 
          item.getAttribute('data-key') === '/analysis');
          
        if (analysisMenuItem) {
          analysisMenuItem.classList.add('ant-menu-item-selected');
        }
      }
    } catch (e) {
      console.warn('No se pudo actualizar el menú lateral:', e);
    }
  }, 100);
  
  console.log('AssetAnalysis component mounted', symbol ? `with symbol: ${symbol}` : 'without symbol');
};
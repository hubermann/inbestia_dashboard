import React from 'react';
import ReactDOM from 'react-dom';
import { ConfigProvider } from 'antd';
import ProviderCard from './components/Dashboard/ProviderCard';

// Función global para renderizar ProviderCards
window.renderProviderCard = (container, providerData) => {
  if (!container) return;
  
  ReactDOM.render(
    <ConfigProvider>
      <ProviderCard {...providerData} />
    </ConfigProvider>,
    container
  );
};

// Mount all provider cards on page load
document.addEventListener('DOMContentLoaded', () => {
  const providerCardContainers = document.querySelectorAll('.provider-card-container');
  
  providerCardContainers.forEach(container => {
    try {
      const providerData = JSON.parse(container.getAttribute('data-provider-data'));
      window.renderProviderCard(container, providerData);
    } catch (error) {
      console.error('Error mounting Provider Card:', error);
    }
  });
});
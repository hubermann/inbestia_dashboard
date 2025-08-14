// ML Configuration Bundle
// Main entry point for ML configuration interface

import React from 'react';
import { createRoot } from 'react-dom/client';

// Import all ML configuration components
import MLConfigurationPage from './components/ml_config/MLConfigurationPage.jsx';

// Import Ant Design styles (if not already imported globally)
import 'antd/dist/reset.css';

console.log('ML Configuration Bundle loaded');

// Make components available globally for ERB templates
window.React = React;
window.ReactDOM = { render: (element, container) => {
  const root = createRoot(container);
  root.render(element);
}};

window.MLConfigurationPage = MLConfigurationPage;

// Auto-mount if container exists
document.addEventListener('DOMContentLoaded', function() {
  const container = document.getElementById('ml-configuration-page');
  if (container) {
    console.log('Mounting ML Configuration page...');
    const root = createRoot(container);
    root.render(React.createElement(MLConfigurationPage));
  }
});

// Export for potential programmatic use
export { MLConfigurationPage };
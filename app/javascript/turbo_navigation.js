// This script enhances page performance with Turbo
document.addEventListener('DOMContentLoaded', () => {
  // Add Turbo attributes to all menu links
  const menuLinks = document.querySelectorAll('.ant-menu-item a');
  menuLinks.forEach(link => {
    // Add Turbo attributes to make navigation smoother
    link.setAttribute('data-turbo', 'true');
    
    // Add a class to help with menu selection
    const linkHref = link.getAttribute('href');
    const currentPath = window.location.pathname;
    
    if (linkHref === '/' && currentPath === '/') {
      // Home link is active
      link.closest('.ant-menu-item').classList.add('ant-menu-item-selected');
    } else if (linkHref !== '/' && currentPath.startsWith(linkHref)) {
      // Other link is active
      link.closest('.ant-menu-item').classList.add('ant-menu-item-selected');
    }
  });
  
  // Add Turbo attributes to other navigation links for smooth transitions
  const actionLinks = document.querySelectorAll('a[href^="/"], button[type="submit"]');
  actionLinks.forEach(link => {
    if (!link.hasAttribute('data-turbo')) {
      link.setAttribute('data-turbo', 'true');
    }
  });
  
  // Set up loading indicator for navigation
  const loadingContainer = document.createElement('div');
  loadingContainer.id = 'turbo-loading-indicator';
  loadingContainer.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 3px;
    background-color: #1677ff;
    z-index: 9999;
    transform: scaleX(0);
    transform-origin: 0 0;
    transition: transform 0.2s ease-in-out;
    display: none;
  `;
  document.body.appendChild(loadingContainer);
  
  // Show loading indicator on navigation start
  document.addEventListener('turbo:before-visit', () => {
    loadingContainer.style.display = 'block';
    loadingContainer.style.transform = 'scaleX(0.3)';
    
    // Animate progress
    setTimeout(() => {
      loadingContainer.style.transform = 'scaleX(0.6)';
    }, 500);
    
    setTimeout(() => {
      loadingContainer.style.transform = 'scaleX(0.8)';
    }, 1000);
  });
  
  // Hide loading indicator on navigation complete
  document.addEventListener('turbo:load', () => {
    loadingContainer.style.transform = 'scaleX(1)';
    
    setTimeout(() => {
      loadingContainer.style.display = 'none';
      loadingContainer.style.transform = 'scaleX(0)';
    }, 300);
  });
  
  // Hide loading indicator on navigation error
  document.addEventListener('turbo:visit-error', () => {
    loadingContainer.style.display = 'none';
    loadingContainer.style.transform = 'scaleX(0)';
  });
  
  console.log('Turbo navigation enhancements initialized');
});

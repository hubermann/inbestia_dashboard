// This is a configuration file for Turbo
import * as Turbo from "@hotwired/turbo"

// Configure Turbo progress bar
Turbo.setProgressBarDelay(100) // Show progress bar if loading takes longer than 100ms

// Help with updating the layout component when navigating
document.addEventListener("turbo:load", () => {
  // Update the currentPath in the layout component
  const path = window.location.pathname
  window.currentPath = path
  
  // Check if the layout container exists and has the current path data attribute
  const layoutContainer = document.getElementById('layout-container')
  if (layoutContainer) {
    layoutContainer.setAttribute('data-current-path', path)
    
    // Dispatch an event that the layout component can listen to
    const event = new CustomEvent('pathChanged', { detail: { path } })
    document.dispatchEvent(event)
  }
  
  // Initialize page-specific components after navigation
  initializePageComponents()
})

// Initialize page-specific components
function initializePageComponents() {
  const path = window.location.pathname
  
  // Hide any lingering loading messages
  const loadingContainers = document.querySelectorAll('.loading-container')
  loadingContainers.forEach(container => {
    if (container.parentElement === document.getElementById('layout-container')) {
      container.style.display = 'none'
    }
  })
  
  // Trigger DOMContentLoaded for page-specific scripts
  const event = new Event('DOMContentLoaded', {
    bubbles: true,
    cancelable: true
  })
  document.dispatchEvent(event)
}

// Listen for clicks on menu items to update active state immediately
document.addEventListener('click', (event) => {
  // Only process clicks on menu links
  const menuLink = event.target.closest('a[href]')
  if (menuLink && menuLink.closest('.ant-menu-item')) {
    // Add active class to the menu item immediately
    const menuItems = document.querySelectorAll('.ant-menu-item')
    menuItems.forEach(item => {
      item.classList.remove('ant-menu-item-selected')
    })
    menuLink.closest('.ant-menu-item').classList.add('ant-menu-item-selected')
  }
})

// Show loading spinner when Turbo is fetching a new page
document.addEventListener("turbo:before-fetch-request", () => {
  // Show loading indicator
  const contentContainer = document.getElementById('content-container')
  if (contentContainer) {
    // Add loading class to content container
    contentContainer.classList.add('loading')
  }
})

// Hide loading spinner when Turbo has loaded the new page
document.addEventListener("turbo:render", () => {
  // Hide loading indicator
  const contentContainer = document.getElementById('content-container')
  if (contentContainer) {
    // Remove loading class from content container
    contentContainer.classList.remove('loading')
  }
})

// Handle Turbo visit errors
document.addEventListener("turbo:before-visit", (event) => {
  console.log('Navigating to:', event.detail.url)
})

document.addEventListener("turbo:visit", (event) => {
  console.log('Visit started:', event.detail.url)
})

document.addEventListener("turbo:frame-render", (event) => {
  console.log('Frame rendered')
  initializePageComponents()
})

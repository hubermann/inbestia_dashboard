// Theme utility for managing dark/light mode across components
class ThemeManager {
  constructor() {
    this.listeners = [];
    this.isDarkMode = this.detectInitialTheme();
    
    // Listen for theme changes from other components
    window.addEventListener('themeChanged', (event) => {
      this.isDarkMode = event.detail.isDarkMode;
      this.notifyListeners();
    });
  }
  
  // Detect initial theme from body class or localStorage
  detectInitialTheme() {
    // Check body class first (from server-side)
    if (document.body.classList.contains('dark-theme')) {
      return true;
    }
    
    // Then check localStorage
    const savedTheme = localStorage.getItem('inbestia-theme');
    if (savedTheme) {
      return savedTheme === 'dark';
    }
    
    // Default to light theme
    return false;
  }
  
  // Toggle theme
  toggleTheme() {
    this.isDarkMode = !this.isDarkMode;
    
    // Update localStorage
    localStorage.setItem('inbestia-theme', this.isDarkMode ? 'dark' : 'light');
    
    // Update body class
    if (this.isDarkMode) {
      document.body.classList.add('dark-theme');
    } else {
      document.body.classList.remove('dark-theme');
    }
    
    // Update body background color
    document.body.style.backgroundColor = this.isDarkMode ? '#161616' : '#f5f5f5';
    
    // Set cookie for server-side rendering
    document.cookie = `theme=${this.isDarkMode ? 'dark' : 'light'}; path=/; max-age=31536000`;
    
    // Notify all listeners
    this.notifyListeners();
    
    // Dispatch a global event that other components can listen to
    window.dispatchEvent(
      new CustomEvent('themeChanged', { 
        detail: { isDarkMode: this.isDarkMode } 
      })
    );
  }
  
  // Get current theme
  getTheme() {
    return this.isDarkMode;
  }
  
  // Subscribe to theme changes
  subscribe(callback) {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter(listener => listener !== callback);
    };
  }
  
  // Notify all listeners of theme change
  notifyListeners() {
    this.listeners.forEach(listener => listener(this.isDarkMode));
  }
}

// Export a singleton instance
const themeManager = new ThemeManager();
export default themeManager;

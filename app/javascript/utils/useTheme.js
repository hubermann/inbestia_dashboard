// useTheme hook for consistent theme handling across components
import { useState, useEffect } from 'react';
import themeManager from './theme_manager';

/**
 * Custom hook for accessing and updating the theme state
 * 
 * @returns {Object} { isDarkMode, toggleTheme }
 *   - isDarkMode: Boolean indicating if dark mode is active
 *   - toggleTheme: Function to toggle between dark and light mode
 */
const useTheme = () => {
  // Initialize state with current theme from theme manager
  const [isDarkMode, setIsDarkMode] = useState(() => themeManager.getTheme());

  // Subscribe to theme changes
  useEffect(() => {
    // Listen for theme changes from the theme manager
    const unsubscribe = themeManager.subscribe((newIsDarkMode) => {
      setIsDarkMode(newIsDarkMode);
    });

    // Listen for theme changes from other components via the global event
    const handleThemeChange = (event) => {
      setIsDarkMode(event.detail.isDarkMode);
    };
    window.addEventListener('themeChanged', handleThemeChange);

    // Clean up subscriptions
    return () => {
      unsubscribe();
      window.removeEventListener('themeChanged', handleThemeChange);
    };
  }, []);

  return {
    isDarkMode,
    toggleTheme: () => themeManager.toggleTheme()
  };
};

export default useTheme;

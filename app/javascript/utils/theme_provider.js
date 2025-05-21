import React, { createContext, useState, useEffect, useContext } from 'react';
import { ConfigProvider, theme as antTheme } from 'antd';
import themeManager from './theme_manager';

// Create context
const ThemeContext = createContext({
  isDarkMode: false,
  toggleTheme: () => {},
});

/**
 * ThemeProvider component that provides theme context to all children
 * and automatically syncs with the global theme manager
 */
export const ThemeProvider = ({ children }) => {
  // Initialize with the current theme from theme manager
  const [isDarkMode, setIsDarkMode] = useState(() => themeManager.getTheme());

  // Subscribe to theme changes
  useEffect(() => {
    // Subscribe to theme manager changes
    const unsubscribe = themeManager.subscribe((newIsDarkMode) => {
      setIsDarkMode(newIsDarkMode);
    });

    // Listen for theme changes from other components
    const handleThemeChange = (event) => {
      setIsDarkMode(event.detail.isDarkMode);
    };
    window.addEventListener('themeChanged', handleThemeChange);

    // Clean up
    return () => {
      unsubscribe();
      window.removeEventListener('themeChanged', handleThemeChange);
    };
  }, []);

  // Toggle theme function
  const toggleTheme = () => {
    themeManager.toggleTheme();
  };

  return (
    <ThemeContext.Provider value={{ isDarkMode, toggleTheme }}>
      <ConfigProvider
        theme={{
          algorithm: isDarkMode ? antTheme.darkAlgorithm : antTheme.defaultAlgorithm,
          token: {
            colorPrimary: '#1677ff',
            borderRadius: 6,
          },
        }}
      >
        {children}
      </ConfigProvider>
    </ThemeContext.Provider>
  );
};

/**
 * Custom hook to use the theme context
 * @returns {Object} { isDarkMode, toggleTheme }
 */
export const useTheme = () => useContext(ThemeContext);

export default useTheme;

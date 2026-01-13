import { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();

// Apply theme immediately to prevent flash of wrong theme
const getInitialTheme = () => {
  const savedTheme = localStorage.getItem('theme');
  const theme = savedTheme || 'light';
  document.documentElement.setAttribute('data-theme', theme);
  return theme;
};

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(getInitialTheme);

  useEffect(() => {
    // Apply theme to document
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prevTheme => prevTheme === 'light' ? 'dark' : 'light');
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
}

import React, { useEffect, useState } from 'react';
import { Button } from "@/components/ui/button";

const DarkModeToggle: React.FC = () => {
  const [isDarkMode, setIsDarkMode] = useState(() => {
    if (typeof window !== 'undefined') {
      const storedTheme = localStorage.getItem('theme');
      if (storedTheme) return storedTheme === 'dark';
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      document.documentElement.setAttribute('data-theme', 'dark'); // Nếu bạn dùng data-theme
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.setAttribute('data-theme', 'light'); // Nếu bạn dùng data-theme
      localStorage.setItem('theme', 'light');
    }
  }, [isDarkMode]);

  const toggleDarkMode = () => setIsDarkMode(!isDarkMode);

  return (
    <Button
      onClick={toggleDarkMode}
      className="p-2 rounded-full hover:bg-surface focus:outline-none"
      aria-label={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      {isDarkMode ? (
        <i className="fas fa-sun text-yellow-400 text-lg"></i>
      ) : (
        <i className="fas fa-moon text-text-secondary text-lg"></i>
      )}
    </Button>
  );
};
export default DarkModeToggle;
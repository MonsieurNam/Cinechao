// src/layouts/GuestLayout.tsx
import ScrollToTop from "@/components/ScrollToTop";
import React, { useCallback, useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import { Footer } from "./components/guest/Footer";
import { Header } from "./components/guest/Header";

const HEADER_HEIGHT = "80px"; // Chiều cao của header

const GuestLayout: React.FC = () => {
  // Quản lý state dark mode
  const [isDarkMode, setIsDarkMode] = useState(false);

  // Khởi tạo theme khi component được mount lần đầu
  useEffect(() => {
    const savedTheme = localStorage.getItem("darkMode");
    const systemPrefersDark = window.matchMedia(
      "(prefers-color-scheme: dark)"
    ).matches;
    const initialMode =
      savedTheme === "true" || (!savedTheme && systemPrefersDark);

    setIsDarkMode(initialMode);
    document.documentElement.classList.toggle("dark", initialMode);
  }, []);

  // Tạo hàm toggle để truyền xuống component con
  const toggleDarkMode = useCallback(() => {
    setIsDarkMode((prevMode) => {
      const newMode = !prevMode;
      localStorage.setItem("darkMode", String(newMode));
      document.documentElement.classList.toggle("dark", newMode);
      return newMode;
    });
  }, []);

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground font-roboto">
      {/* ScrollToTop component */}
      <ScrollToTop />

      {/* Header với responsive design */}
      <Header isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />

      {/* Main content với responsive padding */}
      <main
        className="flex-1 w-full"
        style={{
          paddingTop: HEADER_HEIGHT,
          minHeight: `calc(100vh - ${HEADER_HEIGHT})`,
        }}
      >
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Outlet />
        </div>
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
};

export default GuestLayout;

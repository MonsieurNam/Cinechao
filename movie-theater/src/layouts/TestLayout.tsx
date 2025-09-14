// src/layouts/GuestLayout.tsx
import React, { useEffect, useState, useCallback } from "react";
import { Outlet } from "react-router-dom";
import { Footer } from "./components/guest/Footer"; // Điều chỉnh đường dẫn nếu cần
import { Header } from "./components/guest/Header";  // Điều chỉnh đường dẫn nếu cần

const HEADER_HEIGHT = '80px'; // Chiều cao của header, thay đổi nếu cần

const TestLayout: React.FC = () => {
  // BƯỚC 1: Quản lý state dark mode tại đây
  const [isDarkMode, setIsDarkMode] = useState(false);

  // Khởi tạo theme khi component được mount lần đầu
  useEffect(() => {
    const savedTheme = localStorage.getItem("darkMode");
    const systemPrefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const initialMode = savedTheme === "true" || (!savedTheme && systemPrefersDark);
    
    setIsDarkMode(initialMode);
    document.documentElement.classList.toggle("dark", initialMode);
  }, []);

  // BƯỚC 2: Tạo hàm toggle để truyền xuống component con
  const toggleDarkMode = useCallback(() => {
    setIsDarkMode(prevMode => {
      const newMode = !prevMode;
      localStorage.setItem("darkMode", String(newMode));
      document.documentElement.classList.toggle("dark", newMode);
      return newMode;
    });
  }, []);

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground font-roboto">
      {/* BƯỚC 3: Truyền state và hàm toggle xuống Header qua props */}
      <Header isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />

      {/* BƯỚC 4: Thêm padding-top để tránh va chạm với Header cố định */}
      <main className="flex-1" style={{ paddingTop: HEADER_HEIGHT }}>
        <Outlet />
      </main>
      
      <Footer />
    </div>
  );
};

export default TestLayout;

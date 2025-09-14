// src/layouts/EmployeeLayout.tsx
import React, { useEffect, useState, useRef } from "react";
import { Outlet } from "react-router-dom";
import * as FaIcons from "react-icons/fa";
import EmployeeSidebar from "./components/employee/EmployeeSidebar";
import EmployeeHeader from "./components/employee/EmployeeHeader";

const EmployeeLayout: React.FC = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [, setDarkMode] = useState(false);
  const [showScrollToTop, setShowScrollToTop] = useState(false);
  
  // Thay đổi kiểu của useRef từ HTMLElement sang HTMLMainElement
  const mainContentRef = useRef<HTMLMapElement>(null); 

  useEffect(() => {
    const savedTheme = localStorage.getItem("theme");
    const systemDark = window.matchMedia(
      "(prefers-color-scheme: dark)"
    ).matches;

    if (savedTheme === "dark" || (!savedTheme && systemDark)) {
      setDarkMode(true);
      document.documentElement.classList.add("dark");
    } else {
      setDarkMode(false);
      document.documentElement.classList.remove("dark");
    }

    const handleThemeChange = () => {
      const isDark = document.documentElement.classList.contains("dark");
      setDarkMode(isDark);
    };

    const observer = new MutationObserver(handleThemeChange);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => observer.disconnect();
  }, []);

  const handleScroll = () => {
    if (mainContentRef.current && mainContentRef.current.scrollTop > 300) {
      setShowScrollToTop(true);
    } else {
      setShowScrollToTop(false);
    }
  };

  useEffect(() => {
    const mainEl = mainContentRef.current;
    if (mainEl) {
      mainEl.addEventListener("scroll", handleScroll);
    }
    return () => {
      if (mainEl) {
        mainEl.removeEventListener("scroll", handleScroll);
      }
    };
  }, []);

  const scrollToTop = () => {
    if (mainContentRef.current) {
      mainContentRef.current.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    }
  };

  const handleToggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  return (
    <div className="w-full h-screen flex font-roboto bg-slate-50 dark:bg-slate-900 overflow-hidden">
      <EmployeeSidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        <EmployeeHeader onToggleSidebar={handleToggleSidebar} />
        <main 
          ref={mainContentRef}
          className="flex-1 overflow-y-auto p-4 bg-slate-50 dark:bg-slate-900 h-0"
        >
          <Outlet />
        </main>
      </div>

      {showScrollToTop && (
        <button
          onClick={scrollToTop}
          className="fixed bottom-6 right-6 z-50 p-3 rounded-full bg-primary text-white shadow-lg hover:bg-primary/90 transition-all duration-300 transform hover:scale-110"
          aria-label="Scroll to top"
        >
          <FaIcons.FaArrowUp className="text-xl" />
        </button>
      )}
    </div>
  );
};

export default EmployeeLayout;
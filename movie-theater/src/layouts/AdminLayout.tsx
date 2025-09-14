import AdminHeader from "@/layouts/components/admin/AdminHeader";
import AdminSidebar from "@/layouts/components/admin/AdminSidebar";
import React, { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";

const mockUser = {
  name: "Nguyễn Văn Tèo",
  avatarUrl: "https://i.pravatar.cc/150?img=12",
};

const AdminLayout: React.FC = () => {
  const location = useLocation();
  const [, setDarkMode] = useState(false);

  // Sync with system dark mode
  useEffect(() => {
    const savedTheme = localStorage.getItem("theme");
    const systemDark = window.matchMedia(
      "(prefers-color-scheme: dark)"
    ).matches;

    if (savedTheme === "dark" || (!savedTheme && systemDark)) {
      setDarkMode(true);
    }

    // Listen for theme changes
    const handleThemeChange = () => {
      const isDark = document.documentElement.classList.contains("dark");
      setDarkMode(isDark);
    };

    // Watch for class changes on documentElement
    const observer = new MutationObserver(handleThemeChange);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => observer.disconnect();
  }, []);

  const handleSearch = (value: string) => {
    alert(`Tìm kiếm: ${value}`);
  };

  return (
    <div className="w-full h-screen flex font-roboto bg-slate-50 dark:bg-slate-900 overflow-hidden">
      <AdminSidebar currentPath={location.pathname} />
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        <AdminHeader user={mockUser} onSearch={handleSearch} />
        {/* Giữ nguyên scroll behavior - chỉ content scroll */}
        <main className="flex-1 overflow-y-auto p-4 bg-slate-50 dark:bg-slate-900 h-0">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;

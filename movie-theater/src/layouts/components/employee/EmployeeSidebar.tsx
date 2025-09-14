import { Switch } from "@/components/ui/switch";
import React, { useEffect, useState } from "react";
import * as FaIcons from "react-icons/fa";
import { NavLink, useNavigate } from "react-router-dom";
import { useAppDispatch } from "../../../app/hooks/useRedux";
import { logout } from "../../../app/store/slices/authSlice";

import iconBlack from "@/assets/iconBlack.svg";
import iconWhite from "@/assets/iconWhite.svg";
import logoBlack from "@/assets/logoBlack.svg";
import logoWhite from "@/assets/logoWhite.svg";
import { Button } from "@/components/ui/button";

const navItems = [
  { path: "/app/employee/dashboard", icon: "FaHome", label: "Dashboard" },
  {
    path: "/app/employee/bookings",
    icon: "FaTicketAlt",
    label: "Manage Bookings",
  },
];

interface EmployeeSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const EmployeeSidebar: React.FC<EmployeeSidebarProps> = ({
  isOpen,
  onClose,
}) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(true);
  const [darkMode, setDarkMode] = useState(false);

  const getLogo = () => {
    if (collapsed) {
      return darkMode ? iconWhite : iconBlack;
    } else {
      return darkMode ? logoWhite : logoBlack;
    }
  };

  useEffect(() => {
    const savedTheme = localStorage.getItem("theme");
    const systemDark = window.matchMedia(
      "(prefers-color-scheme: dark)"
    ).matches;

    if (savedTheme === "dark" || (!savedTheme && systemDark)) {
      setDarkMode(true);
      document.documentElement.classList.add("dark");
    }
  }, []);

  const toggleDarkMode = () => {
    const newDarkMode = !darkMode;
    setDarkMode(newDarkMode);

    if (newDarkMode) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  };

  const toggleCollapse = () => {
    setCollapsed(!collapsed);
  };

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 1280) {
        setCollapsed(false);
      }
      if (window.innerWidth >= 1024) {
        onClose();
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return;
    const handleClick = (e: MouseEvent) => {
      if ((e.target as HTMLElement).closest("#employee-sidebar")) return;
      onClose();
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [isOpen, onClose]);

  const handleLogout = async () => {
    try {
      await dispatch(logout());
      navigate("/");
    } catch (error) {
      console.error("Logout failed:", error);
      // Vẫn chuyển hướng về homepage ngay cả khi API fail
      navigate("/");
    }
    if (onClose) onClose();
  };

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 lg:hidden transition-opacity duration-300"
          onClick={onClose}
          aria-hidden="true"
        ></div>
      )}

      {/* Sidebar */}
      <aside
        id="employee-sidebar"
        className={`fixed z-50 top-0 left-0 h-full bg-card border-r border-border flex flex-col transition-all duration-300 shadow-xl lg:shadow-none
          ${collapsed ? "w-16" : "w-72"} 
          ${isOpen ? "translate-x-0" : "-translate-x-full"}
          lg:translate-x-0 lg:static lg:block`}
        aria-label="Employee sidebar"
      >
        {/* Header - Clickable Logo/Icon */}
        <div className="flex items-center justify-center px-4 py-5 bg-gradient-to-br from-orange-400 via-orange-500 to-orange-600 border-b border-border">
          {/* Clickable Logo/Icon for desktop XL+ */}
          <button
            onClick={toggleCollapse}
            className="hidden xl:block p-1 rounded-lg hover:bg-white/10 transition-all duration-200 hover:scale-105"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            <img
              src={getLogo()}
              alt="CineMax Logo"
              className={`transition-all duration-300 ${
                collapsed ? "h-6 w-6" : "h-8 w-auto"
              }`}
            />
          </button>

          {/* Mobile Close Button */}
          <button
            className="lg:hidden absolute right-3 p-1.5 rounded-lg hover:bg-white/10 transition-colors"
            onClick={onClose}
            aria-label="Close menu"
          >
            <FaIcons.FaTimes className="text-white text-sm" />
          </button>
        </div>
        {/* Navigation */}
        <nav className="flex-1 py-4 overflow-y-auto">
          <ul className="space-y-2 px-3">
            {navItems.map((item) => {
              const Icon = FaIcons[item.icon as keyof typeof FaIcons];
              return (
                <li key={item.path}>
                  <NavLink
                    to={item.path}
                    onClick={onClose}
                    className={({ isActive }) =>
                      `group flex items-center transition-all duration-200 hover:scale-[1.02] focus:outline-none focus:ring-2 focus:ring-primary/50 cursor-pointer rounded-xl
                     ${collapsed ? "justify-center p-3" : "gap-3 px-4 py-2.5"}
                     ${
                       isActive
                         ? "bg-primary/15 text-primary font-medium border border-primary/30 shadow-sm"
                         : "text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white hover:bg-accent/50"
                     }`
                    }
                    title={collapsed ? item.label : ""}
                  >
                    <Icon
                      className={`flex-shrink-0 transition-colors duration-200 text-xl ${
                        collapsed ? "text-2xl" : ""
                      }`}
                      aria-label={item.label}
                    />
                    {!collapsed && (
                      <span className="font-roboto text-sm font-medium whitespace-nowrap overflow-hidden flex-1">
                        {item.label}
                      </span>
                    )}
                    {!collapsed && (
                      <FaIcons.FaChevronRight className="text-xs opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
                    )}
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Footer Actions - Dark Mode và Logout */}
        <div className="mt-auto border-t border-border p-4">
          <div className="flex items-center justify-between mb-4">
            {!collapsed && (
              <div className="flex items-center space-x-3">
                {darkMode ? (
                  <FaIcons.FaMoon className="text-lg text-slate-600 dark:text-slate-300" />
                ) : (
                  <FaIcons.FaSun className="text-lg text-slate-600 dark:text-slate-300" />
                )}
                <span className="font-roboto text-sm text-slate-700 dark:text-slate-200">
                  {darkMode ? "Dark Mode" : "Light Mode"}
                </span>
              </div>
            )}
            <Switch
              checked={darkMode}
              onCheckedChange={toggleDarkMode}
              className={collapsed ? "mx-auto" : ""}
              aria-label="Toggle dark mode"
            />
          </div>

          {/* Logout button */}
          <Button
            onClick={handleLogout}
            variant="ghost"
            className={`group flex items-center text-left w-full transition-all duration-200 hover:scale-[1.02] focus:outline-none focus:ring-2 focus:ring-red-500/50 rounded-xl h-auto
              ${collapsed ? "justify-center p-3" : "gap-3 px-4 py-2.5"}
              text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20`}
            title={collapsed ? "Logout" : ""}
          >
            <FaIcons.FaSignOutAlt
              className={`flex-shrink-0 transition-colors duration-200 text-xl ${
                collapsed ? "text-2xl" : ""
              }`}
            />
            {!collapsed && (
              <span className="font-roboto text-sm font-medium whitespace-nowrap overflow-hidden flex-1">
                Logout
              </span>
            )}
            {!collapsed && (
              <FaIcons.FaExternalLinkAlt className="text-xs opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
            )}
          </Button>
        </div>
      </aside>
    </>
  );
};

export default EmployeeSidebar;

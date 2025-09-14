import iconBlack from "@/assets/iconBlack.svg"; // Icon black (collapsed dark mode)
import iconWhite from "@/assets/iconWhite.svg"; // Icon white (collapsed light mode)
import logoBlack from "@/assets/logoBlack.svg"; // Logo black (light mode)
import logoWhite from "@/assets/logoWhite.svg"; // Logo white (default)
import { Switch } from "@/components/ui/switch";
import React, { useEffect, useState } from "react";
import * as FaIcons from "react-icons/fa";
import { useNavigate } from "react-router-dom";

// Cập nhật cấu trúc adminRoutes để hỗ trợ submenu
const adminRoutes = [
  { path: "/app/admin/dashboard", icon: "FaTachometerAlt", label: "Dashboard" },
  {
    path: "/app/admin/movie-management",
    icon: "FaFilm",
    label: "Movie Management",
    submenu: [
      {
        path: "/app/admin/movie-management",
        icon: "FaList",
        label: "All Movies",
      },
      {
        path: "/app/admin/movie-management/add",
        icon: "FaPlus",
        label: "Add Movie",
      },
    ],
  },
  {
    path: "/app/admin/showtime-management",
    icon: "FaClock",
    label: "Showtime Management",
  },
  {
    path: "/app/admin/booked-ticket-management",
    icon: "FaTicketAlt",
    label: "Booked Tickets",
  },
  {
    path: "/app/admin/member-management",
    icon: "FaUsers",
    label: "Member Management",
  },
  {
    path: "/app/admin/employee-management",
    icon: "FaUserTie",
    label: "Employee Management",
  },
  {
    path: "/app/admin/cinema-rooms-management",
    icon: "FaTheaterMasks",
    label: "Cinema Room Management",
  },
  {
    path: "/app/admin/product-management",
    icon: "FaHamburger",
    label: "Product Management",
  },
  {
    path: "/app/admin/promotion-management",
    icon: "FaPercentage",
    label: "Promotion Management",
  },
];

interface AdminSidebarProps {
  currentPath: string;
}

const AdminSidebar: React.FC<AdminSidebarProps> = ({ currentPath }) => {
  const [open, setOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();

  // Check if current path matches any route or submenu
  const isRouteActive = (routePath: string) => {
    // Highlight cho tất cả các route con (view, edit, detail, ...) của mọi module
    if (currentPath === routePath) return true;
    if (currentPath.startsWith(routePath)) return true;
    return false;
  };
  // Get appropriate logo/icon based on state
  const getLogo = () => {
    if (collapsed) {
      // Collapsed: use icons
      return darkMode ? iconWhite : iconBlack;
    } else {
      // Expanded: use full logos
      return darkMode ? logoWhite : logoBlack;
    }
  };

  // Initialize dark mode from localStorage or system preference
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

  // Toggle sidebar collapse
  const toggleCollapse = () => {
    setCollapsed(!collapsed);
  };

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setOpen(false);
      }
      if (window.innerWidth < 1280) {
        setCollapsed(false);
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    if (!open) return;
    const handleClick = (e: MouseEvent) => {
      if ((e.target as HTMLElement).closest("#admin-sidebar")) return;
      setOpen(false);
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open]);

  return (
    <>
      {/* Mobile Menu Button */}
      <button
        className="lg:hidden fixed top-4 left-4 z-50 p-3 rounded-xl bg-background border border-border shadow-lg hover:shadow-xl transition-all duration-200"
        aria-label="Open menu"
        onClick={() => setOpen(true)}
      >
        <FaIcons.FaBars className="text-foreground text-lg" />
      </button>

      {/* Mobile Overlay */}
      {open && (
        <div
          className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40 lg:hidden"
          aria-label="Overlay"
        ></div>
      )}

      {/* Sidebar */}
      <aside
        id="admin-sidebar"
        className={`fixed z-50 top-0 left-0 h-full bg-card border-r border-border flex flex-col transition-all duration-300 shadow-xl lg:shadow-none
          ${collapsed ? "w-16" : "w-64"}
          ${open ? "translate-x-0" : "-translate-x-full"}
          lg:translate-x-0 lg:static lg:block`}
        aria-label="Admin sidebar"
      >
        {/* Header - Clickable Logo/Icon */}
        <div className="flex items-center justify-center px-4 py-5 bg-primary border-b border-border">
          {/* Clickable Logo/Icon */}
          <button
            onClick={toggleCollapse}
            className="hidden xl:block p-1 rounded-lg hover:bg-primary-foreground/10 transition-all duration-200 hover:scale-105"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            <img
              src={getLogo()}
              alt="CineChao Logo"
              className={`transition-all duration-300 ${
                collapsed ? "h-6 w-6" : "h-8 w-auto"
              }`}
            />
          </button>

          {/* Non-clickable for mobile */}
          <div className="xl:hidden">
            <img src={getLogo()} alt="CineChao Logo" className="h-8 w-auto" />
          </div>

          {/* Mobile Close Button */}
          <button
            className="lg:hidden absolute right-3 p-1.5 rounded-lg hover:bg-primary-foreground/10 transition-colors"
            onClick={() => setOpen(false)}
            aria-label="Close menu"
          >
            <FaIcons.FaTimes className="text-primary-foreground text-sm" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-4 overflow-y-auto">
          <ul className="space-y-1 px-3">
            {adminRoutes.map((route) => {
              const Icon = FaIcons[route.icon as keyof typeof FaIcons];
              const active = isRouteActive(route.path);
              // Không cần kiểm tra hasSubmenu nữa, chỉ render mục chính
              return (
                <li key={route.path}>
                  <div
                    className={`group flex items-center transition-all duration-200 hover:scale-[1.02] focus:outline-none focus:ring-2 focus:ring-primary/50 cursor-pointer rounded-lg
                      ${collapsed ? "justify-center p-3" : "gap-3 px-3 py-2.5"}
                      ${
                        active
                          ? "bg-primary/15 text-primary font-medium border border-primary/30 shadow-sm"
                          : "text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white hover:bg-accent/50"
                      }`}
                    onClick={() => {
                      // Không tự động thu gọn sidebar khi click
                      navigate(route.path);
                    }}
                    title={collapsed ? route.label : ""}
                  >
                    <Icon
                      className={`flex-shrink-0 transition-colors duration-200 text-xl ${
                        active
                          ? "text-primary"
                          : "text-slate-600 dark:text-slate-300 group-hover:text-slate-900 dark:group-hover:text-white"
                      }`}
                      aria-label={route.label}
                    />
                    {!collapsed && (
                      <span className="font-roboto text-sm font-medium whitespace-nowrap overflow-hidden flex-1">
                        {route.label}
                      </span>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Footer Actions - Dark Mode và Settings */}
        <div className="mt-auto border-t border-border p-4">
          <div className="flex items-center justify-between">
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

          {/* Collapsed state - chỉ hiện icon và switch */}
          {collapsed && (
            <div className="flex flex-col items-center space-y-2 mt-2">
              {darkMode ? (
                <FaIcons.FaMoon className="text-lg text-slate-600 dark:text-slate-300" />
              ) : (
                <FaIcons.FaSun className="text-lg text-slate-600 dark:text-slate-300" />
              )}
            </div>
          )}
        </div>
      </aside>
    </>
  );
};

export default AdminSidebar;

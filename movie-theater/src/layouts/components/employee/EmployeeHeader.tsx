import { useAppDispatch, useAuth } from "@/app/hooks/useRedux";
import { getCurrentUserEmployeeOrAdmin } from "@/app/store/slices/authSlice";
import { Button } from "@/components/ui/button";
import HoldTimer from "@/features/selling/components/HoldTimer";
import React, { useEffect } from "react";
import * as FaIcons from "react-icons/fa";

interface EmployeeHeaderProps {
  onToggleSidebar: () => void;
}

const EmployeeHeader: React.FC<EmployeeHeaderProps> = ({ onToggleSidebar }) => {
  const dispatch = useAppDispatch();
  const { user } = useAuth();

  useEffect(() => {
    const token = localStorage.getItem("accessToken");
    if (token && !user) {
      dispatch(getCurrentUserEmployeeOrAdmin());
    }
  }, [dispatch, user]);

  const currentUser = {
    name: user?.full_name || user?.username || "Employee",
    avatarText:
      user?.full_name
        ?.split(" ")
        .map((w) => w[0])
        .join("") ||
      user?.username?.slice(0, 2).toUpperCase() ||
      "U",
    email: user?.email || "",
  };

  const getCurrentTime = () => {
    return new Date().toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  const getCurrentDate = () => {
    return new Date().toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <header className="sticky top-0 z-30 w-full bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700">
      <div className="flex items-center px-4 py-3 lg:px-6">
        {/* Left Section - Mobile Menu & Welcome */}
        <div className="flex items-center space-x-4">
          {/* Mobile menu button */}
          <div className="lg:hidden">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={onToggleSidebar}
              className="w-10 h-10 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-all duration-200 hover:scale-105"
              aria-label="Open sidebar"
            >
              <FaIcons.FaBars className="text-lg" />
            </Button>
          </div>

          {/* Welcome section for desktop */}
          <div className="hidden lg:flex items-center space-x-6">
            <div>
              <h1 className="text-xl font-bold text-text-primary">
                Welcome back, {currentUser.name?.split(" ")[0] || "Employee"}!
              </h1>
              <div className="flex items-center space-x-4 text-sm text-text-secondary">
                <span className="flex items-center">
                  <FaIcons.FaCalendarAlt className="mr-2 text-primary" />
                  {getCurrentDate()}
                </span>
                <span className="flex items-center">
                  <FaIcons.FaClock className="mr-2 text-primary" />
                  {getCurrentTime()}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Section - Notifications & Profile */}
        <div className="flex items-center ml-auto gap-2">
         
          {/* User Profile Display */}
          <div className="flex items-center gap-3 px-3 py-2">
            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white font-bold text-sm border-2 border-slate-200 dark:border-slate-600">
              {currentUser.avatarText}
            </div>
            <span className="font-medium text-sm text-slate-700 dark:text-slate-200 hidden sm:block">
              {currentUser.name}
            </span>
            {/* Có thể hiển thị email hoặc thông tin khác nếu muốn */}
          </div>
        </div>
      </div>
      
    </header>
  );
};

export default EmployeeHeader;

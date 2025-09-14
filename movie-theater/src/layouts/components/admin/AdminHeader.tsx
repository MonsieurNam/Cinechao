import { useAppDispatch, useAuth } from "@/app/hooks/useRedux";
import {
  getCurrentUserEmployeeOrAdmin,
  logout,
} from "@/app/store/slices/authSlice";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { format } from "date-fns";
import React, { useEffect, useState } from "react";
import * as FaIcons from "react-icons/fa";
import { useNavigate } from "react-router-dom";

const MOTIVATIONAL_QUOTES = [
  "Success is not final, failure is not fatal: It is the courage to continue that counts.",
  "Believe you can and you're halfway there.",
  "The only way to do great work is to love what you do.",
  "Don't watch the clock; do what it does. Keep going.",
  "Opportunities don't happen, you create them.",
  "The harder you work for something, the greater you'll feel when you achieve it.",
  "Dream bigger. Do bigger.",
  "Push yourself, because no one else is going to do it for you.",
  "Great things never come from comfort zones.",
  "Success doesn't just find you. You have to go out and get it.",
];

const AdminHeader: React.FC = () => {
  const [, setDarkMode] = useState(false);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [currentTime, setCurrentTime] = useState(new Date());
  const [notificationCount] = useState(3); // badge giả lập

  useEffect(() => {
    const token = localStorage.getItem("accessToken");
    if (token && !user) {
      dispatch(getCurrentUserEmployeeOrAdmin());
    }
  }, [dispatch, user]);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const currentUser = {
    name: user?.full_name || user?.username || "Admin",
    avatarUrl: `https://i.pravatar.cc/40?u=${
      user?.account_id || user?.username || "admin"
    }`,
  };

  // Lấy quote động lực theo ngày
  const quoteIndex =
    Number(format(currentTime, "d")) % MOTIVATIONAL_QUOTES.length;
  const quote = MOTIVATIONAL_QUOTES[quoteIndex];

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

  // Xử lý logout
  const handleLogout = async () => {
    try {
      await dispatch(logout());
      navigate("/");
    } catch (error) {
      console.error("Logout failed:", error);
      navigate("/");
    }
  };

  // Format ngày tháng đẹp tiếng Anh
  const formattedDate = format(currentTime, "EEEE, MMMM d, yyyy - HH:mm");

  return (
    <header className="sticky top-0 z-30 w-full bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700">
      <div className="flex items-center px-4 py-3 lg:px-6">
        {/* Thông tin admin gọn 1 dòng */}
        <div className="flex-1 flex flex-col md:flex-row md:items-center gap-1 md:gap-4">
          <span className="text-lg font-bold text-primary whitespace-nowrap">
            Welcome back, {currentUser.name}!
          </span>
          <span className="text-sm text-slate-700 dark:text-slate-200 whitespace-nowrap">
            {formattedDate}
          </span>
          <span className="text-sm italic text-slate-500 dark:text-slate-300 truncate max-w-xs md:max-w-md">
            "{quote}"
          </span>
        </div>

        {/* Right side - Notifications và User Profile */}
        <div className="flex items-center ml-auto gap-2">
          {/* User Profile Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className="flex items-center gap-2 px-3 py-2 h-auto text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700"
                aria-label="Account"
              >
                <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center overflow-hidden border-2 border-slate-200 dark:border-slate-600">
                  {currentUser.avatarUrl ? (
                    <img
                      src={currentUser.avatarUrl}
                      alt="Avatar"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-white text-sm font-semibold">
                      {currentUser.name.charAt(0).toUpperCase()}
                    </span>
                  )}
                </div>
                <span className="font-medium text-sm hidden sm:block">
                  {currentUser.name}
                </span>
                <FaIcons.FaChevronDown className="w-3 h-3 text-slate-500 dark:text-slate-400" />
              </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent
              align="end"
              className="w-48 bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700"
            >
              {/* <DropdownMenuItem className="flex items-center gap-2 cursor-pointer text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700">
                <FaIcons.FaUser className="w-4 h-4" />
                <span>Profile</span>
              </DropdownMenuItem>

              <DropdownMenuItem className="flex items-center gap-2 cursor-pointer text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700">
                <FaIcons.FaCog className="w-4 h-4" />
                <span>Change Password</span>
              </DropdownMenuItem>

              <DropdownMenuItem className="flex items-center gap-2 cursor-pointer text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700">
                <FaIcons.FaQuestionCircle className="w-4 h-4" />
                <span>Help</span>
              </DropdownMenuItem> */}

              <DropdownMenuItem
                className="flex items-center gap-2 cursor-pointer text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20"
                onClick={handleLogout}
              >
                <FaIcons.FaSignOutAlt className="w-4 h-4" />
                <span>Logout</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
};

export default AdminHeader;

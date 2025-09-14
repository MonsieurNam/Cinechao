// Header.tsx

import { useAppDispatch, useAuth } from "@/app/hooks/useRedux";
import { getCurrentUser, logout } from "@/app/store/slices/authSlice";
import LogoBlack from "@/assets/logoBlack.svg";
import LogoWhite from "@/assets/logoWhite.svg";
import { useAvatar } from "@/contexts/AvatarContext";
import {
  Bars3Icon,
  FilmIcon,
  MoonIcon,
  SunIcon,
  TicketIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import { useEffect, useState } from "react";
import { FiSearch } from "react-icons/fi";
import { Link, useLocation, useNavigate } from "react-router-dom";

// Định nghĩa props
interface HeaderProps {
  isDarkMode: boolean;
  toggleDarkMode: () => void;
}

// Các link điều hướng
const navLinks = [
  {
    text: "Buy Ticket",
    path: "/show-times",
    icon: <TicketIcon className="h-5 w-5" />,
    className: "bg-primary text-primary-foreground hover:bg-accent",
  },
  {
    text: "Movie Lists",
    path: "/movie-list",
    icon: <FilmIcon className="h-5 w-5" />,
    className: "bg-green-600 text-primary-foreground hover:bg-green-700",
  },
];

export const Header: React.FC<HeaderProps> = ({
  isDarkMode,
  toggleDarkMode,
}) => {
  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    return localStorage.getItem("isLoggedIn") === "true";
  });
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { user } = useAuth();
  const dispatch = useAppDispatch();

  // Khi header mount, nếu có token và chưa có user, tự động lấy lại user
  useEffect(() => {
    const token = localStorage.getItem("accessToken");
    if (token && !user) {
      dispatch(getCurrentUser());
    }
  }, [dispatch, user]);

  // Cập nhật state khi localStorage thay đổi và khi nhận custom event loginStateChanged
  useEffect(() => {
    const handleStorage = () => {
      setIsLoggedIn(localStorage.getItem("isLoggedIn") === "true");
    };
    const handleLoginStateChanged = () => {
      setIsLoggedIn(localStorage.getItem("isLoggedIn") === "true");
      dispatch(logout());
    };
    window.addEventListener("storage", handleStorage);
    window.addEventListener("loginStateChanged", handleLoginStateChanged);
    return () => {
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener("loginStateChanged", handleLoginStateChanged);
    };
  }, [dispatch]);

  // Ngăn cuộn trang khi mở menu mobile
  useEffect(() => {
    document.body.style.overflow = isMenuOpen ? "hidden" : "auto";
  }, [isMenuOpen]);

  return (
    <header className="fixed top-0 left-0 w-full h-[80px] bg-white dark:bg-black text-gray-900 dark:text-white border-b border-gray-200 dark:border-neutral-800 z-[9999] backdrop-blur-sm">
      <div className="max-w-7xl mx-auto flex justify-between items-center w-full h-full px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link to="/" className="flex-shrink-0">
          <img
            src={isDarkMode ? LogoWhite : LogoBlack}
            alt="CINECHAO Logo"
            className="h-8 sm:h-10 md:h-12 object-contain"
          />
        </Link>

        {/* Navigation cho Desktop */}
        <nav className="hidden md:flex items-center space-x-2 lg:space-x-4">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={`px-3 lg:px-4 xl:px-6 py-2 rounded-full text-sm font-semibold transition-colors flex items-center space-x-2 ${link.className}`}
            >
              {link.icon}
              <span className="hidden lg:inline">{link.text}</span>
            </Link>
          ))}
        </nav>

        {/* User Actions cho Desktop */}
        <div className="hidden md:flex items-center space-x-2 lg:space-x-3">
          <UserActions
            isLoggedIn={isLoggedIn}
            setIsLoggedIn={setIsLoggedIn}
            isDarkMode={isDarkMode}
            toggleDarkMode={toggleDarkMode}
          />
        </div>

        {/* Mobile Controls */}
        <div className="md:hidden flex items-center space-x-2 relative z-[10000]">
          {/* Mobile Dark Mode Toggle */}
          <button
            className="p-2 hover:bg-gray-100 dark:hover:bg-neutral-800 rounded-lg transition-colors"
            onClick={toggleDarkMode}
            aria-label="Toggle dark mode"
          >
            {isDarkMode ? (
              <SunIcon className="h-5 w-5" />
            ) : (
              <MoonIcon className="h-5 w-5" />
            )}
          </button>

          {/* Hamburger Menu Icon cho Mobile */}
          <button
            onClick={() => {
              setIsMenuOpen(!isMenuOpen);
            }}
            className="p-2 hover:bg-gray-100 dark:hover:bg-neutral-800 rounded-lg transition-colors relative z-[10001]"
            aria-label="Open menu"
          >
            <Bars3Icon className="h-6 w-6" />
          </button>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      {isMenuOpen && (
        <div
          className="md:hidden fixed inset-0 z-[999999]"
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 999999,
          }}
        >
          {/* Dark overlay background - click to close */}
          <div
            className="absolute inset-0 bg-black/80"
            onClick={() => setIsMenuOpen(false)}
          />

          {/* Slide-in menu from right - reduced size */}
          <div
            className="absolute top-0 right-0 h-screen w-3/5 max-w-xs bg-white dark:bg-black shadow-2xl transform transition-transform duration-300 ease-out"
            style={{
              transform: isMenuOpen ? "translateX(0)" : "translateX(100%)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Mobile Header - compact */}
            <div className="flex justify-between items-center p-4 border-b border-gray-200 dark:border-neutral-700 bg-white dark:bg-black">
              <Link
                to="/"
                onClick={() => setIsMenuOpen(false)}
                className="flex items-center space-x-2"
              >
                <img
                  src={isDarkMode ? LogoWhite : LogoBlack}
                  alt="CINECHAO Logo"
                  className="h-8 object-contain"
                />
              </Link>
              <button
                onClick={() => setIsMenuOpen(false)}
                className="p-2 hover:bg-gray-100 dark:hover:bg-neutral-800 rounded-full transition-all duration-200"
                aria-label="Close menu"
              >
                <XMarkIcon className="h-5 w-5" />
              </button>
            </div>

            {/* Mobile Navigation - more compact */}
            <div
              className="flex-1 overflow-y-auto bg-white dark:bg-black"
              style={{ height: "calc(100vh - 64px)" }}
            >
              <nav className="p-4 space-y-2">
                {navLinks.map((link) => (
                  <Link
                    key={link.path}
                    to={link.path}
                    onClick={() => setIsMenuOpen(false)}
                    className={`flex items-center space-x-3 p-3 rounded-lg text-base font-semibold transition-all duration-200 hover:scale-105 hover:shadow-md ${link.className}`}
                  >
                    {link.icon}
                    <span>{link.text}</span>
                  </Link>
                ))}
              </nav>

              {/* Mobile User Actions - compact */}
              <div className="p-4 border-t border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-900">
                <MobileUserActions
                  isLoggedIn={isLoggedIn}
                  setIsLoggedIn={setIsLoggedIn}
                  isDarkMode={isDarkMode}
                  toggleDarkMode={toggleDarkMode}
                  onCloseMenu={() => setIsMenuOpen(false)}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

// Tách UserActions để tái sử dụng cho desktop
interface UserActionsProps {
  isLoggedIn: boolean;
  setIsLoggedIn: React.Dispatch<React.SetStateAction<boolean>>;
  isDarkMode: boolean;
  toggleDarkMode: () => void;
}

const UserActions: React.FC<UserActionsProps> = ({
  isDarkMode,
  toggleDarkMode,
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useAppDispatch();
  const [showMenu, setShowMenu] = useState(false);
  const { avatarUrl: contextAvatarUrl } = useAvatar();
  const [searchQuery, setSearchQuery] = useState("");
  const { user } = useAuth();
  const isReduxLoggedIn = !!user;

  // Reset search query when navigating away from search page
  useEffect(() => {
    if (!location.pathname.includes("/search")) {
      setSearchQuery("");
    }
  }, [location.pathname]);

  // Chỉ hiển thị user info khi role là member
  const shouldShowUserInfo =
    isReduxLoggedIn && user?.role_name?.toLowerCase() === "member";

  const userName = user?.username || user?.full_name || "User";
  const userEmail = user?.email || "user@email.com";
  const displayAvatarUrl =
    contextAvatarUrl ||
    `https://i.pravatar.cc/40?u=${
      user?.account_id || user?.username || userName
    }`;
  let menuTimeout: NodeJS.Timeout;

  // Đóng menu khi click ra ngoài
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest(".user-avatar-menu")) setShowMenu(false);
    };
    if (showMenu) document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [showMenu]);

  // Xử lý hover mượt mà hơn
  const handleAvatarMouseEnter = () => {
    clearTimeout(menuTimeout);
    setShowMenu(true);
  };
  const handleAvatarMouseLeave = () => {
    menuTimeout = setTimeout(() => setShowMenu(false), 200);
  };
  const handleMenuMouseEnter = () => {
    clearTimeout(menuTimeout);
    setShowMenu(true);
  };
  const handleMenuMouseLeave = () => {
    menuTimeout = setTimeout(() => setShowMenu(false), 200);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <>
      {/* Search Bar - Responsive */}
      <form onSubmit={handleSearch} className="relative">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search..."
          className="bg-card text-foreground px-3 lg:px-4 py-2 rounded-full text-sm w-32 sm:w-40 lg:w-52 focus:outline-none focus:ring-2 focus:ring-primary"
        />
        <button
          type="submit"
          className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-primary transition-colors"
        >
          <FiSearch className="h-4 w-4" />
        </button>
      </form>

      {/* User Actions */}
      {shouldShowUserInfo ? (
        <div
          className="relative user-avatar-menu"
          onMouseEnter={handleAvatarMouseEnter}
          onMouseLeave={handleAvatarMouseLeave}
        >
          <button
            className="flex items-center space-x-2 px-2 py-1 rounded-full hover:bg-primary/10 transition-colors"
            onClick={() => setShowMenu((v) => !v)}
          >
            <img
              src={displayAvatarUrl}
              alt="avatar"
              className="h-8 w-8 rounded-full object-cover border border-gray-300"
            />
            <span className="hidden xl:inline font-semibold text-sm text-foreground">
              {userName}
            </span>
          </button>
          {showMenu && (
            <div
              className="absolute right-0 mt-2 w-48 bg-white dark:bg-neutral-800 rounded-xl shadow-lg border border-gray-200 dark:border-neutral-700 z-50"
              onMouseEnter={handleMenuMouseEnter}
              onMouseLeave={handleMenuMouseLeave}
            >
              <div className="px-4 py-3 border-b border-gray-100 dark:border-neutral-700">
                <span className="block font-semibold text-foreground">
                  {userName}
                </span>
                <span className="block text-xs text-muted-foreground">
                  {userEmail}
                </span>
              </div>
              <button
                className="w-full text-left px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-neutral-700 transition-colors"
                onClick={() => {
                  setShowMenu(false);
                  navigate("/user-info");
                }}
              >
                Personal information
              </button>
              <button
                className="w-full text-left px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-neutral-700 rounded-b-xl transition-colors"
                onClick={async () => {
                  await dispatch(logout());
                  localStorage.removeItem("isLoggedIn");
                  navigate("/");
                  if (location.pathname === "/") {
                    window.location.reload();
                  }
                }}
              >
                Log out
              </button>
            </div>
          )}
        </div>
      ) : (
        <button
          onClick={() => navigate("/login")}
          className="px-3 lg:px-4 py-2 rounded-full bg-primary text-primary-foreground text-sm font-semibold hover:bg-accent transition-colors"
        >
          Login
        </button>
      )}

      {/* Dark Mode Toggle */}
      <button
        className="p-2 rounded-full hover:bg-muted transition-colors"
        onClick={toggleDarkMode}
        aria-label="Toggle dark mode"
      >
        {isDarkMode ? (
          <SunIcon className="h-5 w-5" />
        ) : (
          <MoonIcon className="h-5 w-5" />
        )}
      </button>
    </>
  );
};

// Mobile User Actions Component
interface MobileUserActionsProps extends UserActionsProps {
  onCloseMenu: () => void;
}

const MobileUserActions: React.FC<MobileUserActionsProps> = ({
  isDarkMode,
  toggleDarkMode,
  onCloseMenu,
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useAppDispatch();
  const { avatarUrl: contextAvatarUrl } = useAvatar();
  const [searchQuery, setSearchQuery] = useState("");
  const { user } = useAuth();
  const isReduxLoggedIn = !!user;

  // Reset search query when navigating away from search page
  useEffect(() => {
    if (!location.pathname.includes("/search")) {
      setSearchQuery("");
    }
  }, [location.pathname]);

  const shouldShowUserInfo =
    isReduxLoggedIn && user?.role_name?.toLowerCase() === "member";

  const userName = user?.username || user?.full_name || "User";
  const userEmail = user?.email || "user@email.com";
  const displayAvatarUrl =
    contextAvatarUrl ||
    `https://i.pravatar.cc/40?u=${
      user?.account_id || user?.username || userName
    }`;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      onCloseMenu();
    }
  };

  return (
    <div className="space-y-4">
      {/* Mobile Search - more compact */}
      <form onSubmit={handleSearch} className="relative">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search movies..."
          className="w-full bg-white dark:bg-neutral-800 text-foreground px-3 py-3 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary border border-gray-200 dark:border-neutral-700"
        />
        <button
          type="submit"
          className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-primary transition-colors"
        >
          <FiSearch size={16} />
        </button>
      </form>

      {/* Mobile User Info - compact */}
      {shouldShowUserInfo ? (
        <div className="space-y-3">
          <div className="flex items-center space-x-3 p-3 bg-white dark:bg-neutral-800 rounded-lg border border-gray-200 dark:border-neutral-700 shadow-sm">
            <img
              src={displayAvatarUrl}
              alt="avatar"
              className="h-10 w-10 rounded-full object-cover border-2 border-gray-200 dark:border-neutral-600"
            />
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-sm text-foreground truncate">
                {userName}
              </div>
              <div className="text-xs text-muted-foreground truncate">{userEmail}</div>
            </div>
          </div>

          <div className="space-y-2">
            <button
              className="w-full text-left p-3 text-sm hover:bg-gray-100 dark:hover:bg-neutral-700 rounded-lg transition-all duration-200 border border-gray-200 dark:border-neutral-700"
              onClick={() => {
                navigate("/user-info");
                onCloseMenu();
              }}
            >
              Personal information
            </button>
            <button
              className="w-full text-left p-3 text-sm hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-all duration-200 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800"
              onClick={async () => {
                await dispatch(logout());
                localStorage.removeItem("isLoggedIn");
                navigate("/");
                onCloseMenu();
                if (location.pathname === "/") {
                  window.location.reload();
                }
              }}
            >
              Log out
            </button>
          </div>
        </div>
      ) : (
        <button
          onClick={() => {
            navigate("/login");
            onCloseMenu();
          }}
          className="w-full p-3 rounded-lg bg-primary text-primary-foreground text-base font-semibold hover:bg-accent transition-all duration-200 shadow-md"
        >
          Login
        </button>
      )}

      {/* Mobile Controls - compact dark mode toggle */}
      <div className="flex items-center justify-center p-2 bg-white dark:bg-neutral-800 rounded-lg border border-gray-200 dark:border-neutral-700 shadow-sm">
        <button
          className="p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-neutral-700 transition-all duration-200"
          onClick={toggleDarkMode}
          aria-label="Toggle dark mode"
        >
          {isDarkMode ? (
            <SunIcon className="h-3.5 w-3.5" />
          ) : (
            <MoonIcon className="h-3.5 w-3.5" />
          )}
        </button>
      </div>
    </div>
  );
};

export default Header;

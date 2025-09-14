import React from "react";
import { FcGoogle } from "react-icons/fc";

interface GoogleLoginButtonProps {
  onClick: () => void;
  loading?: boolean;
  disabled?: boolean;
  className?: string;
}

export const GoogleLoginButton: React.FC<GoogleLoginButtonProps> = ({
  onClick,
  loading = false,
  disabled = false,
  className = "",
}) => {
  return (
    <button
      onClick={onClick}
      disabled={disabled || loading}
      className={`
        w-full flex items-center justify-center gap-3 px-4 py-3 
        border border-gray-300 dark:border-gray-600 rounded-lg
        bg-white dark:bg-neutral-700 text-gray-700 dark:text-gray-200
        font-medium text-sm transition-all duration-200
        hover:bg-gray-50 dark:hover:bg-neutral-600
        focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2
        disabled:opacity-50 disabled:cursor-not-allowed
        ${className}
      `}
    >
      {loading ? (
        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-gray-600"></div>
      ) : (
        <FcGoogle className="w-5 h-5" />
      )}
      <span>
        {loading ? "Đang đăng nhập..." : "Đăng nhập với Google"}
      </span>
    </button>
  );
}; 
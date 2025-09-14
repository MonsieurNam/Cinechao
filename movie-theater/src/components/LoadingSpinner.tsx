import React from "react";

interface LoadingSpinnerProps {
  message?: string;
  size?: "sm" | "md" | "lg";
  fullScreen?: boolean;
}

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  message = "Đang tải...",
  size = "md",
  fullScreen = true,
}) => {
  const sizeClasses = {
    sm: "w-6 h-6",
    md: "w-12 h-12",
    lg: "w-16 h-16",
  };

  const containerClasses = fullScreen
    ? "min-h-screen flex items-center justify-center bg-background"
    : "flex items-center justify-center p-8";

  return (
    <div className={containerClasses}>
      <div className="text-center">
        <div className="relative">
          {/* Spinner */}
          <div className={`${sizeClasses[size]} mx-auto mb-4`}>
            <div className="animate-spin rounded-full border-4 border-gray-200 border-t-primary"></div>
          </div>

          {/* CineMax logo overlay */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center">
              <span className="text-white text-xs font-bold">C</span>
            </div>
          </div>
        </div>

        {message && (
          <p className="text-text-secondary text-sm font-medium">{message}</p>
        )}
      </div>
    </div>
  );
};

export default LoadingSpinner;

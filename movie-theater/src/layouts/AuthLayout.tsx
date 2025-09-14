// src/layouts/AuthLayout.tsx
import React from 'react';

interface AuthLayoutProps {
  children: React.ReactNode;
}

const AuthLayout: React.FC<AuthLayoutProps> = ({ children }) => {
  return (
    // Áp dụng style từ login-screen trong demo HTML
    <div className="min-h-screen flex items-center justify-center p-4 bg-gray-50 dark:bg-gray-900 font-body">
      {children}
    </div>
  );
};

export default AuthLayout;
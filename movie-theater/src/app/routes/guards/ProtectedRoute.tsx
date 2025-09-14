import { useAppSelector } from "@/app/hooks";
import type { RootState } from "@/app/store";
import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { ROUTE_PATHS } from "../config/routePaths";

interface ProtectedRouteProps {
  children: React.ReactNode;
  redirectTo?: string;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  redirectTo = ROUTE_PATHS.LOGIN,
}) => {
  const { isAuthenticated } = useAppSelector((state: RootState) => state.auth);
  const location = useLocation();

  if (!isAuthenticated) {
    // Lưu URL hiện tại để redirect sau khi login
    return (
      <Navigate to={redirectTo} replace state={{ from: location.pathname }} />
    );
  }

  return <>{children}</>;
};

export default ProtectedRoute;

import { useAppSelector } from "@/app/hooks";
import type { RootState } from "@/app/store";
import { Navigate, useLocation } from "react-router-dom";
import { ROUTE_PATHS } from "../config/routePaths";

interface RoleGuardProps {
  allowedRoles: string[];
  children: React.ReactNode;
}

const RoleGuard: React.FC<RoleGuardProps> = ({ allowedRoles, children }) => {
  const { user } = useAppSelector((state: RootState) => state.auth);
  const location = useLocation();

  // Lấy role_name từ user, chuyển về lowercase để so sánh
  const roleName = user?.role_name?.toLowerCase() || null;
  const allowed = allowedRoles.map((r) => r.toLowerCase());

  if (!roleName || !allowed.includes(roleName)) {
    // Nếu không đúng role, chuyển hướng về trang không có quyền
    return (
      <Navigate
        to={ROUTE_PATHS.UNAUTHORIZED}
        replace
        state={{ from: location }}
      />
    );
  }

  return <>{children}</>;
};

export default RoleGuard;

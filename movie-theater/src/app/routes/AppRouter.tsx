import React from "react";
import { Route, Routes } from "react-router-dom";
import ProtectedRoute from "./guards/ProtectedRoute";
import RoleGuard from "./guards/RoleGuard";

// Route modules
import AdminRoutes from "./admin/AdminRoutes";
import EmployeeRoutes from "./employee/EmployeeRoutes";
import TestRoutes from "./test/TestRoutes";

// Public pages
import PaymentResultPage from "@/features/booking/payment/pages/PaymentResultPage";
import NotFound from "@/layouts/NotFound";
import GuestRoutes from "./guest/GuestRoutes";

const AppRouter: React.FC = () => {
  // TODO: Logic kiểm tra auth sau này
  // const isAuthenticated = false;
  // const userRole = null;

  return (
    <Routes>
      {/* Payment Result - Loading page, no layout */}
      <Route path="/payment-result" element={<PaymentResultPage />} />

      {/* Public Routes */}
      <Route path="/*" element={<GuestRoutes />} />

      {/* Admin Routes */}
      <Route
        path="/app/admin/*"
        element={
          <ProtectedRoute>
            <RoleGuard allowedRoles={["admin"]}>
              <AdminRoutes />
            </RoleGuard>
          </ProtectedRoute>
        }
      />

      {/* Employee Routes */}
      <Route
        path="/app/employee/*"
        element={
          <ProtectedRoute>
            <RoleGuard allowedRoles={["employee"]}>
              <EmployeeRoutes />
            </RoleGuard>
          </ProtectedRoute>
        }
      />

      {/* Test Routes */}
      <Route path="/test/*" element={<TestRoutes />} />

      {/* Catch-all redirect */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

export default AppRouter;

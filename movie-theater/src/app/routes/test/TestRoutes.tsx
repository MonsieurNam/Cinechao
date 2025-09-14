import { useAuth } from "@/app/hooks/useRedux";
import SeatPageTest from "@/features/shared/components/seat/SeatPageTest";
import BannerCarouselPage from "@/features/test/pages/BannerCarouselPage";
import BookingTestPage from "@/features/test/pages/BookingTestPage";
import MovieCardPage from "@/features/test/pages/MovieCardPage";
import SeatLayoutTestPage from "@/features/test/pages/SeatLayoutTestPage";

import TestLayout from "@/layouts/TestLayout";
import React from "react";
import { Route, Routes } from "react-router-dom";

// Test component để kiểm tra auth state
const AuthTestPage: React.FC = () => {
  const { user, isAuthenticated, loading } = useAuth();

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Auth Test Page</h1>
      <div className="space-y-4">
        <div>
          <strong>Loading:</strong> {loading ? "Yes" : "No"}
        </div>
        <div>
          <strong>Authenticated:</strong> {isAuthenticated ? "Yes" : "No"}
        </div>
        <div>
          <strong>User:</strong>
          <pre className="bg-gray-100 p-2 rounded mt-2">
            {JSON.stringify(user, null, 2)}
          </pre>
        </div>
        <div>
          <strong>Role:</strong> {user?.role_name || "None"}
        </div>
        <div>
          <strong>Role ID:</strong> {user?.role_id || "None"}
        </div>
      </div>
    </div>
  );
};

const TestRoutes: React.FC = () => {
  return (
    <Routes>
      <Route element={<TestLayout />}>
        <Route path="/seat-booking" element={<SeatPageTest />} />
        <Route path="/seat-layout" element={<SeatLayoutTestPage />} />
        <Route path="/booking" element={<BookingTestPage />} />
        <Route path="/MovieCardPage" element={<MovieCardPage />} />
        <Route path="/auth-test" element={<AuthTestPage />} />
        <Route path="/banner-carousel" element={<BannerCarouselPage />} />
        {/* Thêm các test page khác ở đây */}
      </Route>
    </Routes>
  );
};

export default TestRoutes;

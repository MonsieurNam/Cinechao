import BookedTicketDetailsPage from "@/features/management/bookedTicket/pages/BookedTicketDetailsPage";
import BookedTicketManagement from "@/features/management/bookedTicket/pages/BookedTicketManagement";
import CinemaRoomLayoutPage from "@/features/management/cinemaRooms/pages/CinemaRoomLayoutPage";
import CinemaRoomsManagement from "@/features/management/cinemaRooms/pages/CinemaRoomsManagement";
import Dashboard from "@/features/management/dashboard/pages/Dashboard";
import EmployeeDetailsPage from "@/features/management/employees/pages/EmployeeDetail";
import EmployeeManagement from "@/features/management/employees/pages/EmployeeManagement";
import MemberDetailsPage from "@/features/management/members/pages/MemberDetailsPage";
import MemberManagement from "@/features/management/members/pages/MemberManagement";
import AddMoviePage from "@/features/management/movies/add/pages/AddMoviePage";
import EditMoviePage from "@/features/management/movies/edit/pages/EditMoviePage";
import MovieDetailsPage from "@/features/management/movies/pages/MovieDetailsPage";
import MovieManagement from "@/features/management/movies/pages/MovieManagement";
import ShowtimeManagementPage from "@/features/management/movies/pages/ShowtimeManagementPage";
import AddProductPage from "@/features/management/product/pages/AddProductPage";
import EditProductPage from "@/features/management/product/pages/EditProductPage";
import ProductPage from "@/features/management/product/pages/ProductPage";
import AddPromotionPage from "@/features/management/promotions/pages/AddPromotionPage";
import EditPromotionPage from "@/features/management/promotions/pages/EditPromotionPage";
import PromotionManagement from "@/features/management/promotions/pages/PromotionManagement";
import ViewPromotionPage from "@/features/management/promotions/pages/ViewPromotionPage";
import ShowtimePage from "@/features/management/showtime/pages/ShowtimePage";
import AdminLayout from "@/layouts/AdminLayout";
import NotFound from "@/layouts/NotFound";
import React from "react";
import { Navigate, Route, Routes } from "react-router-dom";

const AdminRoutes: React.FC = () => {
  return (
    <Routes>
      <Route path="/" element={<AdminLayout />}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="member-management" element={<MemberManagement />} />
        <Route
          path="member-management/view/:id"
          element={<MemberDetailsPage />}
        />
        <Route path="employee-management" element={<EmployeeManagement />} />
        <Route
          path="employee-management/view/:id"
          element={<EmployeeDetailsPage />}
        />

        <Route
          path="cinema-rooms-management"
          element={<CinemaRoomsManagement />}
        />
        <Route
          path="cinema-rooms-management/layout/:id"
          element={<CinemaRoomLayoutPage />}
        />
        <Route path="promotion-management" element={<PromotionManagement />} />
        <Route path="promotion-management/add" element={<AddPromotionPage />} />
        <Route
          path="promotion-management/view/:id"
          element={<ViewPromotionPage />}
        />
        <Route
          path="promotion-management/edit/:id"
          element={<EditPromotionPage />}
        />
        <Route
          path="booked-ticket-management"
          element={<BookedTicketManagement />}
        />
        <Route
          path="booked-ticket-management/view/:id"
          element={<BookedTicketDetailsPage />}
        />
        <Route path="movie-management" element={<MovieManagement />} />
        <Route path="movie-management/add" element={<AddMoviePage />} />
        <Route
          path="movie-management/view/:id"
          element={<MovieDetailsPage />}
        />
        <Route path="movie-management/edit/:id" element={<EditMoviePage />} />
        <Route
          path="movie-management/:movieId/showtimes"
          element={<ShowtimeManagementPage />}
        />
        <Route path="showtime-management" element={<ShowtimePage />} />
        <Route path="product-management" element={<ProductPage />} />
        <Route path="product-management/add" element={<AddProductPage />} />
        <Route
          path="/product-management/edit/:id"
          element={<EditProductPage />}
        />
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

export default AdminRoutes;

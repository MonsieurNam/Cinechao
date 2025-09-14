import React from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import EmployeeLayout from "../../../layouts/EmployeeLayout";

// Selling Flow Pages
import ConcessionsPage from "../../../features/selling/pages/ConcessionsPage";
import ConfirmationPage from "../../../features/selling/pages/ConfirmationPage";
import FilmSelectionPage from "../../../features/selling/pages/FilmSelectionPage";
import MovieDetailsPage from "../../../features/selling/pages/MovieDetailsPage";
import PaymentPage from "../../../features/selling/pages/PaymentPage";
import SeatSelectionPage from "../../../features/selling/pages/SeatSelectionPage";
import TicketViewPage from "../../../features/selling/pages/TicketViewPage";

// Management Pages
import NotFound from "@/layouts/NotFound";
import BookingDetailsPage from "../../../features/management/bookings/pages/BookingDetailsPage";
import ManageBookingsPage from "../../../features/management/bookings/pages/ManageBookingsPage";

const EmployeeRoutes: React.FC = () => {
  return (
    <Routes>
      {/* Employee Layout với nested routes */}
      <Route path="/*" element={<EmployeeLayout />}>
        {/* Default redirect */}
        <Route index element={<Navigate to="dashboard" replace />} />

        {/* Dashboard - Film Selection */}
        <Route path="dashboard" element={<FilmSelectionPage />} />

        {/* ======================================================= */}
        {/* === THAY ĐỔI QUAN TRỌNG TRONG SELLING FLOW ROUTES === */}
        {/* ======================================================= */}

        {/* 1. Chọn phim -> Xem chi tiết và suất chiếu */}
        <Route path="movies/:movieId" element={<MovieDetailsPage />} />
        
        {/* 2. Chọn suất chiếu -> Xem ghế */}
        {/* THAY ĐỔI: Route này giờ sẽ dựa vào showtimeId */}
        <Route path="showtimes/:showtimeId/seats" element={<SeatSelectionPage />} />

        {/* 3. Chọn ghế -> Chọn đồ ăn/thức uống */}
        {/* THAY ĐỔI: Route này cũng nên dựa vào showtimeId để giữ ngữ cảnh */}
        <Route path="showtimes/:showtimeId/concessions" element={<ConcessionsPage />} />
        
        {/* 4. Chọn đồ ăn -> Thanh toán */}
        <Route path="showtimes/:showtimeId/payment" element={<PaymentPage />} />

        {/* 5. Thanh toán xong -> Trang xác nhận & Xem vé */}
        {/* Các route này dùng bookingId từ query param nên có thể giữ nguyên */}
        <Route path="confirmation/" element={<ConfirmationPage />} />
        <Route path="ticket" element={<TicketViewPage />} />

        {/* ======================================= */}
        {/* === KẾT THÚC THAY ĐỔI === */}
        {/* ======================================= */}

        {/* Management Routes (giữ nguyên) */}
        <Route path="bookings" element={<ManageBookingsPage />} />
        <Route path="bookings/:bookingId" element={<BookingDetailsPage />} />

        {/* Catch-all redirect cho employee routes */}
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
};

export default EmployeeRoutes;
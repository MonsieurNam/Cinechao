import BookingFlowPage from "@/features/booking/BookingFlowPage";
import BookingSuccessPage from "@/features/booking/BookingSuccessPage";
import TicketDetailsPage from "@/features/booking/TicketDetailsPage";
import PaymentResultPage from "@/features/booking/payment/pages/PaymentResultPage";

import { HomePage } from "@/features/users/guest/home/pages/HomePage";
import MovieDetail from "@/features/users/guest/home/pages/MovieDetails";
import MovieList from "@/features/users/guest/home/pages/MovieList";
import MovieSearchResults from "@/features/users/guest/home/pages/MovieSearchResults";
import PromotionDetails from "@/features/users/guest/home/pages/PromotionDetails";
import ShowTimePage from "@/features/users/guest/home/pages/ShowTimePage";
import UserInformation from "@/features/users/guest/home/pages/UserInformation";
import RecordDetailsPage from "@/features/users/guest/home/pages/RecordDetailsPage";
import ForgotPassword from "@/features/users/guest/login-register/pages/ForgotPassword";
import Login from "@/features/users/guest/login-register/pages/Login";
import Register from "@/features/users/guest/login-register/pages/Register";
import ResetPassword from "@/features/users/guest/login-register/pages/ResetPassword";
import GuestLayout from "@/layouts/GuestLayout";
import NotFound from "@/layouts/NotFound";
import React from "react";
import { Route, Routes } from "react-router-dom";

const GuestRoutes: React.FC = () => {
  return (
    <Routes>
      <Route element={<GuestLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/movie-list" element={<MovieList />} />
        <Route path="/search" element={<MovieSearchResults />} />
        <Route path="/movie-detail/:id" element={<MovieDetail />} />
        <Route path="/promotion-details/:id" element={<PromotionDetails />} />
        <Route
          path="/booking-success/:invoiceId"
          element={<BookingSuccessPage />}
        />
        <Route
          path="/ticket-details/:id/:ticketId"
          element={<TicketDetailsPage />}
        />
        <Route path="/show-times" element={<ShowTimePage />} />
        <Route path="/user-info" element={<UserInformation />} />
        <Route
          path="/user-info/record/:recordId"
          element={<RecordDetailsPage />}
        />
        <Route
          path="/booking/:movieId/:showtimeId"
          element={<BookingFlowPage />}
        />
        <Route path="/payment-result" element={<PaymentResultPage />} />

        <Route path="*" element={<NotFound />} />
        {/* thêm route khác nếu cần */}
      </Route>
    </Routes>
  );
};

export default GuestRoutes;

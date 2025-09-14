/* eslint-disable @typescript-eslint/no-explicit-any */
// src/features/management/bookings/pages/BookingDetailsPage.tsx

import { Button } from "@/components/ui/button";
import {
  faArrowLeft,
  faCalendarAlt,
  faCheckCircle,
  faClock,
  faCouch,
  faExclamationTriangle,
  faFilm,
  faMapMarkerAlt,
  faMugHot,
  faPrint,
  faSpinner,
  faUser,
  faCreditCard,
  faIdCard,
  faPhone,
  faEnvelope,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import React, { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { useAppDispatch, useAppSelector } from "../../../../app/hooks";
import { clearCurrentInvoiceDetails, fetchInvoiceDetails, updateInvoiceStatus } from "../invoicesSlice";

// Giữ nguyên khai báo interface của bạn
interface InvoiceDetails {
  invoice: {
    INVOICE_ID: string;
    ACCOUNT_ID: string;
    BOOKING_DATE: string;
    TOTAL_AMOUNT: number;
    USE_SCORE: number;
    ADD_SCORE: number;
    PROMOTION_ID: string | null;
    PAYMENT_METHOD: string;
    MOVIE_ID: string;
    MOVIE_SHOWTIME_ID: number;
    STATUS: string;
    CREATED_AT: string;
    customer_name: string;
    customer_email: string;
    customer_phone: string;
  };
  movie: {
    MOVIE_ID: string;
    MOVIE_NAME_ENGLISH: string;
    DIRECTOR: string;
    ACTOR: string;
    CONTENT: string;
    FROM_DATE: string;
    TO_DATE: string;
    TRAILER_URL: string;
    POSTER_URL: string;
    BANNER_URL: string;
    RATING: number;
    DURATION: number;
    AGE_RATING: string;
    STATUS: number;
    VERSION_NAME: string;
    COMPANY_NAME: string;
  };
  showtime: {
    MOVIE_SHOWTIME_ID: number;
    MOVIE_ID: string;
    CINEMA_ROOM_ID: number;
    START_TIME: string;
    END_TIME: string;
    ROOM_NAME: string;
    CAPACITY: number;
    ROOM_TYPE: string;
  };
  seats: Array<{
    SEAT_ID: number;
    SEAT_CODE: string;
    SEAT_TYPE_ID: number;
    STATUS: string;
    SEAT_TYPE_NAME: string;
    PRICE: number;
  }>;
  food_drinks: Array<{
    FOOD_DRINK_ID: number;
    QUANTITY: number;
    FOOD_DRINK_NAME: string;
    DESCRIPTION: string;
    PRICE: number;
    IMAGE_URL: string;
    CATEGORY: string;
    TOTAL_PRICE: number;
  }>;
  promotion: {
    PROMOTION_ID: string;
    PROMOTION_NAME: string;
    DESCRIPTION: string;
    DISCOUNT_PERCENT: number;
    DISCOUNT_AMOUNT: number;
    MIN_AMOUNT: number;
    MAX_DISCOUNT: number;
    START_DATE: string;
    END_DATE: string;
  } | null;
  genres: Array<{
    GENRES_ID: number;
    GENRES_NAME: string;
  }>;
  summary: {
    total_seat_price: number;
    total_food_drink_price: number;
    subtotal: number;
    discount_amount: number;
    score_used: number;
    score_earned: number;
    final_amount: number;
    total_seats: number;
    total_food_drink_items: number;
  };
}

const BookingDetailsPage: React.FC = () => {
  const { bookingId } = useParams<{ bookingId: string }>(); 
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const {
    currentInvoiceDetails: booking,
    status,
    error,
  } = useAppSelector((state) => state.invoices) as {
    currentInvoiceDetails: InvoiceDetails | null;
    status: string;
    error: string | null;
  };

  useEffect(() => {
    if (bookingId) {
      dispatch(fetchInvoiceDetails(bookingId));
    }
    return () => {
      dispatch(clearCurrentInvoiceDetails());
    };
  }, [bookingId, dispatch]);

  useEffect(() => {
    if (!bookingId) {
        navigate("/app/employee/bookings", { replace: true });
    }
  }, [bookingId, navigate]);

  const handleBack = () => navigate(-1);

  const handleViewTicket = () => {
    if (booking?.invoice.INVOICE_ID) {
      navigate(`/app/employee/ticket?invoiceId=${booking.invoice.INVOICE_ID}`);
    }
  };

  const handleMarkAsPaid = async () => {
    if (booking?.invoice.INVOICE_ID) {
      const resultAction = await dispatch(
        updateInvoiceStatus({
          invoiceId: booking.invoice.INVOICE_ID,
          status: "paid",
        })
      );
      if (updateInvoiceStatus.fulfilled.match(resultAction)) {
        toast.success("Invoice status updated to Paid!");
      } else {
        toast.error(`Failed to update status: ${resultAction.payload}`);
      }
    }
  };
  
  const formatDateTime = (dateString: string) => new Date(dateString).toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  const formatDuration = (minutes: number) => `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
  const formatCurrency = (amount: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
  
  const getStatusClasses = (status: string | null) => {
    switch (status) {
      case "paid": return "bg-green-500 text-white";
      case "pending": return "bg-yellow-500 text-white";
      case "cancelled": case "failed": return "bg-red-500 text-white";
      default: return "bg-gray-500 text-white";
    }
  };

  if (status === "loading") {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <FontAwesomeIcon icon={faSpinner} spin size="4x" className="text-blue-500 mb-4" />
          <p className="text-lg text-gray-600 dark:text-gray-300">Loading booking details...</p>
        </div>
      </div>
    );
  }

  if (status === "failed" || !booking) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-6">
        <div className="text-center max-w-md">
          <FontAwesomeIcon icon={faExclamationTriangle} size="4x" className="text-red-500 mb-4" />
          <h2 className="text-2xl font-bold text-red-700 dark:text-red-400 mb-4">Could Not Load Booking Details</h2>
          <p className="text-gray-600 dark:text-gray-300 mb-8">{error || "The booking might not exist or has been removed."}</p>
          <Button onClick={() => navigate("/app/employee/bookings")} className="bg-blue-600 hover:bg-blue-700 text-white">
            <FontAwesomeIcon icon={faArrowLeft} className="mr-2" />
            Back to Bookings List
          </Button>
        </div>
      </div>
    );
  }

  const { invoice, movie, showtime, seats, food_drinks, genres, summary } = booking;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center">
            <Button onClick={handleBack} className="mr-4 p-2 rounded-full bg-orange-500 hover:bg-orange-600 text-white">
              <FontAwesomeIcon icon={faArrowLeft} />
            </Button>
            <div>
              <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Booking Details</h1>
              <div className="flex items-center mt-1">
                <span className="text-sm text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">
                  ID: {invoice.INVOICE_ID}
                </span>
                <span className={`ml-2 px-3 py-1 rounded text-sm font-semibold ${getStatusClasses(invoice.STATUS)}`}>
                  {invoice.STATUS?.toUpperCase()}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-6">
        <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
          
          {/* Left Column */}
          <div className="xl:col-span-3 space-y-6">
            
            {/* Movie & Showtime */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center text-purple-600">
                <FontAwesomeIcon icon={faFilm} className="mr-2" />
                Movie & Showtime
              </h3>
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Movie</p>
                    <p className="font-semibold text-gray-800 dark:text-gray-200">{movie.MOVIE_NAME_ENGLISH}</p>
                    {genres && genres.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-1">
                        {genres.map((genre) => (
                          <span key={genre.GENRES_ID} className="bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-200 px-2 py-1 rounded text-xs">
                            {genre.GENRES_NAME}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Duration & Rating</p>
                    <p className="font-semibold text-gray-800 dark:text-gray-200">
                      {formatDuration(movie.DURATION)} • {movie.AGE_RATING} • ⭐{movie.RATING}/10
                    </p>
                  </div>
                </div>
                <div className="space-y-3">
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Showtime</p>
                    <p className="font-semibold text-gray-800 dark:text-gray-200">{formatDateTime(showtime.START_TIME)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Room</p>
                    <p className="font-semibold text-gray-800 dark:text-gray-200">{showtime.ROOM_NAME} ({showtime.ROOM_TYPE})</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Seats ({seats.length})</p>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {seats.map((seat) => (
                        <span key={seat.SEAT_ID} className="bg-orange-500 text-white px-2 py-1 rounded text-sm font-semibold">
                          {seat.SEAT_CODE}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Customer Info */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center text-green-600">
                <FontAwesomeIcon icon={faUser} className="mr-2" />
                Customer Information
              </h3>
              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Name</p>
                  <p className="font-semibold text-gray-800 dark:text-gray-200">{invoice.customer_name}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Email</p>
                  <p className="font-semibold text-gray-800 dark:text-gray-200">{invoice.customer_email}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Phone</p>
                  <p className="font-semibold text-gray-800 dark:text-gray-200">{invoice.customer_phone}</p>
                </div>
              </div>
              <div className="grid md:grid-cols-2 gap-4 mt-4">
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Booking Date</p>
                  <p className="font-semibold text-gray-800 dark:text-gray-200">{formatDateTime(invoice.BOOKING_DATE)}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Payment Method</p>
                  <p className="font-semibold text-gray-800 dark:text-gray-200">{invoice.PAYMENT_METHOD}</p>
                </div>
              </div>
            </div>

            {/* Food & Drinks */}
            {food_drinks && food_drinks.length > 0 && (
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
                <h3 className="text-lg font-semibold mb-4 flex items-center text-orange-600">
                  <FontAwesomeIcon icon={faMugHot} className="mr-2" />
                  Food & Beverages
                </h3>
                <div className="space-y-3">
                  {food_drinks.map((item) => (
                    <div key={item.FOOD_DRINK_ID} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                      <div className="flex items-center space-x-3">
                        {item.IMAGE_URL && (
                          <img src={item.IMAGE_URL} alt={item.FOOD_DRINK_NAME} className="w-10 h-10 rounded object-cover" />
                        )}
                        <div>
                          <p className="font-semibold text-gray-800 dark:text-gray-200">{item.FOOD_DRINK_NAME}</p>
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            {item.CATEGORY} • Qty: {item.QUANTITY}
                          </p>
                        </div>
                      </div>
                      <p className="font-bold text-orange-600">{formatCurrency(item.TOTAL_PRICE)}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column - Actions */}
          <div className="xl:col-span-1">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 sticky top-28">
              <div className="bg-gray-800 text-white p-4 rounded-t-xl">
                <h3 className="font-semibold flex items-center">
                  <FontAwesomeIcon icon={faCreditCard} className="mr-2" />
                  Actions
                </h3>
              </div>
              <div className="p-4 space-y-4">
                {invoice.STATUS === "pending" && (
                  <Button onClick={handleMarkAsPaid} className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3">
                    <FontAwesomeIcon icon={faCheckCircle} className="mr-2" />
                    Mark as Paid
                  </Button>
                )}
                {invoice.STATUS === "paid" && (
                  <Button onClick={handleViewTicket} className="w-full bg-green-600 hover:bg-green-700 text-white py-3">
                    <FontAwesomeIcon icon={faPrint} className="mr-2" />
                    Print Ticket
                  </Button>
                )}
                
                <div className="pt-4 border-t border-gray-200 dark:border-gray-600">
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-500">Total Seats</span>
                      <span className="font-semibold">{summary.total_seats}</span>
                    </div>
                    {summary.total_food_drink_items > 0 && (
                      <div className="flex justify-between">
                        <span className="text-gray-500">Food Items</span>
                        <span className="font-semibold">{summary.total_food_drink_items}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-gray-500">Status</span>
                      <span className={`px-2 py-1 rounded text-xs font-semibold ${getStatusClasses(invoice.STATUS)}`}>
                        {invoice.STATUS?.toUpperCase()}
                      </span>
                    </div>
                  </div>
                </div>

                {/* --- BẮT ĐẦU: KHỐI MÃ MỚI ĐƯỢC THÊM --- */}
                <div className="pt-4 border-t border-gray-200 dark:border-gray-600">
                  <div className="flex justify-between items-center">
                    <span className="text-lg font-bold text-gray-800 dark:text-gray-100">
                      Total Amount
                    </span>
                    <span className="text-xl font-bold text-blue-600 dark:text-blue-400">
                      {formatCurrency(invoice.TOTAL_AMOUNT)}
                    </span>
                  </div>
                </div>
                {/* --- KẾT THÚC: KHỐI MÃ MỚI ĐƯỢC THÊM --- */}

              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingDetailsPage;
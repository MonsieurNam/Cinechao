import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type {
  InvoiceDetails,
  InvoiceDetailsResponse,
} from "@/features/shared/data/bookedTickets";
import axiosInstance from "@/services/api/axiosInstance";
import React, { useEffect, useState } from "react";
import * as FaIcons from "react-icons/fa";
import { useNavigate, useParams } from "react-router-dom";

const BookedTicketDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [invoiceDetails, setInvoiceDetails] = useState<InvoiceDetails | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDetails = async () => {
      if (!id) {
        setError("Invoice ID is required");
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
        setError(null);
        const res = await axiosInstance.get<InvoiceDetailsResponse>(
          `/invoices/${id}/details`
        );
        setInvoiceDetails(res.data.data);
      } catch (err: unknown) {
        if (
          err &&
          typeof err === "object" &&
          "response" in err &&
          err.response &&
          typeof err.response === "object" &&
          "data" in err.response &&
          err.response.data &&
          typeof err.response.data === "object" &&
          "message" in err.response.data
        ) {
          setError(
            (err.response.data as { message?: string }).message ||
              "Failed to load invoice details"
          );
        } else {
          setError("Failed to load invoice details");
        }
      } finally {
        setLoading(false);
      }
    };
    fetchDetails();
  }, [id]);

  const handleBack = () => {
    navigate("/app/admin/booked-ticket-management");
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  const getStatusBadge = (status: string | null) => {
    const variants: Record<string, string> = {
      paid: "bg-green-100 text-green-800 border-green-300 dark:bg-green-900/30 dark:text-green-300 dark:border-green-700",
      pending:
        "bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-700",
      cancelled:
        "bg-red-100 text-red-800 border-red-300 dark:bg-red-900/30 dark:text-red-300 dark:border-red-700",
    };
    const key = status || "pending";
    return (
      <Badge
        className={`${
          variants[key] || "bg-slate-200 text-slate-700"
        } border-2 font-semibold px-4 py-2 text-sm`}
      >
        {key.charAt(0).toUpperCase() + key.slice(1)}
      </Badge>
    );
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const formatTime = (dateTimeString: string) => {
    // dateTimeString: "2025-07-21 20:45:00"
    const d = new Date(dateTimeString.replace(" ", "T"));
    return d.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-8">
        <div className="w-full max-w-none">
          <Button
            variant="ghost"
            onClick={handleBack}
            className="mb-8 text-slate-600 dark:text-slate-400 hover:text-orange-600 hover:bg-orange-50 dark:hover:bg-orange-900/20 transition-all duration-200"
          >
            <FaIcons.FaArrowLeft className="w-4 h-4 mr-2" />
            Back to Bookings
          </Button>
          <div className="flex items-center justify-center py-32">
            <div className="text-center">
              <div className="relative">
                <div className="animate-spin rounded-full h-16 w-16 border-4 border-orange-200 dark:border-orange-800"></div>
                <div className="animate-spin rounded-full h-16 w-16 border-4 border-transparent border-t-orange-500 absolute top-0 left-0"></div>
              </div>
              <p className="mt-6 text-lg text-slate-600 dark:text-slate-400 font-medium">
                Loading invoice details...
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !invoiceDetails) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-8">
        <div className="w-full max-w-none">
          <Button
            variant="ghost"
            onClick={handleBack}
            className="mb-8 text-slate-600 dark:text-slate-400 hover:text-orange-600 hover:bg-orange-50 dark:hover:bg-orange-900/20"
          >
            <FaIcons.FaArrowLeft className="w-4 h-4 mr-2" />
            Back to Bookings
          </Button>
          <div className="flex items-center justify-center py-32">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-red-200 dark:border-red-800 p-12 text-center max-w-md">
              <FaIcons.FaExclamationTriangle className="w-20 h-20 text-red-500 mx-auto mb-6" />
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                Invoice Not Found
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-8">
                {error || "The invoice you're looking for doesn't exist."}
              </p>
              <Button
                onClick={handleBack}
                className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-3"
              >
                Go Back to Bookings
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const { invoice, movie, showtime, seats, food_drinks, genres, summary } =
    invoiceDetails;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-8">
      <div className="w-full max-w-none">
        {/* Header */}
        <div className="mb-8">
          <Button
            variant="ghost"
            onClick={handleBack}
            className="mb-8 text-slate-600 dark:text-slate-400 hover:text-orange-600 hover:bg-orange-50 dark:hover:bg-orange-900/20 transition-all duration-200"
          >
            <FaIcons.FaArrowLeft className="w-4 h-4 mr-2" />
            Back to Bookings
          </Button>
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-orange-200 dark:border-orange-800 p-8">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                  Invoice Details
                </h1>
                <p className="text-gray-600 dark:text-gray-400 text-lg">
                  Customer:{" "}
                  <span className="font-mono font-bold text-orange-600">
                    {invoice.customer_name}
                  </span>
                </p>
                <p className="text-gray-600 dark:text-gray-400 text-lg">
                  Movie:{" "}
                  <span className="font-mono font-bold text-orange-600">
                    {movie.MOVIE_NAME_ENGLISH}
                  </span>
                </p>
              </div>
              {getStatusBadge(invoice.STATUS)}
            </div>
          </div>
        </div>
        {/* Main Content Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
          {/* Movie Information */}
          <div className="xl:col-span-4">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
              <div className="bg-orange-500 p-6">
                <h2 className="text-xl font-bold text-white flex items-center">
                  <FaIcons.FaFilm className="w-6 h-6 mr-3" />
                  Movie Information
                </h2>
              </div>
              <div className="p-6">
                <div className="flex gap-6">
                  <img
                    src={movie.POSTER_URL}
                    alt={movie.MOVIE_NAME_ENGLISH}
                    className="w-24 h-36 object-cover rounded-xl shadow-lg border-2 border-gray-200 dark:border-gray-700"
                  />
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">
                      {movie.MOVIE_NAME_ENGLISH}
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400 mb-4 flex items-center">
                      <FaIcons.FaClock className="w-4 h-4 mr-2 text-orange-500" />
                      {movie.DURATION} minutes
                    </p>
                    {genres && genres.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {genres.map((genre) => (
                          <span
                            key={genre.GENRES_ID}
                            className="px-3 py-1 bg-orange-100 dark:bg-orange-900/30 text-orange-800 dark:text-orange-300 rounded-full text-sm font-medium border border-orange-200 dark:border-orange-700"
                          >
                            {genre.GENRES_NAME}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
          {/* Showtime */}
          <div className="xl:col-span-4">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
              <div className="bg-slate-600 p-6">
                <h2 className="text-xl font-bold text-white flex items-center">
                  <FaIcons.FaClock className="w-6 h-6 mr-3" />
                  Showtime
                </h2>
              </div>
              <div className="p-6 space-y-4">
                <div>
                  <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">
                    Date
                  </p>
                  <p className="text-lg font-bold text-gray-900 dark:text-white">
                    {formatDate(showtime.START_TIME)}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">
                    Time
                  </p>
                  <p className="text-lg font-bold text-gray-900 dark:text-white">
                    {formatTime(showtime.START_TIME)} -{" "}
                    {formatTime(showtime.END_TIME)}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">
                    Cinema Room
                  </p>
                  <p className="text-lg font-bold text-gray-900 dark:text-white">
                    {showtime.ROOM_NAME}
                  </p>
                </div>
              </div>
            </div>
          </div>
          {/* Customer Information */}
          <div className="xl:col-span-4">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
              <div className="bg-slate-700 p-6">
                <h2 className="text-xl font-bold text-white flex items-center">
                  <FaIcons.FaUser className="w-6 h-6 mr-3" />
                  Customer
                </h2>
              </div>
              <div className="p-6 space-y-4">
                <div>
                  <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">
                    Name
                  </p>
                  <p className="text-lg font-bold text-gray-900 dark:text-white">
                    {invoice.customer_name}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">
                    Email
                  </p>
                  <p className="text-gray-700 dark:text-gray-300">
                    {invoice.customer_email}
                  </p>
                </div>
                {invoice.customer_phone && (
                  <div>
                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">
                      Phone
                    </p>
                    <p className="text-gray-700 dark:text-gray-300">
                      {invoice.customer_phone}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
          {/* Seats & Payment */}
          <div className="xl:col-span-12">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
              <div className="bg-orange-600 p-6">
                <h2 className="text-xl font-bold text-white flex items-center">
                  <FaIcons.FaCouch className="w-6 h-6 mr-3" />
                  Seats & Payment
                </h2>
              </div>
              <div className="p-8">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* Seats */}
                  <div>
                    <p className="text-lg font-semibold text-orange-600 dark:text-orange-400 mb-4 flex items-center">
                      <FaIcons.FaMapMarkerAlt className="w-5 h-5 mr-2" />
                      Selected Seats ({seats.length} seat
                      {seats.length > 1 ? "s" : ""})
                    </p>
                    <div className="grid grid-cols-4 gap-3">
                      {seats.map((seat) => (
                        <div
                          key={seat.SEAT_ID}
                          className="bg-orange-100 dark:bg-orange-900/30 text-orange-800 dark:text-orange-300 border-2 border-orange-300 dark:border-orange-700 rounded-xl px-4 py-3 text-center font-bold text-lg"
                        >
                          {seat.SEAT_CODE}
                        </div>
                      ))}
                    </div>
                  </div>
                  {/* Payment */}
                  <div>
                    <p className="text-lg font-semibold text-orange-600 dark:text-orange-400 mb-4 flex items-center">
                      <FaIcons.FaMoneyBillWave className="w-5 h-5 mr-2" />
                      Payment Details
                    </p>
                    <div className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-6 border border-gray-200 dark:border-gray-600">
                      <div className="space-y-3">
                        <div className="flex justify-between text-lg">
                          <span className="text-gray-600 dark:text-gray-400">
                            Subtotal:
                          </span>
                          <span className="font-semibold text-gray-900 dark:text-white">
                            {formatCurrency(summary.subtotal)}
                          </span>
                        </div>
                        <div className="flex justify-between text-lg">
                          <span className="text-gray-600 dark:text-gray-400">
                            Discount:
                          </span>
                          <span className="font-semibold text-gray-900 dark:text-white">
                            {formatCurrency(summary.discount_amount)}
                          </span>
                        </div>
                        <div className="flex justify-between text-lg">
                          <span className="text-gray-600 dark:text-gray-400">
                            Score Used:
                          </span>
                          <span className="font-semibold text-gray-900 dark:text-white">
                            {summary.score_used}
                          </span>
                        </div>
                        <div className="flex justify-between text-lg">
                          <span className="text-gray-600 dark:text-gray-400">
                            Score Earned:
                          </span>
                          <span className="font-semibold text-gray-900 dark:text-white">
                            {summary.score_earned}
                          </span>
                        </div>
                        <hr className="border-gray-300 dark:border-gray-600" />
                        <div className="flex justify-between text-2xl font-bold">
                          <span className="text-gray-900 dark:text-white">
                            Total:
                          </span>
                          <span className="text-orange-600 dark:text-orange-400">
                            {formatCurrency(summary.final_amount)}
                          </span>
                        </div>
                      </div>
                      {invoice.PAYMENT_METHOD && (
                        <div className="mt-6 pt-4 border-t border-gray-300 dark:border-gray-600">
                          <p className="text-sm font-medium text-orange-600 dark:text-orange-400 mb-2 flex items-center">
                            <FaIcons.FaCreditCard className="w-4 h-4 mr-2" />
                            Payment Method
                          </p>
                          <span className="inline-block px-4 py-2 bg-orange-100 dark:bg-orange-900/30 text-orange-800 dark:text-orange-300 rounded-lg font-semibold capitalize border border-orange-300 dark:border-orange-700">
                            {invoice.PAYMENT_METHOD}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        {/* Food & Drink (nếu có) */}
        {food_drinks && food_drinks.length > 0 && (
          <div className="mt-8">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
              <div className="bg-orange-400 p-6">
                <h2 className="text-xl font-bold text-white flex items-center">
                  <FaIcons.FaHamburger className="w-6 h-6 mr-3" />
                  Food & Drinks
                </h2>
              </div>
              <div className="p-8">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {food_drinks.map((item) => (
                    <div
                      key={item.FOOD_DRINK_ID}
                      className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-6 border border-gray-200 dark:border-gray-600"
                    >
                      <p className="text-lg font-bold text-orange-600 dark:text-orange-400 mb-2">
                        {item.NAME}
                      </p>
                      <p className="text-gray-700 dark:text-gray-300">
                        Quantity: {item.QUANTITY}
                      </p>
                      <p className="text-gray-700 dark:text-gray-300">
                        Price: {formatCurrency(item.PRICE)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default BookedTicketDetailsPage;

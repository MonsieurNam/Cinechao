import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { bookingService, type InvoiceDetails } from "@/services/booking";
import React, { useEffect, useState } from "react";
import * as FaIcons from "react-icons/fa";
import { useNavigate, useParams } from "react-router-dom";

// Custom CSS animations for enhanced visual effects
const customStyles = `
  @keyframes float {
    0%, 100% { transform: translateY(0px); }
    50% { transform: translateY(-10px); }
  }
  
  @keyframes glow {
    0%, 100% { box-shadow: 0 0 20px rgba(59, 130, 246, 0.3); }
    50% { box-shadow: 0 0 30px rgba(59, 130, 246, 0.6), 0 0 40px rgba(99, 102, 241, 0.4); }
  }
  
  @keyframes shimmer {
    0% { background-position: -200% 0; }
    100% { background-position: 200% 0; }
  }
  
  @keyframes scaleIn {
    from { transform: scale(0.8); opacity: 0; }
    to { transform: scale(1); opacity: 1; }
  }
  
  @keyframes slideUp {
    from { transform: translateY(30px); opacity: 0; }
    to { transform: translateY(0); opacity: 1; }
  }
  
  @keyframes rotate3d {
    from { transform: rotateY(0deg); }
    to { transform: rotateY(360deg); }
  }
  
  .animate-float {
    animation: float 3s ease-in-out infinite;
  }
  
  .animate-glow {
    animation: glow 2s ease-in-out infinite;
  }
  
  .animate-shimmer {
    background: linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent);
    background-size: 200% 100%;
    animation: shimmer 2s infinite;
  }
  
  .animate-scale-in {
    animation: scaleIn 0.6s ease-out;
  }
  
  .animate-slide-up {
    animation: slideUp 0.8s ease-out;
  }
  
  .animate-rotate-3d {
    animation: rotate3d 8s linear infinite;
  }
  
  .glass-effect {
    backdrop-filter: blur(10px);
    background: rgba(255, 255, 255, 0.1);
    border: 1px solid rgba(255, 255, 255, 0.2);
  }
  
  .glass-effect-dark {
    backdrop-filter: blur(10px);
    background: rgba(0, 0, 0, 0.1);
    border: 1px solid rgba(255, 255, 255, 0.1);
  }
`;

const BookingSuccessPage: React.FC = () => {
  const { invoiceId } = useParams<{ invoiceId: string }>();
  const navigate = useNavigate();
  const [invoiceDetails, setInvoiceDetails] = useState<InvoiceDetails | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchInvoiceDetails = async () => {
      if (!invoiceId) {
        setError("Invalid Invoice ID");
        setLoading(false);
        return;
      }

      try {
        const response = await bookingService.getInvoiceDetails(invoiceId);
        if (response.success) {
          setInvoiceDetails(response.data);
        } else {
          setError("Unable to load invoice information");
        }
      } catch (err) {
        setError("An error occurred while loading information");
        console.error("Error fetching invoice details:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchInvoiceDetails();
  }, [invoiceId]);

  const formatDateTime = (dateTimeString: string) => {
    const date = new Date(dateTimeString);
    return date.toLocaleString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const handleViewBookingHistory = () => {
    navigate("/user-info");
  };

  if (loading) {
    return (
      <>
        <style>{customStyles}</style>
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 flex items-center justify-center relative overflow-hidden">
          {/* Animated background elements */}
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute top-20 left-20 w-32 h-32 bg-blue-400/20 rounded-full animate-float"></div>
            <div
              className="absolute top-40 right-32 w-24 h-24 bg-indigo-400/20 rounded-full animate-float"
              style={{ animationDelay: "1s" }}
            ></div>
            <div
              className="absolute bottom-32 left-32 w-28 h-28 bg-purple-400/20 rounded-full animate-float"
              style={{ animationDelay: "2s" }}
            ></div>
            <div
              className="absolute bottom-20 right-20 w-20 h-20 bg-pink-400/20 rounded-full animate-float"
              style={{ animationDelay: "0.5s" }}
            ></div>
          </div>

          <div className="text-center space-y-8 relative z-10 animate-scale-in">
            <div className="relative">
              <div className="w-24 h-24 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto animate-glow"></div>
              <div
                className="absolute inset-0 w-24 h-24 border-4 border-transparent border-t-orange-500 rounded-full animate-spin mx-auto"
                style={{ animationDelay: "0.5s" }}
              ></div>
              <div
                className="absolute inset-0 w-24 h-24 border-4 border-transparent border-t-green-500 rounded-full animate-spin mx-auto"
                style={{ animationDelay: "1s" }}
              ></div>
              <div className="absolute inset-0 w-24 h-24 bg-gradient-to-r from-blue-500/20 to-indigo-500/20 rounded-full animate-ping"></div>
            </div>
            <div className="space-y-4 animate-slide-up">
              <p className="text-2xl font-semibold text-slate-700 dark:text-slate-300 animate-pulse">
                Loading your booking details...
              </p>
              <p className="text-lg text-slate-500 dark:text-slate-400">
                Please wait while we fetch your information
              </p>
              <div className="flex justify-center space-x-2">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="w-3 h-3 bg-blue-500 rounded-full animate-bounce"
                    style={{ animationDelay: `${i * 0.1}s` }}
                  ></div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }

  if (error || !invoiceDetails) {
    return (
      <>
        <style>{customStyles}</style>
        <div className="min-h-screen bg-gradient-to-br from-red-50 via-pink-50 to-rose-100 dark:from-red-900 dark:via-pink-900 dark:to-rose-900 flex items-center justify-center p-4 relative overflow-hidden">
          {/* Animated background elements */}
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute top-20 left-20 w-32 h-32 bg-red-400/20 rounded-full animate-float"></div>
            <div
              className="absolute top-40 right-32 w-24 h-24 bg-pink-400/20 rounded-full animate-float"
              style={{ animationDelay: "1s" }}
            ></div>
            <div
              className="absolute bottom-32 left-32 w-28 h-28 bg-rose-400/20 rounded-full animate-float"
              style={{ animationDelay: "2s" }}
            ></div>
          </div>

          <Card className="w-full max-w-md animate-scale-in glass-effect shadow-2xl">
            <CardContent className="pt-8 text-center space-y-8">
              <div className="relative">
                <div className="w-24 h-24 bg-gradient-to-r from-red-500 to-pink-500 rounded-full flex items-center justify-center mx-auto animate-bounce animate-glow">
                  <FaIcons.FaExclamationTriangle className="text-4xl text-white" />
                </div>
                <div className="absolute inset-0 w-24 h-24 bg-red-500/30 rounded-full animate-ping"></div>
              </div>
              <div className="space-y-4 animate-slide-up">
                <h2 className="text-3xl font-bold text-slate-900 dark:text-white">
                  Something went wrong
                </h2>
                <p className="text-lg text-slate-600 dark:text-slate-400">
                  {error}
                </p>
              </div>
              <Button
                onClick={() => navigate("/")}
                className="w-full h-14 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-lg font-semibold shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
              >
                <FaIcons.FaHome className="mr-3 text-xl" />
                Back to Home
              </Button>
            </CardContent>
          </Card>
        </div>
      </>
    );
  }

  const {
    invoice,
    movie,
    showtime,
    seats,
    food_drinks,
    promotion,
    genres,
    summary,
  } = invoiceDetails;

  return (
    <>
      <style>{customStyles}</style>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 py-8 relative overflow-hidden">
        {/* Animated background elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-20 left-20 w-40 h-40 bg-blue-400/10 rounded-full animate-float"></div>
          <div
            className="absolute top-40 right-32 w-32 h-32 bg-indigo-400/10 rounded-full animate-float"
            style={{ animationDelay: "1s" }}
          ></div>
          <div
            className="absolute bottom-32 left-32 w-36 h-36 bg-purple-400/10 rounded-full animate-float"
            style={{ animationDelay: "2s" }}
          ></div>
          <div
            className="absolute bottom-20 right-20 w-28 h-28 bg-pink-400/10 rounded-full animate-float"
            style={{ animationDelay: "0.5s" }}
          ></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-gradient-to-r from-blue-500/5 to-indigo-500/5 rounded-full animate-pulse"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 space-y-8 relative z-10">
          {/* Success Header */}
          <div className="text-center space-y-8 animate-scale-in">
            <div className="relative mb-8">
              <div className="w-28 h-28 bg-gradient-to-r from-green-400 via-emerald-500 to-teal-600 rounded-full flex items-center justify-center mx-auto shadow-2xl animate-pulse animate-glow">
                <FaIcons.FaCheck className="text-5xl text-white" />
              </div>
              <div className="absolute -top-3 -right-3 w-10 h-10 bg-gradient-to-r from-orange-500 to-red-500 rounded-full flex items-center justify-center animate-bounce animate-glow">
                <FaIcons.FaStar className="text-sm text-white" />
              </div>
              <div className="absolute -bottom-2 -left-2 w-8 h-8 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full flex items-center justify-center animate-ping">
                <FaIcons.FaHeart className="text-xs text-white" />
              </div>
              <div
                className="absolute -top-1 -left-1 w-6 h-6 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center animate-bounce"
                style={{ animationDelay: "0.5s" }}
              >
                <FaIcons.FaGift className="text-xs text-white" />
              </div>
              <div className="absolute inset-0 w-28 h-28 bg-gradient-to-r from-green-500/30 to-emerald-500/30 rounded-full animate-ping"></div>
            </div>
            <div className="space-y-4 animate-slide-up">
              <h1 className="text-4xl md:text-5xl font-bold text-slate-900 dark:text-white leading-tight">
                Booking Successful!
              </h1>
              <p className="text-lg md:text-xl text-slate-600 dark:text-slate-400 max-w-3xl mx-auto leading-relaxed">
                Thank you for your booking. Here are the complete details of
                your order.
              </p>
              <div className="flex justify-center space-x-2">
                {[0, 1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="w-2 h-2 bg-green-500 rounded-full animate-bounce"
                    style={{ animationDelay: `${i * 0.1}s` }}
                  ></div>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-8">
              {/* Invoice Information */}
              <Card className="animate-in slide-in-from-left-4 duration-1000 delay-200 hover:shadow-2xl transition-all group bg-white/95 backdrop-blur-sm border-2 border-blue-100 dark:bg-slate-900/95 dark:border-blue-800">
                <CardHeader className="pb-6 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/30 dark:to-indigo-900/30 border-b border-blue-200 dark:border-blue-700">
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-4 text-xl md:text-2xl transition-transform duration-300 text-blue-900 dark:text-blue-100">
                      <div className="w-14 h-14 bg-gradient-to-r from-blue-500 via-indigo-600 to-purple-600 rounded-2xl flex items-center justify-center shadow-xl transition-all duration-300">
                        <FaIcons.FaReceipt className="text-white text-xl" />
                      </div>
                      Invoice Details
                    </CardTitle>
                    <Badge
                      variant={
                        invoice.STATUS === "paid" ? "default" : "secondary"
                      }
                      className="text-sm font-semibold px-4 py-2 bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300 border-2 border-green-200 dark:border-green-600 animate-pulse"
                    >
                      {invoice.STATUS === "paid" ? "✅ Paid" : invoice.STATUS}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-5">
                      <div className="p-5 bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-slate-800 dark:via-blue-900/20 dark:to-indigo-900/20 rounded-2xl border-2 border-slate-200 dark:border-slate-600 hover:scale-105 hover:shadow-xl transition-all duration-300 group">
                        <div className="flex items-center gap-3 mb-3">
                          <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
                            <FaIcons.FaIdCard className="text-white text-sm" />
                          </div>
                          <p className="text-sm font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wide">
                            Invoice ID
                          </p>
                        </div>
                        <p className="font-mono font-bold text-slate-900 dark:text-white text-xl group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors duration-300">
                          {invoice.INVOICE_ID}
                        </p>
                      </div>
                      <div className="p-5 bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-slate-800 dark:via-blue-900/20 dark:to-indigo-900/20 rounded-2xl border-2 border-slate-200 dark:border-slate-600 hover:scale-105 hover:shadow-xl transition-all duration-300 group">
                        <div className="flex items-center gap-3 mb-3">
                          <div className="w-8 h-8 bg-green-500 rounded-lg flex items-center justify-center">
                            <FaIcons.FaCalendar className="text-white text-sm" />
                          </div>
                          <p className="text-sm font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wide">
                            Booking Date
                          </p>
                        </div>
                        <p className="font-semibold text-slate-900 dark:text-white text-lg group-hover:text-green-600 dark:group-hover:text-green-400 transition-colors duration-300">
                          {formatDateTime(invoice.BOOKING_DATE)}
                        </p>
                      </div>
                    </div>
                    <div className="space-y-5">
                      <div className="p-5 bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-slate-800 dark:via-blue-900/20 dark:to-indigo-900/20 rounded-2xl border-2 border-slate-200 dark:border-slate-600 hover:scale-105 hover:shadow-xl transition-all duration-300 group">
                        <div className="flex items-center gap-3 mb-3">
                          <div className="w-8 h-8 bg-purple-500 rounded-lg flex items-center justify-center">
                            <FaIcons.FaCreditCard className="text-white text-sm" />
                          </div>
                          <p className="text-sm font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wide">
                            Payment Method
                          </p>
                        </div>
                        <p className="font-semibold text-slate-900 dark:text-white text-lg group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors duration-300">
                          {invoice.PAYMENT_METHOD}
                        </p>
                      </div>
                      <div className="p-6 bg-gradient-to-br from-orange-50 via-red-50 to-pink-50 dark:from-orange-900/20 dark:via-red-900/20 dark:to-pink-900/20 rounded-2xl border-2 border-orange-200 dark:border-orange-600 hover:scale-105 hover:shadow-xl transition-all duration-300 group">
                        <div className="flex items-center gap-3 mb-3">
                          <div className="w-8 h-8 bg-gradient-to-r from-orange-500 to-red-500 rounded-lg flex items-center justify-center">
                            <FaIcons.FaDollarSign className="text-white text-sm" />
                          </div>
                          <p className="text-sm font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wide">
                            Total Amount
                          </p>
                        </div>
                        <p className="text-4xl font-bold text-orange-600 dark:text-orange-400 group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors duration-300">
                          ${invoice.TOTAL_AMOUNT.toFixed(2)}
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Movie Information */}
              <Card className="animate-in slide-in-from-left-4 duration-1000 delay-300 hover:shadow-2xl transition-all group bg-white/95 backdrop-blur-sm border-2 border-purple-100 dark:bg-slate-900/95 dark:border-purple-800">
                <CardHeader className="pb-6 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/30 dark:to-pink-900/30 border-b border-purple-200 dark:border-purple-700">
                  <CardTitle className="flex items-center gap-4 text-xl md:text-2xl transition-transform duration-300 text-purple-900 dark:text-purple-100">
                    <div className="w-14 h-14 bg-gradient-to-r from-purple-500 via-pink-600 to-rose-600 rounded-2xl flex items-center justify-center shadow-xl transition-all duration-300">
                      <FaIcons.FaFilm className="text-white text-xl" />
                    </div>
                    Movie Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="flex flex-col md:flex-row gap-8">
                    <div className="relative group">
                      <div className="relative overflow-hidden rounded-3xl shadow-2xl">
                        <img
                          src={movie.POSTER_URL}
                          alt={movie.MOVIE_NAME_ENGLISH}
                          className="w-56 h-96 object-cover"
                        />
                      </div>
                    </div>

                    <div className="flex-1 space-y-8">
                      <div>
                        <h3 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white mb-6 hover:text-purple-600 dark:hover:text-purple-400 transition-colors duration-300 leading-tight">
                          {movie.MOVIE_NAME_ENGLISH}
                        </h3>

                        <div className="flex flex-wrap gap-4 mb-8">
                          <Badge
                            variant="outline"
                            className="bg-blue-50 dark:bg-blue-900/20 hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-all duration-300 hover:scale-110 border-2 border-blue-200 dark:border-blue-600 px-4 py-2 text-sm font-semibold"
                          >
                            <FaIcons.FaClock className="mr-2 text-blue-500" />
                            {movie.DURATION} min
                          </Badge>
                          {movie.RATING > 0 && (
                            <Badge
                              variant="outline"
                              className="bg-yellow-50 dark:bg-yellow-900/20 hover:bg-yellow-100 dark:hover:bg-yellow-900/40 transition-all duration-300 hover:scale-110 border-2 border-yellow-200 dark:border-yellow-600 px-4 py-2 text-sm font-semibold"
                            >
                              ⭐ {movie.RATING}/5
                            </Badge>
                          )}
                          <Badge
                            variant="outline"
                            className="bg-green-50 dark:bg-green-900/20 hover:bg-green-100 dark:hover:bg-green-900/40 transition-all duration-300 hover:scale-110 border-2 border-green-200 dark:border-green-600 px-4 py-2 text-sm font-semibold"
                          >
                            {movie.AGE_RATING}
                          </Badge>
                          <Badge
                            variant="outline"
                            className="bg-purple-50 dark:bg-purple-900/20 hover:bg-purple-100 dark:hover:bg-purple-900/40 transition-all duration-300 hover:scale-110 border-2 border-purple-200 dark:border-purple-600 px-4 py-2 text-sm font-semibold"
                          >
                            {movie.VERSION_NAME}
                          </Badge>
                        </div>

                        <div className="flex flex-wrap gap-3 mb-8">
                          {genres.map((genre, index) => (
                            <Badge
                              key={genre.GENRES_ID}
                              variant="secondary"
                              className="bg-gradient-to-r from-orange-100 to-red-100 dark:from-orange-900/30 dark:to-red-900/30 text-orange-800 dark:text-orange-200 hover:from-orange-200 hover:to-red-200 dark:hover:from-orange-900/50 dark:hover:to-red-900/50 transition-all duration-300 hover:scale-105 border border-orange-200 dark:border-orange-600 px-4 py-2 font-semibold"
                              style={{ animationDelay: `${index * 100}ms` }}
                            >
                              {genre.GENRES_NAME}
                            </Badge>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-4">
                        <div className="p-5 bg-gradient-to-br from-slate-50 via-purple-50 to-pink-50 dark:from-slate-800 dark:via-purple-900/20 dark:to-pink-900/20 rounded-2xl border-2 border-slate-200 dark:border-slate-600 hover:scale-105 hover:shadow-xl transition-all duration-300 group">
                          <div className="flex items-center gap-3 mb-3">
                            <div className="w-8 h-8 bg-purple-500 rounded-lg flex items-center justify-center">
                              <FaIcons.FaVideo className="text-white text-sm" />
                            </div>
                            <span className="font-bold text-slate-700 dark:text-slate-300 text-lg">
                              Director
                            </span>
                          </div>
                          <span className="text-slate-600 dark:text-slate-400 text-lg group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors duration-300">
                            {movie.DIRECTOR}
                          </span>
                        </div>
                        <div className="p-5 bg-gradient-to-br from-slate-50 via-purple-50 to-pink-50 dark:from-slate-800 dark:via-purple-900/20 dark:to-pink-900/20 rounded-2xl border-2 border-slate-200 dark:border-slate-600 hover:scale-105 hover:shadow-xl transition-all duration-300 group">
                          <div className="flex items-center gap-3 mb-3">
                            <div className="w-8 h-8 bg-pink-500 rounded-lg flex items-center justify-center">
                              <FaIcons.FaUsers className="text-white text-sm" />
                            </div>
                            <span className="font-bold text-slate-700 dark:text-slate-300 text-lg">
                              Cast
                            </span>
                          </div>
                          <span className="text-slate-600 dark:text-slate-400 text-lg group-hover:text-pink-600 dark:group-hover:text-pink-400 transition-colors duration-300">
                            {movie.ACTOR}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Showtime Information */}
              <Card className="animate-in slide-in-from-left-4 delay-400 hover:shadow-2xl transition-all duration-500 group bg-white/95 backdrop-blur-sm border-2 border-green-100 dark:bg-slate-900/95 dark:border-green-800">
                <CardHeader className="pb-6 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/30 dark:to-emerald-900/30 border-b border-green-200 dark:border-green-700">
                  <CardTitle className="flex items-center gap-4 text-xl md:text-2xl transition-transform duration-300 text-green-900 dark:text-green-100">
                    <div className="w-14 h-14 bg-gradient-to-r from-green-500 via-emerald-600 to-teal-600 rounded-2xl flex items-center justify-center shadow-xl transition-all duration-300">
                      <FaIcons.FaCalendarAlt className="text-white text-xl" />
                    </div>
                    Showtime Details
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="text-center p-8 bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-blue-900/20 dark:via-indigo-900/20 dark:to-purple-900/20 rounded-3xl border-2 border-blue-200 dark:border-blue-600 hover:shadow-2xl transition-all duration-500 group hover:scale-105 relative overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 to-indigo-500/5 rounded-3xl"></div>
                      <div className="relative z-10">
                        <div className="w-20 h-20 bg-gradient-to-r from-blue-500 via-indigo-600 to-purple-600 rounded-3xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-500 shadow-xl">
                          <FaIcons.FaClock className="text-white text-3xl" />
                        </div>
                        <p className="text-sm font-semibold text-slate-600 dark:text-slate-400 mb-3 uppercase tracking-wide">
                          Start Time
                        </p>
                        <p className="font-bold text-slate-900 dark:text-white text-xl group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors duration-300">
                          {formatDateTime(showtime.START_TIME)}
                        </p>
                      </div>
                    </div>

                    <div className="text-center p-8 bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 dark:from-green-900/20 dark:via-emerald-900/20 dark:to-teal-900/20 rounded-3xl border-2 border-green-200 dark:border-green-600 hover:shadow-2xl transition-all duration-500 group hover:scale-105 relative overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-r from-green-500/5 to-emerald-500/5 rounded-3xl"></div>
                      <div className="relative z-10">
                        <div className="w-20 h-20 bg-gradient-to-r from-green-500 via-emerald-600 to-teal-600 rounded-3xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-500 shadow-xl">
                          <FaIcons.FaBuilding className="text-white text-3xl" />
                        </div>
                        <p className="text-sm font-semibold text-slate-600 dark:text-slate-400 mb-3 uppercase tracking-wide">
                          Theater Room
                        </p>
                        <p className="font-bold text-slate-900 dark:text-white text-xl group-hover:text-green-600 dark:group-hover:text-green-400 transition-colors duration-300">
                          {showtime.ROOM_NAME}
                        </p>
                      </div>
                    </div>

                    <div className="text-center p-8 bg-gradient-to-br from-purple-50 via-pink-50 to-rose-50 dark:from-purple-900/20 dark:via-pink-900/20 dark:to-rose-900/20 rounded-3xl border-2 border-purple-200 dark:border-purple-600 hover:shadow-2xl transition-all duration-500 group hover:scale-105 relative overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-r from-purple-500/5 to-pink-500/5 rounded-3xl"></div>
                      <div className="relative z-10">
                        <div className="w-20 h-20 bg-gradient-to-r from-purple-500 via-pink-600 to-rose-600 rounded-3xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-500 shadow-xl">
                          <FaIcons.FaCouch className="text-white text-3xl" />
                        </div>
                        <p className="text-sm font-semibold text-slate-600 dark:text-slate-400 mb-3 uppercase tracking-wide">
                          Room Type
                        </p>
                        <p className="font-bold text-slate-900 dark:text-white text-xl group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors duration-300">
                          {showtime.ROOM_TYPE}
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Seats Information */}
              <Card className="animate-in slide-in-from-left-4 delay-500 hover:shadow-2xl transition-all duration-500 group bg-white/95 backdrop-blur-sm border-2 border-orange-100 dark:bg-slate-900/95 dark:border-orange-800">
                <CardHeader className="pb-6 bg-gradient-to-r from-orange-50 to-red-50 dark:from-orange-900/30 dark:to-red-900/30 border-b border-orange-200 dark:border-orange-700">
                  <CardTitle className="flex items-center gap-4 text-xl md:text-2xl transition-transform duration-300 text-orange-900 dark:text-orange-100">
                    <div className="w-14 h-14 bg-gradient-to-r from-orange-500 via-red-600 to-pink-600 rounded-2xl flex items-center justify-center shadow-xl transition-all duration-300">
                      <FaIcons.FaChair className="text-white text-xl" />
                    </div>
                    Selected Seats ({seats.length} seats)
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                    {seats.map((seat, index) => (
                      <div
                        key={seat.SEAT_ID}
                        className={cn(
                          "p-6 rounded-3xl border-2 text-center transition-all duration-500 hover:scale-110 hover:shadow-2xl cursor-pointer relative overflow-hidden group",
                          seat.SEAT_TYPE_NAME === "VIP" &&
                            "bg-gradient-to-br from-yellow-50 via-amber-50 to-orange-50 dark:from-yellow-900/20 dark:via-amber-900/20 dark:to-orange-900/20 border-yellow-300 dark:border-yellow-600 hover:from-yellow-100 hover:via-amber-100 hover:to-orange-100 dark:hover:from-yellow-900/40 dark:hover:via-amber-900/40 dark:hover:to-orange-900/40",
                          seat.SEAT_TYPE_NAME === "couple" &&
                            "bg-gradient-to-br from-pink-50 via-rose-50 to-red-50 dark:from-pink-900/20 dark:via-rose-900/20 dark:to-red-900/20 border-pink-300 dark:border-pink-600 hover:from-pink-100 hover:via-rose-100 hover:to-red-100 dark:hover:from-pink-900/40 dark:hover:via-rose-900/40 dark:hover:to-red-900/40",
                          seat.SEAT_TYPE_NAME === "normal" &&
                            "bg-gradient-to-br from-slate-50 via-gray-50 to-blue-50 dark:from-slate-800 dark:via-gray-800 dark:to-blue-900/20 border-slate-300 dark:border-slate-600 hover:from-slate-100 hover:via-gray-100 hover:to-blue-100 dark:hover:from-slate-700 dark:hover:via-gray-700 dark:hover:to-blue-900/40"
                        )}
                        style={{ animationDelay: `${index * 150}ms` }}
                      >
                        <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-3xl"></div>
                        <div className="relative z-10">
                          <div className="font-bold text-3xl text-slate-900 dark:text-white mb-3 group-hover:scale-110 transition-transform duration-300">
                            {seat.SEAT_CODE}
                          </div>
                          <div className="text-sm font-semibold text-slate-600 dark:text-slate-400 mb-4 uppercase tracking-wide">
                            {seat.SEAT_TYPE_NAME}
                          </div>
                          <div className="text-xl font-bold text-orange-600 dark:text-orange-400 group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors duration-300">
                            ${seat.PRICE.toFixed(2)}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Food & Drinks */}
              {food_drinks.length > 0 && (
                <Card className="animate-in slide-in-from-left-4 delay-600 hover:shadow-2xl transition-all duration-500 group bg-white/95 backdrop-blur-sm border-2 border-emerald-100 dark:bg-slate-900/95 dark:border-emerald-800">
                  <CardHeader className="pb-6 bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-900/30 dark:to-teal-900/30 border-b border-emerald-200 dark:border-emerald-700">
                    <CardTitle className="flex items-center gap-4 text-xl md:text-2xl transition-transform duration-300 text-emerald-900 dark:text-emerald-100">
                      <div className="w-14 h-14 bg-gradient-to-r from-emerald-500 via-teal-600 to-cyan-600 rounded-2xl flex items-center justify-center shadow-xl transition-all duration-300">
                        <FaIcons.FaUtensils className="text-white text-xl" />
                      </div>
                      Food & Beverages ({food_drinks.length} items)
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-6">
                    <div className="space-y-6">
                      {food_drinks.map((item, index) => (
                        <div
                          key={item.FOOD_DRINK_ID}
                          className="flex items-center justify-between p-6 bg-gradient-to-br from-slate-50 via-emerald-50 to-teal-50 dark:from-slate-800 dark:via-emerald-900/20 dark:to-teal-900/20 rounded-3xl border-2 border-slate-200 dark:border-slate-600 hover:shadow-2xl transition-all duration-500 hover:scale-105 group"
                          style={{ animationDelay: `${index * 200}ms` }}
                        >
                          <div className="flex items-center gap-6">
                            <div className="relative overflow-hidden rounded-2xl shadow-xl">
                              <img
                                src={item.IMAGE_URL}
                                alt={item.FOOD_DRINK_NAME}
                                className="w-24 h-24 object-cover group-hover:scale-110 transition-transform duration-500"
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                            </div>
                            <div>
                              <p className="font-bold text-slate-900 dark:text-white text-xl group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors duration-300">
                                {item.FOOD_DRINK_NAME}
                              </p>
                              <p className="text-sm font-semibold text-slate-600 dark:text-slate-400 mt-1">
                                Quantity: {item.QUANTITY}
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-slate-900 dark:text-white text-xl">
                              ${item.PRICE.toFixed(2)}
                            </p>
                            <p className="text-lg font-semibold text-emerald-600 dark:text-emerald-400">
                              Total: ${item.TOTAL_PRICE.toFixed(2)}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Promotion Information */}
              {promotion && (
                <Card className="animate-in slide-in-from-left-4 delay-700 hover:shadow-2xl transition-all duration-500 group bg-white/95 backdrop-blur-sm border-2 border-pink-100 dark:bg-slate-900/95 dark:border-pink-800">
                  <CardHeader className="pb-6 bg-gradient-to-r from-pink-50 to-rose-50 dark:from-pink-900/30 dark:to-rose-900/30 border-b border-pink-200 dark:border-pink-700">
                    <CardTitle className="flex items-center gap-4 text-xl md:text-2xl transition-transform duration-300 text-pink-900 dark:text-pink-100">
                      <div className="w-14 h-14 bg-gradient-to-r from-pink-500 via-rose-600 to-red-600 rounded-2xl flex items-center justify-center shadow-xl transition-all duration-300">
                        <FaIcons.FaGift className="text-white text-xl" />
                      </div>
                      Applied Promotion
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-6">
                    <div className="bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 dark:from-green-900/20 dark:via-emerald-900/20 dark:to-teal-900/20 border-2 border-green-200 dark:border-green-600 rounded-3xl p-8 hover:shadow-2xl transition-all duration-500 group">
                      <div className="flex items-center gap-4 mb-6">
                        <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl flex items-center justify-center shadow-lg">
                          <FaIcons.FaPercent className="text-white text-lg" />
                        </div>
                        <h3 className="font-bold text-green-800 dark:text-green-200 text-2xl group-hover:text-emerald-700 dark:group-hover:text-emerald-300 transition-colors duration-300">
                          {promotion.PROMOTION_NAME}
                        </h3>
                      </div>
                      <p className="text-green-700 dark:text-green-300 text-lg mb-6 leading-relaxed">
                        {promotion.DESCRIPTION}
                      </p>
                      <Badge
                        variant="outline"
                        className="bg-gradient-to-r from-green-100 to-emerald-100 dark:from-green-900/40 dark:to-emerald-900/40 text-green-800 dark:text-green-200 border-2 border-green-300 dark:border-green-500 text-xl px-6 py-3 font-bold"
                      >
                        🎉 {promotion.DISCOUNT_PERCENT}% Discount Applied
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Sidebar */}
            <div className="space-y-8">
              {/* Payment Summary */}
              <Card className="animate-in slide-in-from-right-4 delay-300 hover:shadow-xl transition-all duration-500 group bg-white/90 backdrop-blur-sm border-2 border-indigo-100 dark:bg-slate-900/90 dark:border-indigo-800">
                <CardHeader className="bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-900/30 dark:to-purple-900/30 border-b border-indigo-200 dark:border-indigo-700">
                  <CardTitle className="flex items-center gap-3 text-lg md:text-xl transition-transform duration-300 text-indigo-900 dark:text-indigo-100">
                    <div className="w-12 h-12 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-xl flex items-center justify-center shadow-lg">
                      <FaIcons.FaCalculator className="text-white text-lg" />
                    </div>
                    Payment Summary
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6 p-6">
                  <div className="space-y-4">
                    <div className="flex justify-between items-center p-4 bg-gradient-to-r from-slate-50 to-blue-50 dark:from-slate-800 dark:to-blue-900/20 rounded-xl border border-slate-200 dark:border-slate-600 hover:scale-105 transition-transform duration-300 shadow-sm">
                      <span className="text-slate-700 dark:text-slate-300 font-medium">
                        Seat Total:
                      </span>
                      <span className="font-bold text-slate-900 dark:text-white text-lg">
                        ${summary.total_seat_price.toFixed(2)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center p-4 bg-gradient-to-r from-slate-50 to-blue-50 dark:from-slate-800 dark:to-blue-900/20 rounded-xl border border-slate-200 dark:border-slate-600 hover:scale-105 transition-transform duration-300 shadow-sm">
                      <span className="text-slate-700 dark:text-slate-300 font-medium">
                        Food & Beverages:
                      </span>
                      <span className="font-bold text-slate-900 dark:text-white text-lg">
                        ${summary.total_food_drink_price.toFixed(2)}
                      </span>
                    </div>
                    <Separator className="my-4 bg-slate-300 dark:bg-slate-600" />
                    <div className="flex justify-between items-center p-4 bg-gradient-to-r from-slate-50 to-indigo-50 dark:from-slate-800 dark:to-indigo-900/20 rounded-xl border border-slate-200 dark:border-slate-600 hover:scale-105 transition-transform duration-300 shadow-sm">
                      <span className="text-slate-700 dark:text-slate-300 font-medium">
                        Subtotal:
                      </span>
                      <span className="font-bold text-slate-900 dark:text-white text-lg">
                        ${summary.subtotal.toFixed(2)}
                      </span>
                    </div>
                    {promotion && (
                      <div className="flex justify-between items-center p-4 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-xl border border-green-200 dark:border-green-600 hover:scale-105 transition-transform duration-300 shadow-sm">
                        <span className="text-green-700 dark:text-green-300 font-medium">
                          Discount ({promotion.DISCOUNT_PERCENT}%):
                        </span>
                        <span className="font-bold text-green-700 dark:text-green-300 text-lg">
                          -$
                          {(
                            (summary.subtotal * promotion.DISCOUNT_PERCENT) /
                            100
                          ).toFixed(2)}
                        </span>
                      </div>
                    )}
                    <Separator className="my-4 bg-slate-300 dark:bg-slate-600" />
                    <div className="flex justify-between items-center p-6 bg-gradient-to-r from-orange-50 to-red-50 dark:from-orange-900/20 dark:to-red-900/20 rounded-2xl border-2 border-orange-200 dark:border-orange-600 hover:scale-105 transition-transform duration-300 shadow-lg">
                      <span className="text-2xl font-bold text-slate-900 dark:text-white">
                        Total:
                      </span>
                      <span className="text-3xl font-bold text-orange-600 dark:text-orange-400">
                        ${summary.final_amount.toFixed(2)}
                      </span>
                    </div>
                  </div>

                  {/* Loyalty Points */}
                  <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border-2 border-blue-200 dark:border-blue-600 rounded-2xl p-6 hover:shadow-lg transition-all duration-300">
                    <h3 className="font-bold text-blue-800 dark:text-blue-200 mb-4 flex items-center gap-2 text-lg">
                      <FaIcons.FaStar className="text-blue-500" />
                      Loyalty Points
                    </h3>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center p-3 bg-white/70 dark:bg-slate-800/70 rounded-xl border border-blue-200 dark:border-blue-600 hover:scale-105 transition-transform duration-300">
                        <span className="text-blue-700 dark:text-blue-300 font-medium">
                          Points Used:
                        </span>
                        <span className="font-bold text-blue-800 dark:text-blue-200">
                          {summary.score_used}
                        </span>
                      </div>
                      <div className="flex justify-between items-center p-3 bg-white/70 dark:bg-slate-800/70 rounded-xl border border-blue-200 dark:border-blue-600 hover:scale-105 transition-transform duration-300">
                        <span className="text-blue-700 dark:text-blue-300 font-medium">
                          Points Earned:
                        </span>
                        <span className="font-bold text-blue-800 dark:text-blue-200">
                          +{summary.score_earned}
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Customer Information */}
              <Card className="animate-in slide-in-from-right-4 delay-400 hover:shadow-xl transition-all duration-500 group">
                <CardHeader>
                  <CardTitle className="flex items-center gap-3 text-lg md:text-xl transition-transform duration-300">
                    <div className="w-12 h-12 bg-gradient-to-r from-slate-500 to-gray-500 rounded-xl flex items-center justify-center shadow-lg">
                      <FaIcons.FaUser className="text-white text-lg" />
                    </div>
                    Customer Details
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="p-3 bg-gradient-to-r from-slate-50 to-gray-50 dark:from-slate-800 dark:to-gray-800 rounded-lg border border-slate-200 dark:border-slate-700 hover:scale-105 transition-transform duration-300">
                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">
                      Full Name
                    </p>
                    <p className="font-semibold text-slate-900 dark:text-white">
                      {invoice.customer_name}
                    </p>
                  </div>
                  <div className="p-3 bg-gradient-to-r from-slate-50 to-gray-50 dark:from-slate-800 dark:to-gray-800 rounded-lg border border-slate-200 dark:border-slate-700 hover:scale-105 transition-transform duration-300">
                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">
                      Email
                    </p>
                    <p className="font-semibold text-slate-900 dark:text-white">
                      {invoice.customer_email}
                    </p>
                  </div>
                  <div className="p-3 bg-gradient-to-r from-slate-50 to-gray-50 dark:from-slate-800 dark:to-gray-800 rounded-lg border border-slate-200 dark:border-slate-700 hover:scale-105 transition-transform duration-300">
                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">
                      Phone Number
                    </p>
                    <p className="font-semibold text-slate-900 dark:text-white">
                      {invoice.customer_phone}
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Action Buttons */}
              <div className="space-y-4 animate-in slide-in-from-right-4 duration-1000 delay-500">
                <Button
                  onClick={() => navigate("/")}
                  className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 h-14 text-lg font-semibold shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
                >
                  <FaIcons.FaHome className="mr-3 text-xl" />
                  Back to Home
                </Button>
                <Button
                  onClick={handleViewBookingHistory}
                  variant="outline"
                  className="w-full h-14 text-lg font-semibold border-2 hover:bg-slate-50 dark:hover:bg-slate-800 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
                >
                  <FaIcons.FaHistory className="mr-3 text-xl" />
                  View Booking History
                </Button>
              </div>
            </div>
          </div>

          {/* Important Notes */}
          <Card>
            <CardContent className="pt-6">
              <div className="bg-gradient-to-r from-yellow-50 to-amber-50 dark:from-yellow-900/20 dark:to-amber-900/20 border border-yellow-200 dark:border-yellow-700 rounded-lg p-6">
                <h3 className="font-semibold text-yellow-800 dark:text-yellow-200 mb-4 flex items-center gap-3 text-lg">
                  <FaIcons.FaExclamationTriangle className="text-yellow-500" />
                  Important Information
                </h3>
                <ul className="text-sm text-yellow-700 dark:text-yellow-300 space-y-3">
                  <li className="flex items-start gap-3">
                    <span className="text-yellow-500 mt-0.5">📅</span>
                    <span>
                      Please arrive at least 15 minutes before the showtime
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="text-yellow-500 mt-0.5">🆔</span>
                    <span>Bring valid ID for ticket verification</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="text-yellow-500 mt-0.5">⚠️</span>
                    <span>Tickets are non-refundable and non-exchangeable</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="text-yellow-500 mt-0.5">🔇</span>
                    <span>
                      Please silence your phone and maintain quiet during the
                      show
                    </span>
                  </li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
};

export default BookingSuccessPage;

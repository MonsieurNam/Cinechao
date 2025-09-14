import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getBookingData } from "@/utils/bookingUtils";
import {
  getCinemaHall,
  getMovieById,
  getMovieDuration,
  getShowTime,
} from "@/utils/movieUtils";
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

const TicketDetailsPage: React.FC = () => {
  const navigate = useNavigate();
  const { id: movieId, ticketId } = useParams<{
    id: string;
    ticketId: string;
  }>();
  const [bookingData, setBookingData] = useState(getBookingData());

  useEffect(() => {
    const currentBookingData = getBookingData();
    setBookingData(currentBookingData);
  }, []);

  const movie = movieId ? getMovieById(parseInt(movieId)) : null;
  const movieDuration = movieId
    ? getMovieDuration(parseInt(movieId))
    : "2h 00m";
  const showTime = getShowTime();
  const cinemaHall = getCinemaHall();

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
    }).format(amount / 1000);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("vi-VN", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const totalAmount = bookingData.totalSeatPrice + bookingData.totalComboPrice;

  const handleGoHome = () => {
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 pt-16 sm:pt-20 md:pt-24 lg:pt-32 p-3 sm:p-4 md:p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-6 sm:mb-8 mt-4 sm:mt-8 md:mt-12 lg:mt-20">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-800 mb-3 sm:mb-4">
            🎫 Ticket Details
          </h1>
          <div className="bg-[#FF8900] text-white rounded-lg p-3 sm:p-4 inline-block">
            <span className="text-xs sm:text-sm">Ticket Code: </span>
            <span className="font-mono font-bold text-lg sm:text-xl">{ticketId}</span>
          </div>
        </div>

        {/* Main Ticket Card */}
        <Card className="p-4 sm:p-6 md:p-8 shadow-2xl border-0 bg-white/90 backdrop-blur-sm mb-6 sm:mb-8 print:shadow-none">
          {/* Movie Poster and Info Section */}
          <div className="flex flex-col lg:flex-row gap-4 sm:gap-6 md:gap-8 mb-6 sm:mb-8">
            {/* Movie Poster */}
            <div className="w-full sm:w-1/2 lg:w-1/3 mx-auto lg:mx-0">
              <div className="bg-gradient-to-br from-gray-200 to-gray-300 rounded-lg aspect-[2/3] flex items-center justify-center max-w-xs mx-auto lg:max-w-full">
                <div className="text-center">
                  <div className="text-4xl sm:text-5xl md:text-6xl mb-2">🎬</div>
                  <p className="text-gray-600 font-medium text-sm sm:text-base">{movie?.title}</p>
                </div>
              </div>
            </div>

            {/* Movie Details */}
            <div className="lg:w-2/3">
              <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-800 mb-4 sm:mb-6 text-center lg:text-left">
                {movie?.title || "Movie Not Found"}
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                <div>
                  <h3 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4 text-[#FF8900] border-b border-[#FF8900] pb-2">
                    📽️ Movie Information
                  </h3>
                  <div className="space-y-2 sm:space-y-3">
                    <div className="flex justify-between text-sm sm:text-base">
                      <span className="text-gray-600">Genre:</span>
                      <span className="font-semibold">
                        {movie?.genre || "Unknown"}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm sm:text-base">
                      <span className="text-gray-600">Duration:</span>
                      <span className="font-semibold">{movieDuration}</span>
                    </div>
                    <div className="flex justify-between text-sm sm:text-base">
                      <span className="text-gray-600">Age Rating:</span>
                      <span className="font-semibold">13+</span>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4 text-[#FF8900] border-b border-[#FF8900] pb-2">
                    🏢 Cinema Information
                  </h3>
                  <div className="space-y-2 sm:space-y-3">
                    <div className="flex justify-between text-sm sm:text-base">
                      <span className="text-gray-600">Cinema:</span>
                      <span className="font-semibold">CineChao</span>
                    </div>
                    <div className="flex justify-between text-sm sm:text-base">
                      <span className="text-gray-600">Cinema Hall:</span>
                      <span className="font-semibold">{cinemaHall}</span>
                    </div>
                    <div className="flex justify-between text-sm sm:text-base">
                      <span className="text-gray-600">Show Time:</span>
                      <span className="font-semibold">{showTime}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Divider */}
          <div className="border-t-2 border-dashed border-gray-300 my-6 sm:my-8"></div>

          {/* Booking Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 md:gap-8 mb-6 sm:mb-8">
            {/* Seats Information */}
            <div>
              <h3 className="text-lg sm:text-xl font-semibold mb-3 sm:mb-4 text-gray-800 flex items-center">
                💺 Selected Seats
              </h3>
              <div className="bg-gray-50 rounded-lg p-3 sm:p-4">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-3 sm:mb-4">
                  {bookingData.selectedSeats.map((seat) => (
                    <div
                      key={seat.id}
                      className={`text-center p-2 rounded font-semibold text-sm ${
                        seat.type === "vip"
                          ? "bg-yellow-100 text-yellow-800 border border-yellow-300"
                          : "bg-blue-100 text-blue-800 border border-blue-300"
                      }`}
                    >
                      {seat.id}
                      <div className="text-xs">
                        {seat.type === "vip" ? "VIP" : "Regular"}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Number of Seats:</span>
                    <span className="font-semibold">
                      {bookingData.selectedSeats.length}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Total Seat Price:</span>
                    <span className="font-semibold">
                      {formatCurrency(bookingData.totalSeatPrice)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Combos Information */}
            <div>
              <h3 className="text-xl font-semibold mb-4 text-gray-800 flex items-center">
                🍿 Selected Combos
              </h3>
              <div className="bg-gray-50 rounded-lg p-4">
                {bookingData.selectedCombos.length > 0 ? (
                  <div className="space-y-3">
                    {bookingData.selectedCombos.map((combo) => (
                      <div
                        key={combo.id}
                        className="bg-white rounded-lg p-3 border"
                      >
                        <div className="flex justify-between items-start mb-2">
                          <div className="flex items-center space-x-2">
                            <span className="text-2xl">{combo.icon}</span>
                            <div>
                              <h4 className="font-semibold text-sm">
                                {combo.name}
                              </h4>
                              <p className="text-xs text-gray-600">
                                x{combo.quantity}
                              </p>
                            </div>
                          </div>
                          <span className="font-semibold text-sm">
                            {formatCurrency(combo.price * combo.quantity)}
                          </span>
                        </div>
                        <div className="text-xs text-gray-600">
                          {combo.items.join(" • ")}
                        </div>
                      </div>
                    ))}
                    <div className="border-t pt-2 mt-2">
                      <div className="flex justify-between text-sm">
                        <span>Total Combo Price:</span>
                        <span className="font-semibold">
                          {formatCurrency(bookingData.totalComboPrice)}
                        </span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="text-gray-500 text-center py-4">
                    No combos selected
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Total Amount */}
          <div className="bg-[#FF8900]/10 rounded-lg p-6 mb-6">
            <div className="flex justify-between items-center">
              <span className="text-xl font-semibold text-gray-800">
                Total Payment:
              </span>
              <span className="text-3xl font-bold text-[#FF8900]">
                {formatCurrency(totalAmount)}
              </span>
            </div>
          </div>

          {/* Booking Info */}
          <div className="bg-gray-50 rounded-lg p-4 text-sm text-gray-600">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <span>Booking Time: </span>
                <span className="font-semibold">
                  {formatDate(bookingData.timestamp)}
                </span>
              </div>
              <div>
                <span>Status: </span>
                <span className="font-semibold text-green-600">Paid</span>
              </div>
            </div>
          </div>
        </Card>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center print:hidden">
          <Button
            onClick={handleGoHome}
            variant="outline"
            size="lg"
            className="px-6 sm:px-8 py-2 sm:py-3 text-base sm:text-lg border-2 border-gray-300 hover:border-gray-400 hover:bg-gray-50"
          >
            🏠 Go to Home
          </Button>
        </div>

        {/* Print Instructions */}
        <div className="mt-4 sm:mt-6 text-center print:hidden">
          <Card className="p-3 sm:p-4 bg-yellow-50 border-yellow-200">
            <p className="text-yellow-800 text-xs sm:text-sm">
              💡 <strong>Note:</strong> You can print this ticket to bring when
              you come to the cinema, or simply show the ticket code on your
              phone.
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default TicketDetailsPage;

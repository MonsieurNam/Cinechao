// src/features/selling/pages/SeatSelectionPage.tsx

import { Button } from  "@/components/ui/button";
import type { Seat as CleanSeat, SelectedSeatInfo } from "@/types";

// BỎ: import { getSeatValidationSuggestion } from "@/features/shared/utils/seatValidationUtils";
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../../app/hooks";
import ProgressSteps from "../../../shared/components/ui/ProgressSteps";
import SeatAreaClassic from "../components/SeatAreaClassic";

import {
  fetchSeatMap,
  // BỎ: setSeatSuggestion,
  toggleSeat,
  fetchMovieDetailsAndShowtimes
} from "../sellingSlice";

const SeatSelectionPage: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [isScrolled, setIsScrolled] = useState(false);
  const [showMobileSheet, setShowMobileSheet] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [animateButton, setAnimateButton] = useState(false);

  const { movieShowtimeId: paramMovieShowtimeId } = useParams<{ movieShowtimeId: string }>();

  const {
    selectedMovie,
    selectedShowtime: showtime,
    selectedSeats,
    totalAmount,
    cleanSeatLayout: seats,
    // BỎ: validationSuggestion,
    status: sellingStatus
  } = useAppSelector((state) => state.selling);

  // BỎ: Biến userRoleForValidation không còn cần thiết
  
  const currentShowtimeId = showtime?.movieShowtimeId || (paramMovieShowtimeId ? parseInt(paramMovieShowtimeId) : undefined);
  const currentMovieId = selectedMovie?.movieId || showtime?.movieId;
  
  const [lastFetchedShowtimeId, setLastFetchedShowtimeId] = useState<number | null>(null);

  useEffect(() => {
    // ... (Logic fetch dữ liệu không thay đổi)
    const loadRequiredData = async () => {
      if (currentMovieId && (!selectedMovie || selectedMovie.movieId !== currentMovieId)) {
           if (sellingStatus !== 'loading') {
              console.log("SeatSelectionPage: Fetching missing movie details for movieId:", currentMovieId);
              await dispatch(fetchMovieDetailsAndShowtimes(currentMovieId));
          }
          return;
      } else if (!currentMovieId && !paramMovieShowtimeId) {
          console.warn("SeatSelectionPage: No Movie or Showtime ID available. Redirecting.");
          navigate("/app/employee/dashboard", { replace: true });
          return;
      }

      if (typeof currentShowtimeId === "number" &&
          (currentShowtimeId !== lastFetchedShowtimeId || seats.length === 0)) {
          
          if (sellingStatus !== 'loading') { 
              console.log("SeatSelectionPage: Fetching seat map for showtimeId:", currentShowtimeId);
              setIsLoading(true);
              const resultAction = await dispatch(fetchSeatMap(currentShowtimeId));
              setLastFetchedShowtimeId(currentShowtimeId);
              setIsLoading(false);

              if (fetchSeatMap.fulfilled.match(resultAction)) {
                  console.log("Successfully fetched seats:", resultAction.payload.length);
                  if (resultAction.payload.length === 0) {
                      console.warn("API returned an empty seat map for this showtime.");
                  }
              } else {
                  console.error("Failed to fetch seats:", resultAction.payload || resultAction.error.message);
              }
          }
      } else if (!currentShowtimeId) {
          console.warn("SeatSelectionPage: No showtime ID available. Redirecting to dashboard.");
          navigate("/app/employee/dashboard", { replace: true });
          return;
      }
    };

    loadRequiredData();
  }, [
      currentMovieId,
      currentShowtimeId,
      selectedMovie,
      showtime,
      seats.length,
      lastFetchedShowtimeId,
      sellingStatus,
      dispatch,
      navigate,
      paramMovieShowtimeId
  ]);


  const steps = [
    { id: "select-seats", label: "Select Seats" },
    { id: "concessions", label: "Concessions" },
    { id: "payment", label: "Payment" },
    { id: "confirmed", "label": "Confirmed" },
  ];

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 10);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (selectedSeats.length > 0) {
      setAnimateButton(true);
      const timer = setTimeout(() => setAnimateButton(false), 600);
      return () => clearTimeout(timer);
    }
  }, [selectedSeats.length]);

  // Handle seat click - Đã được đơn giản hóa
  const handleSeatClick = (seatId: string) => {
    const seatInfo = seats.find((s: CleanSeat) => s.id === seatId); 
    if (!seatInfo) {
      console.error("Seat info not found for ID:", seatId);
      return;
    }

    // Chỉ dispatch action toggleSeat, không còn logic validation
    dispatch(
      toggleSeat({
        seatId: seatInfo.seatId,
        seatCode: seatInfo.code,
        price: seatInfo.price,
        type: seatInfo.type,
      })
    );
  };

  const handleProceedToPayment = () => {
    if (selectedSeats.length === 0) {
      return;
    }

    if (!currentShowtimeId) {
      console.error("Cannot proceed: Showtime ID is missing.");
      alert("Showtime information is missing. Please try selecting the showtime again.");
      return;
    }
    
    navigate(`/app/employee/showtimes/${currentShowtimeId}/concessions`);
  };

  // ... (Phần JSX cho loading và các trạng thái lỗi không đổi)
   if (isLoading || (sellingStatus === 'loading' && seats.length === 0)) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-100 dark:bg-gray-900">
        <div className="text-center text-gray-700 dark:text-gray-300">
          <div className="w-12 h-12 border-4 border-t-4 border-gray-200 rounded-full animate-spin"></div>
          <p className="mt-4 text-lg">Loading seats and showtime info...</p>
        </div>
      </div>
    );
  }
  
  if (!showtime || seats.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 dark:bg-gray-900 p-4">
            <div className="text-center text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 p-8 rounded-lg shadow-xl">
                <p className="text-xl mb-4 font-semibold">No showtime or seats found for this movie.</p>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">Please go back to the dashboard and select another movie or showtime.</p>
                <Button onClick={() => navigate("/app/employee/dashboard")} className="mt-4 bg-blue-600 hover:bg-blue-700 text-white">Go to Dashboard</Button>
            </div>
        </div>
      );
  }


  return (
    <div className="content-section min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      {/* ... (Header tĩnh không đổi) */}
       <div className="bg-white/95 dark:bg-gray-800/95 backdrop-blur-sm">
        <div className="px-4 py-4 sm:px-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center min-w-0 flex-1">
              <Button
                type="button"
                className="mr-3 p-2.5 rounded-full bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
                onClick={() => {
                  if (currentMovieId) { 
                    navigate(`/app/employee/movies/${currentMovieId}`);
                  } else {
                    navigate("/app/employee/dashboard");
                  }
                }}
              >
                <i className="fas fa-arrow-left text-sm"></i>
              </Button>
              <div className="min-w-0 flex-1">
                <h1 className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-300 bg-clip-text text-transparent">
                  Select Your Seats
                </h1>
                <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 font-medium truncate">
                  {selectedMovie?.title || "Loading movie title..."}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Showtime: {showtime?.startTime ? new Date(showtime.startTime).toLocaleString() : "Loading showtime..."}
                </p>
              </div>
            </div>

            <Button
              type="button"
              className="sm:hidden p-3 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white shadow-lg transform hover:scale-105 transition-all duration-300"
              onClick={() => setShowMobileSheet(true)}
            >
              <i className="fas fa-info-circle text-sm"></i>
            </Button>
          </div>
        </div>
      </div>


      {/* ... (ProgressSteps không đổi) */}
       <div className="px-4 py-4 sm:px-6 bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm border-b border-gray-200/50 dark:border-gray-700/50">
        <ProgressSteps steps={steps} currentStepId="select-seats" />
      </div>

      <div className="flex flex-col lg:flex-row lg:gap-8 xl:gap-12 p-4 sm:p-6">
        <div className="flex-1 lg:flex-none lg:w-2/3">
          {/* Truyền props xuống SeatAreaClassic - đã loại bỏ suggestion */}
          <SeatAreaClassic
            seats={seats}
            selectedSeatIds={selectedSeats.map((seat: SelectedSeatInfo) => seat.seatId.toString())}
            onSeatSelect={(seatId: string) => {
              handleSeatClick(seatId);
            }}
            // BỎ: problematicSeatIds={validationSuggestion?.problematicSeatIds}
            // BỎ: recommendedSeatIds={validationSuggestion?.recommendedSeatIds}
          />
        </div>

        {/* ... (Phần Booking Summary bên phải và thanh mobile dưới cùng không thay đổi logic) */}
         <div className="hidden lg:block lg:w-1/3 xl:w-80">
          <div className="sticky top-32">
            <div className="bg-white/90 dark:bg-gray-800/90 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/20 dark:border-gray-700/20 p-6 overflow-hidden relative">
              <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-orange-400/20 to-red-400/20 rounded-full -translate-y-10 translate-x-10"></div>
              <div className="relative">
                <h3 className="font-bold text-xl text-gray-900 dark:text-white mb-6 flex items-center">
                  <div className="w-8 h-8 bg-gradient-to-r from-orange-500 to-red-500 rounded-lg flex items-center justify-center mr-3">
                    <i className="fas fa-ticket-alt text-white text-sm"></i>
                  </div>
                  Booking Summary
                </h3>
                <div className="space-y-4 mb-6">
                  <div className="flex justify-between items-center p-3 rounded-xl bg-gray-50 dark:bg-gray-700/50">
                    <span className="text-gray-600 dark:text-gray-400 font-medium">
                      Selected Seats
                    </span>
                    <span className="font-bold text-lg text-orange-600 dark:text-orange-400">
                      {selectedSeats.length}
                    </span>
                  </div>
                  {selectedSeats.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {selectedSeats.map((seat: SelectedSeatInfo, index: number) => (
                        <span
                          key={seat.seatId}
                          className="inline-flex items-center px-3 py-2 rounded-xl text-sm font-bold bg-gradient-to-r from-orange-100 to-red-100 text-orange-800 dark:from-orange-900/50 dark:to-red-900/50 dark:text-orange-200 shadow-sm transform hover:scale-105 transition-all duration-200"
                          style={{ animationDelay: `${index * 100}ms` }}
                        >
                          {seat.seatCode}
                          {seat.type === "vip" && (
                            <i className="fas fa-crown ml-2 text-yellow-500 text-xs animate-pulse"></i>
                          )}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                {selectedSeats.length > 0 && (
                  <div className="space-y-3 mb-6 p-4 rounded-xl bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-700/50 dark:to-gray-600/50 border border-gray-200/50 dark:border-gray-600/50">
                    {selectedSeats.map((seat: SelectedSeatInfo) => (
                      <div
                        key={seat.seatId}
                        className="flex justify-between items-center"
                      >
                        <span className="text-gray-600 dark:text-gray-400 font-medium">
                          {seat.seatCode} {seat.type === "vip" && "👑"}
                        </span>
                        <span className="font-bold text-gray-900 dark:text-white">
                          ${seat.price.toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
                <div className="flex justify-between items-center mb-6 p-4 rounded-xl bg-gradient-to-r from-orange-50 to-red-50 dark:from-orange-900/20 dark:to-red-900/20 border-2 border-orange-200/50 dark:border-orange-700/50">
                  <span className="text-xl font-bold text-gray-900 dark:text-white">
                    Total:
                  </span>
                  <span className="text-3xl font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">
                    ${totalAmount.toFixed(2)}
                  </span>
                </div>
                <Button
                  type="button"
                  className={`w-full bg-gradient-to-r from-orange-500 via-red-500 to-pink-500 hover:from-orange-600 hover:via-red-600 hover:to-pink-600 text-white py-4 rounded-xl font-bold text-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-3 shadow-xl hover:shadow-2xl transform hover:scale-105 active:scale-95 ${
                    animateButton ? "animate-pulse" : ""
                  } ${isLoading || (sellingStatus as string) === 'loading' ? "animate-pulse" : ""}`}
                  onClick={handleProceedToPayment}
                  disabled={selectedSeats.length === 0 || isLoading || (sellingStatus as string) === 'loading'}
                >
                  {isLoading || (sellingStatus as any) === 'loading' ? (
                    <>
                      <i className="fas fa-spinner fa-spin"></i>
                      <span>Processing...</span>
                    </>
                  ) : (
                    <>
                      <span>Continue to Concessions</span>
                      <i className="fas fa-arrow-right"></i>
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        </div>
         <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40">
        {selectedSeats.length > 0 && (
          <div className="bg-gradient-to-r from-orange-100 via-red-100 to-pink-100 dark:from-orange-900/30 dark:via-red-900/30 dark:to-pink-900/30 px-4 py-3 border-t border-orange-200/50 dark:border-orange-800/50 backdrop-blur-sm">
            <div className="flex items-center justify-center space-x-3 text-sm animate-pulse">
              <i className="fas fa-check-circle text-green-500 text-lg"></i>
              <span className="text-orange-800 dark:text-orange-200 font-semibold">
                {selectedSeats.length} seat
                {selectedSeats.length > 1 ? "s" : ""} selected ✨
              </span>
            </div>
          </div>
        )}
        <div className="bg-white/95 dark:bg-gray-800/95 backdrop-blur-xl border-t border-gray-200/50 dark:border-gray-700/50 p-4 pb-safe shadow-2xl">
          <div className="flex items-center justify-between mb-4">
            <div>
              <span className="text-xs text-gray-500 dark:text-gray-400 block font-medium">
                Total Amount
              </span>
              <span className="text-2xl font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">
                ${totalAmount.toFixed(2)}
              </span>
            </div>
            <Button
              type="button"
              onClick={() => setShowMobileSheet(true)}
              className="text-sm bg-gradient-to-r from-blue-500 to-purple-500 text-white px-4 py-2 rounded-full font-medium hover:from-blue-600 hover:to-purple-600 transition-all duration-300 shadow-lg"
            >
              View Details
            </Button>
          </div>

          <Button
            type="button"
            className={`w-full bg-gradient-to-r from-orange-500 via-red-500 to-pink-500 hover:from-orange-600 hover:via-red-600 hover:to-pink-600 text-white py-4 rounded-2xl font-bold text-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-3 shadow-xl active:scale-95 ${
              animateButton ? "animate-pulse" : ""
            } ${isLoading || (sellingStatus as any) === 'loading' ? "animate-pulse" : ""}`}
            onClick={handleProceedToPayment}
            disabled={selectedSeats.length === 0 || isLoading || (sellingStatus as any) === 'loading'}
          >
            {isLoading || (sellingStatus as any) === 'loading' ? (
              <>
                <i className="fas fa-spinner fa-spin"></i>
                <span>Processing...</span>
              </>
            ) : (
              <>
                <span>Continue to Concessions</span>
                <i className="fas fa-arrow-right"></i>
              </>
            )}
          </Button>
        </div>
      </div>
      <div className="lg:hidden h-40"></div>
      </div>
    </div>
  );
};

export default SeatSelectionPage;
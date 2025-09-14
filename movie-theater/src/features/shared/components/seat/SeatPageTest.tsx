import React from "react";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useSeatBooking } from "../../hooks/useSeatBooking";
import DarkModeToggle from "../DarkModeToggle";
import SeatBookingInfo from "./SeatBookingInfo";
import SeatBookingLayout from "./SeatBookingLayout";

const SeatPageTest: React.FC = () => {
  // Simulate some booked seats (remove random generation)
  const bookedSeats = [
    "A3",
    "B8",
    "C2",
    "C6",
    "C7",
    "D7",
    "E8",
    "F7",
    "F9",
    "G10",
    "H4",
    "I3",
    "I4",
    "I8",
    "I15",
    "J2",
    "J9",
    "K5",
  ];

  // Use the seat booking hook
  const {
    seats,
    selectedSeats,
    totalPrice,
    totalSeats,
    onSeatSelect,
    clearSelection,
    isLoading,
  } = useSeatBooking({
    bookedSeats,
    onSelectionChange: (selectedSeats) => {
      // This callback can be used to sync with other components
      console.log("Selected seats changed:", selectedSeats);
    },
  });

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
      {/* Header with Dark Mode Toggle */}
      <div className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700 mb-8">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              🎬 CineChao - Seat Booking System
            </h1>

            {/* Dark Mode Toggle */}
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-600 dark:text-gray-400">
                🌙 Dark Mode
              </span>
              <DarkModeToggle />
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-4">
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          {/* Seat Layout - Takes 2/3 of the space */}
          <div className="xl:col-span-2">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 border border-gray-200 dark:border-gray-700">
              <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-6">
                🎭 Select Your Seats
              </h2>
              <SeatBookingLayout seats={seats} onSelect={onSeatSelect} />
            </div>
          </div>

          {/* Booking Info - Takes 1/3 of the space */}
          <div className="xl:col-span-1">
            <SeatBookingInfo
              selectedSeats={selectedSeats}
              totalPrice={totalPrice}
              totalSeats={totalSeats}
              onClearSelection={clearSelection}
              isLoading={isLoading}
            />

            {/* Action Buttons */}
            {totalSeats > 0 && (
              <div className="mt-6 space-y-3">
                <button
                  disabled={isLoading}
                  className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-400 dark:disabled:bg-gray-600 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
                >
                  Continue to Payment (${totalPrice.toFixed(2)})
                </button>
                <button
                  onClick={clearSelection}
                  disabled={isLoading}
                  className="w-full bg-gray-600 hover:bg-gray-700 disabled:bg-gray-400 dark:bg-gray-700 dark:hover:bg-gray-600 dark:disabled:bg-gray-600 text-white font-medium py-2 px-6 rounded-lg transition-colors"
                >
                  Reset Selection
                </button>
              </div>
            )}

            {/* Debug Info (can be removed in production) */}
            <div className="mt-6 p-4 bg-gray-100 dark:bg-gray-700 rounded-lg text-xs border border-gray-200 dark:border-gray-600">
              <h4 className="font-semibold text-gray-700 dark:text-gray-300 mb-2">
                Debug Info:
              </h4>
              <div className="space-y-1 text-gray-600 dark:text-gray-400">
                <div>Total Seats: {seats.length}</div>
                <div>
                  Available:{" "}
                  {seats.filter((s) => s.status === "available").length}
                </div>
                <div>
                  Booked: {seats.filter((s) => s.status === "booked").length}
                </div>
                <div>
                  Selected:{" "}
                  {seats.filter((s) => s.status === "selected").length}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow border border-gray-200 dark:border-gray-700 text-center">
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {totalSeats}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">
              Selected
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow border border-gray-200 dark:border-gray-700 text-center">
            <div className="text-2xl font-bold text-green-600 dark:text-green-400">
              ${totalPrice.toFixed(2)}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">
              Total
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow border border-gray-200 dark:border-gray-700 text-center">
            <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
              {seats.filter((s) => s.status === "available").length}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">
              Available
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow border border-gray-200 dark:border-gray-700 text-center">
            <div className="text-2xl font-bold text-red-600 dark:text-red-400">
              {seats.filter((s) => s.status === "booked").length}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">
              Booked
            </div>
          </div>
        </div>
      </div>

      {/* Toast Container */}
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="colored"
      />
    </div>
  );
};

export default SeatPageTest;

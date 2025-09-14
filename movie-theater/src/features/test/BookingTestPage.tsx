import DarkModeToggle from "@/features/shared/components/DarkModeToggle";
import {
  SeatBookingInfo,
  SeatBookingLayout,
  useSeatBooking,
} from "@/features/shared/components/seat";
import React from "react";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const BookingTestPage: React.FC = () => {
  // Simulate some booked seats
  const bookedSeats = ["A3", "B8", "D7", "F9", "H4", "I3", "K2"];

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
      console.log("Selection changed:", selectedSeats);
    },
  });

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700 mb-8">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                🎬 Seat Selection with Minimum Seat Warning
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mt-1">
                Testing minimum 1 seat requirement with toast notifications
              </p>
            </div>

            <div className="flex items-center gap-4">
              <div className="text-right text-sm">
                <div className="text-gray-600 dark:text-gray-400">
                  Total Selected
                </div>
                <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                  {totalSeats}
                </div>
              </div>
              <DarkModeToggle />
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-4">
        {/* Test Instructions */}
        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 mb-6">
          <h2 className="text-lg font-semibold text-blue-900 dark:text-blue-300 mb-2">
            🧪 Minimum Seat Warning Test
          </h2>
          <div className="text-blue-800 dark:text-blue-200 space-y-1">
            <p>1. Click on any seat to select it</p>
            <p>2. Select multiple seats if desired</p>
            <p>
              3. <strong>Try to deselect down to the last seat</strong> - should
              show warning toast
            </p>
            <p>
              4. <strong>Try "Clear All" button</strong> when seats are selected
              - should show warning
            </p>
            <p className="font-semibold mt-2 text-red-700 dark:text-red-300">
              ⚠️ Expected: Cannot deselect last seat or clear all - shows
              warning toast
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          {/* Seat Layout */}
          <div className="xl:col-span-2">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 border border-gray-200 dark:border-gray-700">
              <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-6">
                🎭 Cinema Seat Map
              </h2>
              <SeatBookingLayout seats={seats} onSelect={onSeatSelect} />
            </div>

            {/* Debug Actions */}
            <div className="bg-gray-100 dark:bg-gray-700 rounded-lg p-4 mt-4">
              <h3 className="font-semibold text-gray-800 dark:text-gray-200 mb-3">
                🔧 Test Actions
              </h3>
              <div className="flex gap-3 flex-wrap">
                <button
                  onClick={() => {
                    // Select a few seats programmatically
                    ["A1", "B2", "D5"].forEach((seatId) => {
                      const seat = seats.find(
                        (s) => s.id === seatId && s.status === "available"
                      );
                      if (seat) onSeatSelect(seatId);
                    });
                  }}
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm"
                >
                  Select 3 Seats
                </button>
                <button
                  onClick={() => {
                    const seat = seats.find((s) => s.status === "available");
                    if (seat) onSeatSelect(seat.id);
                  }}
                  className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 text-sm"
                >
                  Select 1 Seat
                </button>
                <button
                  onClick={clearSelection}
                  className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 text-sm"
                  title="Should show warning toast if seats are selected"
                >
                  Clear All (Test Warning)
                </button>
              </div>

              {/* Warning indicators */}
              <div className="mt-3 text-sm text-gray-600 dark:text-gray-400">
                <p>
                  ⚠️ <strong>Clear All button</strong> will show warning if
                  seats are selected
                </p>
                <p>
                  ⚠️ <strong>Clicking last selected seat</strong> will show
                  warning toast
                </p>
              </div>
            </div>
          </div>

          {/* Booking Info */}
          <div className="xl:col-span-1">
            <SeatBookingInfo
              selectedSeats={selectedSeats}
              totalPrice={totalPrice}
              totalSeats={totalSeats}
              onClearSelection={clearSelection}
              isLoading={isLoading}
            />

            {/* Test Results */}
            <div className="mt-6 bg-white dark:bg-gray-800 rounded-lg shadow border border-gray-200 dark:border-gray-700 p-4">
              <h3 className="font-semibold text-gray-800 dark:text-gray-200 mb-3">
                📊 Test Results
              </h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">
                    Total Seats:
                  </span>
                  <span className="font-medium">{totalSeats}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">
                    Minimum Enforced:
                  </span>
                  <span className="font-medium text-green-600 dark:text-green-400">
                    ✅ YES (1 seat minimum)
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">
                    Warning Status:
                  </span>
                  <span
                    className={`font-medium ${
                      totalSeats === 1
                        ? "text-orange-600 dark:text-orange-400"
                        : "text-green-600 dark:text-green-400"
                    }`}
                  >
                    {totalSeats === 1
                      ? "⚠️ Last seat - deselect triggers warning"
                      : "✅ Safe to deselect"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">
                    Total Price:
                  </span>
                  <span className="font-medium">${totalPrice.toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* Toast Test Guide */}
            <div className="mt-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded p-3 text-sm">
              <h4 className="font-semibold text-yellow-800 dark:text-yellow-300 mb-2">
                🔔 Toast Notification Test
              </h4>
              <div className="text-yellow-700 dark:text-yellow-200 space-y-1">
                <p>• Select seats then try "Clear All"</p>
                <p>• Select 1 seat then try to deselect it</p>
                <p>• Watch for warning toasts in top-right</p>
              </div>
            </div>

            {/* Console Logs */}
            <div className="mt-4 bg-gray-900 dark:bg-gray-800 text-green-400 dark:text-green-300 rounded p-3 text-xs font-mono">
              <div className="text-gray-500 dark:text-gray-400 mb-1">
                Console (check browser dev tools):
              </div>
              <div>onSelectionChange callback logs seat changes</div>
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

export default BookingTestPage;

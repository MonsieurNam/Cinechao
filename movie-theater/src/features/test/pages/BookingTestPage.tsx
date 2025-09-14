import React from "react";
import DarkModeToggle from "../../shared/components/DarkModeToggle";
import SeatBookingInfo from "../../shared/components/seat/SeatBookingInfo";
import SeatBookingLayout from "../../shared/components/seat/SeatBookingLayout";
import { useSeatBooking } from "../../shared/hooks/useSeatBooking";

const BookingTestPage: React.FC = () => {
  // Simulate some booked seats for testing
  const bookedSeats = [
    "A3",
    "A10",
    "A12",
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

  // Custom pricing for testing
  const customPricing = {
    normal: 20,
    vip: 22,
    couple: 38,
  };

  // Use the seat booking hook
  const {
    seats,
    selectedSeats,
    totalPrice,
    totalSeats,
    onSeatSelect,
    clearSelection,
    isLoading,
    pricing,
  } = useSeatBooking({
    bookedSeats,
    pricing: customPricing,
    onSelectionChange: (selectedSeats) => {
      console.log("🎫 Selected seats changed:", selectedSeats);
      console.log(
        "💰 Total price:",
        selectedSeats.reduce((sum, seat) => sum + seat.price, 0)
      );
    },
  });

  const seatCounts = {
    total: seats.length,
    available: seats.filter((s) => s.status === "available").length,
    booked: seats.filter((s) => s.status === "booked").length,
    selected: seats.filter((s) => s.status === "selected").length,
    vip: seats.filter((s) => s.type === "vip").length,
    couple: seats.filter((s) => s.type === "couple").length,
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
      {/* Header with Dark Mode Toggle */}
      <div className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                🎬 CineChao - Booking Test
              </h1>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                Test seat booking system with dark mode support
              </p>
            </div>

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

      <div className="max-w-7xl mx-auto p-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-6 gap-4 mb-8">
          <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow border border-gray-200 dark:border-gray-700 text-center">
            <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
              {seatCounts.total}
            </div>
            <div className="text-xs text-gray-600 dark:text-gray-400">
              Total Seats
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow border border-gray-200 dark:border-gray-700 text-center">
            <div className="text-2xl font-bold text-green-600 dark:text-green-400">
              {seatCounts.available}
            </div>
            <div className="text-xs text-gray-600 dark:text-gray-400">
              Available
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow border border-gray-200 dark:border-gray-700 text-center">
            <div className="text-2xl font-bold text-red-600 dark:text-red-400">
              {seatCounts.booked}
            </div>
            <div className="text-xs text-gray-600 dark:text-gray-400">
              Booked
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow border border-gray-200 dark:border-gray-700 text-center">
            <div className="text-2xl font-bold text-orange-600 dark:text-orange-400">
              {seatCounts.selected}
            </div>
            <div className="text-xs text-gray-600 dark:text-gray-400">
              Selected
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow border border-gray-200 dark:border-gray-700 text-center">
            <div className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">
              {seatCounts.vip}
            </div>
            <div className="text-xs text-gray-600 dark:text-gray-400">
              VIP Seats
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow border border-gray-200 dark:border-gray-700 text-center">
            <div className="text-2xl font-bold text-pink-600 dark:text-pink-400">
              {seatCounts.couple}
            </div>
            <div className="text-xs text-gray-600 dark:text-gray-400">
              Couple Seats
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          {/* Seat Layout - Takes 2/3 of the space */}
          <div className="xl:col-span-2">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 border border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-200">
                  🎭 Select Your Seats
                </h2>
                <div className="text-sm text-gray-500 dark:text-gray-400">
                  {isLoading && "🔄 Loading..."}
                </div>
              </div>
              <SeatBookingLayout seats={seats} onSelect={onSeatSelect} />
            </div>
          </div>

          {/* Booking Info - Takes 1/3 of the space */}
          <div className="xl:col-span-1 space-y-6">
            <SeatBookingInfo
              selectedSeats={selectedSeats}
              totalPrice={totalPrice}
              totalSeats={totalSeats}
              pricing={pricing}
              onClearSelection={clearSelection}
              isLoading={isLoading}
            />

            {/* Action Buttons */}
            {totalSeats > 0 && (
              <div className="space-y-3">
                <button
                  disabled={isLoading}
                  className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-400 dark:disabled:bg-gray-600 text-white font-semibold py-3 px-6 rounded-lg transition-colors shadow-lg hover:shadow-xl"
                >
                  🎫 Continue to Payment (${totalPrice.toFixed(2)})
                </button>
                <button
                  onClick={clearSelection}
                  disabled={isLoading}
                  className="w-full bg-gray-600 hover:bg-gray-700 disabled:bg-gray-400 dark:bg-gray-700 dark:hover:bg-gray-600 dark:disabled:bg-gray-600 text-white font-medium py-2 px-6 rounded-lg transition-colors"
                >
                  🔄 Reset Selection
                </button>
              </div>
            )}

            {/* Theme Test Card */}
            <div className="bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-800 dark:to-gray-700 p-4 rounded-lg border border-blue-200 dark:border-gray-600">
              <h3 className="text-lg font-semibold text-blue-800 dark:text-blue-300 mb-2">
                🎨 Dark Mode Test
              </h3>
              <p className="text-sm text-blue-600 dark:text-blue-400 mb-3">
                Toggle dark mode to see how seats adapt!
              </p>
              <div className="space-y-2 text-xs text-blue-600 dark:text-blue-400">
                <div>• Seat colors automatically adjust</div>
                <div>• Shadows become more pronounced</div>
                <div>• Hover effects are enhanced</div>
                <div>• All components support both themes</div>
              </div>
            </div>

            {/* Debug Info */}
            <div className="bg-gray-100 dark:bg-gray-700 p-4 rounded-lg text-xs border border-gray-200 dark:border-gray-600">
              <h4 className="font-semibold text-gray-700 dark:text-gray-300 mb-2">
                🔧 Debug Info:
              </h4>
              <div className="space-y-1 text-gray-600 dark:text-gray-400 font-mono">
                <div>Available: {seatCounts.available} seats</div>
                <div>VIP Center: D4-D12, E4-E12, F4-F12, G4-G12</div>
                <div>Couple: K1-K6 (${pricing.couple} each)</div>
                <div>
                  Standard: ${pricing.normal} | VIP: ${pricing.vip}
                </div>
                <div>
                  Selected:{" "}
                  {selectedSeats.map((s) => s.id).join(", ") || "None"}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-8 text-center">
          <p className="text-gray-500 dark:text-gray-400 text-sm">
            🎬 CineChao Booking System • Dark Mode Ready • React + TypeScript +
            Tailwind CSS
          </p>
        </div>
      </div>
    </div>
  );
};

export default BookingTestPage;

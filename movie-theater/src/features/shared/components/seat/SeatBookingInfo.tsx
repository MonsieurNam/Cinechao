// src\features\shared\components\seat\SeatBookingInfo.tsx

import React from "react";
import type { SelectedSeatInfo } from "@/types"; 

interface SeatBookingInfoProps {
  selectedSeats: SelectedSeatInfo[];
  totalPrice: number;
  totalSeats: number;
  onClearSelection: () => void;
  isLoading: boolean;
}

const SeatBookingInfo: React.FC<SeatBookingInfoProps> = ({
  selectedSeats,
  totalPrice,
  totalSeats,
  onClearSelection,
  isLoading,
}) => {
  const seatsByType = selectedSeats.reduce((acc, seat) => {
    if (!acc[seat.type]) {
      acc[seat.type] = [];
    }
    acc[seat.type].push(seat);
    return acc;
  }, {} as Record<string, SelectedSeatInfo[]>);

  const formatPrice = (price: number) => `$${price.toFixed(2)}`;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700">
      {/* Selected Seats */}
      <div className="p-6">
        {totalSeats === 0 ? (
          <div className="text-center py-8">
            <div className="text-4xl mb-3">🪑</div>
            <p className="text-gray-500 dark:text-gray-400">
              No seats selected yet. Click on available seats to select them.
            </p>
          </div>
        ) : (
          <div>
            {/* Fixed height container with scroll for seats */}
            <div className="max-h-80 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-600 scrollbar-track-gray-100 dark:scrollbar-track-gray-700 pr-2">
              <div className="space-y-3">
                {Object.entries(seatsByType).map(([type, seats]) => (
                  <div
                    key={type}
                    className="border border-gray-200 dark:border-gray-600 rounded-lg p-4 bg-gray-50 dark:bg-gray-700/50"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <div
                          className={`w-4 h-4 rounded border-2 ${
                            type === "vip"
                              ? "bg-yellow-500 border-yellow-600"
                              : type === "couple"
                              ? "bg-pink-500 border-pink-600 rounded-lg"
                              : "bg-gray-300 border-gray-400" // Standard seats
                          }`}
                        ></div>
                        <span className="font-medium text-gray-700 dark:text-gray-300 capitalize">
                          {type === "couple"
                            ? "Couple Seats"
                            : type === "standard"
                            ? "Standard Seats"
                            : `${type} Seats`} 
                        </span>
                        <span className="text-sm text-gray-500 dark:text-gray-400">
                          ({seats.length}{" "}
                          {seats.length === 1 ? "seat" : "seats"})
                        </span>
                      </div>
                    </div>

                    {/* Seat IDs */}
                    <div className="flex flex-wrap gap-2 mb-3">
                      {seats.map((seat) => (
                        <span
                          key={seat.seatId}
                          className={`px-3 py-1 rounded-full text-xs font-medium ${
                            seat.type === "vip"
                              ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300"
                              : seat.type === "couple"
                              ? "bg-pink-100 text-pink-800 dark:bg-pink-900/30 dark:text-pink-300"
                              : "bg-gray-100 text-gray-800 dark:bg-gray-600 dark:text-gray-300" // Standard seats
                          }`}
                        >
                          {seat.seatCode}
                        </span>
                      ))}
                    </div>

                    {/* Subtotal for this type */}
                    <div className="text-right">
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        Subtotal:{" "}
                        <span className="font-semibold text-gray-900 dark:text-white">
                          {formatPrice(
                            seats.reduce((sum, seat) => sum + seat.price, 0)
                          )}
                        </span>
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Total */}
            <div className="border-t border-gray-200 dark:border-gray-600 pt-4 mt-4">
              <div className="flex items-center justify-between">
                <div className="text-xl font-bold text-gray-900 dark:text-white">
                  Total Amount:
                </div>
                <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                  {formatPrice(totalPrice)}
                </div>
              </div>
              <div className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                {totalSeats} seat{totalSeats !== 1 ? "s" : ""} selected
              </div>
            </div>
          </div>
        )}
      </div>
      {/* Action Buttons (moved here from SeatPageTest) */}
      {totalSeats > 0 && (
        <div className="mt-6 p-6 space-y-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-600">
          <button
            disabled={isLoading}
            className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-400 dark:disabled:bg-gray-600 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
          >
            Continue to Payment (${totalPrice.toFixed(2)})
          </button>
          <button
            onClick={onClearSelection}
            disabled={isLoading}
            className="w-full bg-gray-600 hover:bg-gray-700 disabled:bg-gray-400 dark:bg-gray-700 dark:hover:bg-gray-600 dark:disabled:bg-gray-600 text-white font-medium py-2 px-6 rounded-lg transition-colors"
          >
            Reset Selection
          </button>
        </div>
      )}
    </div>
  );
};

export default SeatBookingInfo;
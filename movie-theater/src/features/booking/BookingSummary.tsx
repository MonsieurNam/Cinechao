import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import {
  Armchair,
  ArrowRight,
  Gift,
  Popcorn,
  Receipt,
  Trash2,
} from "lucide-react";
import React from "react";

interface MovieData {
  movie_id: string;
  movie_name_english: string;
  poster_url: string;
  duration: number;
  rating?: number;
  age_rating: string;
  version_name: string;
  genres: string[];
}

interface SelectedSeat {
  id: string;
  code: string;
  type: string;
  price: number;
}

interface PromotionInfo {
  promotion_id: string;
  promotion_code: string;
  title: string;
  discount_level: number;
  detail: string;
  start_time: string;
  end_time: string;
  image: string;
  quantity: number;
}

interface FoodDrink {
  food_drink_id: number;
  food_drink_name: string;
  quantity: number;
  price: number;
  type: string;
  status: number;
  food_drink_url: string;
}

interface BookingSummaryProps {
  movie: MovieData | null;
  selectedSeats: SelectedSeat[];
  totalSeatPrice: number;
  onNext: () => void;
  canProceed: boolean;
  selectedSnacks?: Record<number, number>;
  totalSnackPrice?: number;
  promotionInfo?: PromotionInfo | null;
  discount?: number;
  totalAmount?: number;
  currentStep?: number;
  snackList?: FoodDrink[];
  onClearSnacks?: () => void;
}

const BookingSummary: React.FC<BookingSummaryProps> = ({
  movie,
  selectedSeats,
  totalSeatPrice,
  onNext,
  canProceed,
  selectedSnacks = {},
  totalSnackPrice = 0,
  promotionInfo,
  discount = 0,
  totalAmount,
  currentStep = 1,
  snackList = [],
  onClearSnacks,
}) => {
  // Hiển thị danh sách snacks đã chọn
  const snackItems = Object.entries(selectedSnacks).filter(
    ([, qty]) => qty > 0
  );

  // Map id -> name
  const getSnackName = (id: string | number) => {
    const found = snackList.find((s) => s.food_drink_id === Number(id));
    return found ? found.food_drink_name : `Snack #${id}`;
  };

  // Map id -> price
  const getSnackPrice = (id: string | number) => {
    const found = snackList.find((s) => s.food_drink_id === Number(id));
    return found ? found.price : 0;
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5 }}
      className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-700 overflow-hidden"
    >
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 p-3 sm:p-4 md:p-6 border-b border-gray-200 dark:border-gray-700"
      >
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="w-8 h-8 sm:w-10 sm:h-10 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center flex-shrink-0">
            <Receipt className="w-4 h-4 sm:w-5 sm:h-5 text-blue-500" />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="text-base sm:text-lg md:text-xl font-bold text-gray-800 dark:text-gray-100 break-words">
              Booking Summary
            </h3>
            <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 mt-1 break-words">
              Review your selections before proceeding
            </p>
          </div>
        </div>
      </motion.div>

      <div className="p-3 sm:p-4 md:p-6 space-y-4 sm:space-y-6">
        {/* Movie Info */}
        {movie && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-gradient-to-r from-gray-50 to-blue-50 dark:from-gray-700 dark:to-blue-900/20 rounded-xl border border-gray-200 dark:border-gray-600 p-3 sm:p-4"
          >
            <div className="flex gap-3 sm:gap-4">
              <img
                src={movie.poster_url}
                alt={movie.movie_name_english}
                className="w-12 h-16 sm:w-16 sm:h-20 md:w-20 md:h-24 object-cover rounded-lg shadow-md flex-shrink-0"
              />
              <div className="flex-1 min-w-0">
                <h4 className="font-bold text-gray-900 dark:text-white text-sm sm:text-base md:text-lg mb-2 sm:mb-3 line-clamp-2 break-words">
                  {movie.movie_name_english}
                </h4>
                <div className="flex flex-wrap items-center gap-1 sm:gap-2 mb-2 sm:mb-3">
                  <span className="text-xs bg-blue-100 dark:bg-blue-900/50 text-blue-800 dark:text-blue-200 px-2 py-1 rounded-full">
                    {movie.duration}min
                  </span>
                  {movie.rating && movie.rating > 0 && (
                    <span className="text-xs bg-yellow-100 dark:bg-yellow-900/50 text-yellow-800 dark:text-yellow-200 px-2 py-1 rounded-full">
                      {movie.rating}/5
                    </span>
                  )}
                  <span className="text-xs bg-green-100 dark:bg-green-900/50 text-green-800 dark:text-green-200 px-2 py-1 rounded-full">
                    {movie.age_rating}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1">
                  {movie.genres.slice(0, 2).map((genre, index) => (
                    <motion.span
                      key={index}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.4 + index * 0.1 }}
                      className="text-xs bg-orange-100 dark:bg-orange-900/50 text-orange-800 dark:text-orange-200 px-2 py-1 rounded-full truncate"
                    >
                      {genre}
                    </motion.span>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Selected Seats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="space-y-3 sm:space-y-4"
        >
          <div className="flex items-center justify-between">
            <h4 className="font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-2 min-w-0">
              <div className="w-6 h-6 sm:w-8 sm:h-8 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center flex-shrink-0">
                <Armchair className="w-3 h-3 sm:w-4 sm:h-4 text-purple-500" />
              </div>
              <span className="text-sm sm:text-base truncate">
                Selected Seats
              </span>
            </h4>
            <span className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded-full flex-shrink-0">
              {selectedSeats.length} seat{selectedSeats.length !== 1 ? "s" : ""}
            </span>
          </div>

          {selectedSeats.length > 0 ? (
            <div className="space-y-2 sm:space-y-3 max-h-32 sm:max-h-48 overflow-y-auto">
              {selectedSeats.map((seat, index) => (
                <motion.div
                  key={seat.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 + index * 0.1 }}
                  className={cn(
                    "flex justify-between items-center p-2 sm:p-3 rounded-xl border-2 transition-all duration-200",
                    seat.type === "vip" &&
                      "bg-gradient-to-r from-yellow-50 to-amber-50 dark:from-yellow-900/20 dark:to-amber-900/20 border-yellow-200 dark:border-yellow-700",
                    seat.type === "couple" &&
                      "bg-gradient-to-r from-pink-50 to-rose-50 dark:from-pink-900/20 dark:to-rose-900/20 border-pink-200 dark:border-pink-700",
                    seat.type === "standard" &&
                      "bg-gradient-to-r from-gray-50 to-slate-50 dark:from-gray-700 dark:to-slate-700 border-gray-200 dark:border-gray-600"
                  )}
                >
                  <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
                    <div
                      className={cn(
                        "w-2 h-2 sm:w-3 sm:h-3 rounded-full flex-shrink-0",
                        seat.type === "vip" && "bg-yellow-400",
                        seat.type === "couple" && "bg-pink-400",
                        seat.type === "standard" && "bg-gray-400"
                      )}
                    />
                    <div className="min-w-0 flex-1">
                      <span className="font-bold text-gray-900 dark:text-white text-xs sm:text-sm md:text-base truncate">
                        {seat.code}
                      </span>
                      <span className="ml-1 sm:ml-2 text-xs text-gray-500 dark:text-gray-400 capitalize bg-white dark:bg-gray-800 px-1 sm:px-2 py-0.5 sm:py-1 rounded-full flex-shrink-0">
                        {seat.type}
                      </span>
                    </div>
                  </div>
                  <span className="font-bold text-orange-600 dark:text-orange-400 text-xs sm:text-sm md:text-base flex-shrink-0">
                    ${seat.price.toFixed(2)}
                  </span>
                </motion.div>
              ))}
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-6 sm:py-8 text-gray-400 dark:text-gray-500"
            >
              <div className="text-2xl sm:text-3xl md:text-4xl mb-2 sm:mb-3">
                🪑
              </div>
              <p className="text-xs sm:text-sm font-medium">
                No seats selected yet
              </p>
              <p className="text-xs mt-1 text-gray-400 dark:text-gray-500">
                Click on available seats to select them
              </p>
            </motion.div>
          )}
        </motion.div>

        {/* Selected Snacks */}
        {snackItems.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="space-y-3 sm:space-y-4"
          >
            <div className="flex items-center justify-between">
              <h4 className="font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-2 min-w-0">
                <div className="w-6 h-6 sm:w-8 sm:h-8 bg-orange-100 dark:bg-orange-900/30 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Popcorn className="w-3 h-3 sm:w-4 sm:h-4 text-orange-500" />
                </div>
                <span className="text-sm sm:text-base truncate">
                  Selected Snacks
                </span>
              </h4>
              <span className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded-full flex-shrink-0">
                {snackItems.reduce((sum, [, qty]) => sum + (qty as number), 0)}{" "}
                item(s)
              </span>
            </div>
            <div className="space-y-2 sm:space-y-3 max-h-32 sm:max-h-48 overflow-y-auto">
              {snackItems.map(([id, qty], index) => (
                <motion.div
                  key={id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.6 + index * 0.1 }}
                  className="flex justify-between items-center p-2 sm:p-3 rounded-xl border-2 bg-gradient-to-r from-orange-50 to-amber-50 dark:from-orange-900/20 dark:to-amber-900/20 border-orange-200 dark:border-orange-700"
                >
                  <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
                    <span className="font-semibold text-gray-900 dark:text-white text-xs sm:text-sm md:text-base truncate">
                      {getSnackName(id)}
                    </span>
                    <span className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 flex-shrink-0">
                      ${getSnackPrice(id).toFixed(2)}
                    </span>
                  </div>
                  <span className="font-bold text-orange-600 dark:text-orange-400 bg-white dark:bg-gray-800 px-2 sm:px-3 py-0.5 sm:py-1 rounded-full text-xs sm:text-sm flex-shrink-0">
                    x{qty}
                  </span>
                </motion.div>
              ))}
            </div>
            {onClearSnacks && (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-full py-2 bg-red-100 hover:bg-red-200 dark:bg-red-900/30 dark:hover:bg-red-900/50 text-red-700 dark:text-red-300 rounded-xl font-semibold transition-colors flex items-center justify-center gap-2 text-xs sm:text-sm"
                onClick={onClearSnacks}
                type="button"
              >
                <Trash2 className="w-3 h-3 sm:w-4 sm:h-4" />
                Clear Snacks
              </motion.button>
            )}
          </motion.div>
        )}

        {/* Total */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="border-t-2 border-gray-200 dark:border-gray-700 pt-4 sm:pt-6"
        >
          {promotionInfo && discount > 0 ? (
            <div className="space-y-3 sm:space-y-4">
              <div className="flex justify-between items-center">
                <span className="font-semibold text-gray-700 dark:text-gray-200 text-xs sm:text-sm md:text-base">
                  Subtotal:
                </span>
                <span className="text-sm sm:text-base md:text-lg font-semibold text-gray-700 dark:text-gray-200">
                  ${(totalSeatPrice + totalSnackPrice).toFixed(2)}
                </span>
              </div>
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex justify-between items-center p-2 sm:p-3 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-xl border border-green-200 dark:border-green-700"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <Gift className="w-3 h-3 sm:w-4 sm:h-4 text-green-500 flex-shrink-0" />
                  <span className="font-semibold text-green-700 dark:text-green-400 text-xs sm:text-sm md:text-base truncate">
                    {promotionInfo.promotion_code}
                  </span>
                </div>
                <span className="text-sm sm:text-base md:text-lg font-bold text-green-700 dark:text-green-400 flex-shrink-0">
                  -{discount}%
                </span>
              </motion.div>
              <div className="flex justify-between items-center pt-2 sm:pt-3 border-t border-gray-200 dark:border-gray-600">
                <span className="text-sm sm:text-base md:text-lg font-bold text-gray-700 dark:text-gray-200">
                  Total Amount:
                </span>
                <motion.span
                  key={totalAmount}
                  initial={{ scale: 1.1 }}
                  animate={{ scale: 1 }}
                  className="text-lg sm:text-xl md:text-2xl font-bold bg-gradient-to-r from-orange-500 to-red-500 bg-clip-text text-transparent"
                >
                  ${totalAmount?.toFixed(2)}
                </motion.span>
              </div>
            </div>
          ) : (
            <div className="flex justify-between items-center">
              <span className="text-sm sm:text-base md:text-lg font-bold text-gray-700 dark:text-gray-200">
                Total Amount:
              </span>
              <motion.span
                key={totalSeatPrice + totalSnackPrice}
                initial={{ scale: 1.1 }}
                animate={{ scale: 1 }}
                className="text-lg sm:text-xl md:text-2xl font-bold bg-gradient-to-r from-orange-500 to-red-500 bg-clip-text text-transparent"
              >
                ${(totalSeatPrice + totalSnackPrice).toFixed(2)}
              </motion.span>
            </div>
          )}
        </motion.div>

        {/* Next Button */}
        {currentStep !== 3 && (
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={onNext}
            disabled={!canProceed}
            className={cn(
              "w-full py-2.5 sm:py-3 md:py-4 px-4 sm:px-6 rounded-xl font-bold transition-all duration-200 text-xs sm:text-sm md:text-base",
              "focus:outline-none focus:ring-2 focus:ring-offset-2",
              canProceed
                ? "bg-gradient-to-r from-orange-500 to-pink-500 text-white shadow-lg hover:shadow-xl focus:ring-orange-500"
                : "bg-gray-200 dark:bg-gray-700 text-gray-400 dark:text-gray-500 cursor-not-allowed"
            )}
          >
            {canProceed ? (
              <span className="flex items-center justify-center gap-2 sm:gap-3">
                <span className="truncate">
                  {currentStep === 1
                    ? "Continue to Snacks"
                    : "Continue to Payment"}
                </span>
                <ArrowRight className="w-3 h-3 sm:w-4 sm:h-4 md:w-5 md:h-5 flex-shrink-0" />
              </span>
            ) : (
              <span className="truncate">Select seats to continue</span>
            )}
          </motion.button>
        )}

        {/* Info */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="text-xs text-gray-500 dark:text-gray-400 space-y-1 sm:space-y-2"
        >
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 sm:w-3 sm:h-3 bg-yellow-400 rounded-full flex-shrink-0"></span>
            <span className="truncate">VIP seats</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 sm:w-3 sm:h-3 bg-pink-400 rounded-full flex-shrink-0"></span>
            <span className="truncate">Couple seats</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 sm:w-3 sm:h-3 bg-gray-400 rounded-full flex-shrink-0"></span>
            <span className="truncate">Standard seats</span>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default BookingSummary;

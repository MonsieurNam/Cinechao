import { ExclamationTriangleIcon } from "@heroicons/react/24/outline";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle, CreditCard, Gift, Loader2 } from "lucide-react";
import React from "react";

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

interface PaymentPageProps {
  promotionCode: string;
  setPromotionCode: (code: string) => void;
  promotionInfo: PromotionInfo | null;
  onApplyPromotion: (code: string) => void;
  selectedPaymentMethod: string;
  setSelectedPaymentMethod: (method: string) => void;
  totalAmount: number;
  onConfirmPayment: () => void;
  loading: boolean;
  hasSelectedSeats: boolean;
}

const PaymentPage: React.FC<PaymentPageProps> = ({
  promotionCode,
  setPromotionCode,
  promotionInfo,
  onApplyPromotion,
  selectedPaymentMethod,
  setSelectedPaymentMethod,
  totalAmount,
  onConfirmPayment,
  loading,
  hasSelectedSeats,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6 md:p-8 border border-gray-100 dark:border-gray-700"
    >
      <motion.h2
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.2 }}
        className="text-2xl md:text-3xl font-bold mb-6 text-gray-900 dark:text-white flex items-center gap-3"
      >
        <CreditCard className="w-6 h-6 text-blue-500" />
        Payment Details
      </motion.h2>

      {/* Promotion code input */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="mb-8"
      >
        <label className="block font-semibold mb-3 text-gray-700 dark:text-gray-300 items-center gap-2">
          <Gift className="w-5 h-5 text-purple-500" />
          Promotion Code
        </label>
        <div className="flex gap-3">
          <div className="relative flex-1">
            <input
              type="text"
              value={promotionCode}
              onChange={(e) => setPromotionCode(e.target.value)}
              className="w-full border-2 border-gray-200 dark:border-gray-600 rounded-xl px-4 py-3 focus:border-blue-500 dark:focus:border-blue-400 focus:outline-none transition-all duration-200 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 disabled:opacity-50"
              placeholder="Enter promotion code..."
              disabled={!!promotionInfo || loading}
            />
          </div>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-6 py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={() => onApplyPromotion(promotionCode)}
            type="button"
            disabled={!!promotionInfo || loading || !promotionCode.trim()}
          >
            Apply
          </motion.button>
        </div>

        <AnimatePresence>
          {promotionInfo && (
            <motion.div
              initial={{ opacity: 0, height: 0, y: -10 }}
              animate={{ opacity: 1, height: "auto", y: 0 }}
              exit={{ opacity: 0, height: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="mt-4 p-4 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 border border-green-200 dark:border-green-700 rounded-xl"
            >
              <div className="flex items-start gap-3">
                <CheckCircle className="w-6 h-6 text-green-500 mt-1 flex-shrink-0" />
                <div className="flex-1">
                  <div className="font-bold text-green-800 dark:text-green-200 text-lg">
                    {promotionInfo.title}
                  </div>
                  <div className="text-sm text-green-700 dark:text-green-300 mt-1">
                    {promotionInfo.detail}
                  </div>
                  <div className="text-xs text-green-600 dark:text-green-400 mt-2">
                    Discount:{" "}
                    <span className="font-bold text-lg">
                      {promotionInfo.discount_level}%
                    </span>
                  </div>
                </div>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-3 py-1 bg-red-100 hover:bg-red-200 dark:bg-red-900/30 dark:hover:bg-red-900/50 text-red-700 dark:text-red-300 rounded-lg text-sm font-medium transition-colors"
                  onClick={() => {
                    setPromotionCode("");
                    onApplyPromotion("");
                  }}
                  type="button"
                  disabled={loading}
                >
                  Remove
                </motion.button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Payment method selection */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="mb-8"
      >
        <label className="block font-semibold mb-4 text-gray-700 dark:text-gray-300">
          Payment Method
        </label>
        <div className="w-full">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className={`relative p-4 rounded-xl border-2 transition-all duration-200 w-full ${
              selectedPaymentMethod === "VNPAY"
                ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20 shadow-lg"
                : "border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 hover:border-gray-300 dark:hover:border-gray-500"
            }`}
            onClick={() => setSelectedPaymentMethod("VNPAY")}
            type="button"
            disabled={loading}
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">VN</span>
              </div>
              <div className="text-left">
                <div className="font-semibold text-gray-900 dark:text-white">
                  VNPAY
                </div>
                <div className="text-sm text-gray-500 dark:text-gray-400">
                  Secure payment gateway
                </div>
              </div>
            </div>
            {selectedPaymentMethod === "VNPAY" && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute top-2 right-2 w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center"
              >
                <CheckCircle className="w-3 h-3 text-white" />
              </motion.div>
            )}
          </motion.button>
        </div>
      </motion.div>

      {/* Total amount */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="mb-8 p-6 bg-gradient-to-r from-orange-50 to-red-50 dark:from-orange-900/20 dark:to-red-900/20 rounded-xl border border-orange-200 dark:border-orange-700"
      >
        <div className="flex justify-between items-center">
          <span className="text-lg font-semibold text-gray-700 dark:text-gray-300">
            Total to Pay:
          </span>
          <motion.span
            key={totalAmount}
            initial={{ scale: 1.1 }}
            animate={{ scale: 1 }}
            className="text-3xl font-bold bg-gradient-to-r from-orange-500 to-red-500 bg-clip-text text-transparent"
          >
            ${totalAmount.toFixed(2)}
          </motion.span>
        </div>
      </motion.div>

      {/* Confirm payment button */}
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className="w-full py-4 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-xl font-bold text-lg shadow-lg hover:shadow-xl transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-3"
        onClick={onConfirmPayment}
        disabled={loading || !selectedPaymentMethod || !hasSelectedSeats}
        type="button"
      >
        {loading ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" />
            Processing Payment...
          </>
        ) : !hasSelectedSeats ? (
          <>
            <ExclamationTriangleIcon className="w-5 h-5" />
            Select Seats First
          </>
        ) : (
          <>
            <CreditCard className="w-5 h-5" />
            Confirm Payment
          </>
        )}
      </motion.button>
    </motion.div>
  );
};

export default PaymentPage;

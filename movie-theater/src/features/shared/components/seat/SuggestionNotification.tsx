// src/features/booking/SuggestionNotification.tsx

import type { UiSuggestion } from "@/types";
import { AlertTriangle, Lightbulb } from "lucide-react";
import React from "react";
import { motion } from "framer-motion"; // Thêm framer-motion để có hiệu ứng đẹp hơn

interface SuggestionNotificationProps {
  suggestion: UiSuggestion;
}

const SuggestionNotification: React.FC<SuggestionNotificationProps> = ({
  suggestion,
}) => {
  const isError = suggestion.type === "error";

  // ===================== BẮT ĐẦU: THAY ĐỔI MÀU SẮC =====================

  // Màu cho trạng thái LỖI (Error)
  const errorClasses = {
    container: "bg-red-100 dark:bg-red-900/40 border-red-400 dark:border-red-500/50",
    icon: "text-red-500",
    text: "text-red-700 dark:text-red-300",
  };

  // Màu cho trạng thái GỢI Ý (Suggestion)
  const suggestionClasses = {
    container: "bg-blue-100 dark:bg-blue-900/40 border-blue-400 dark:border-blue-500/50",
    icon: "text-blue-500",
    text: "text-blue-700 dark:text-blue-300",
  };
  
  // Chọn bộ màu sắc phù hợp
  const colors = isError ? errorClasses : suggestionClasses;
  const IconComponent = isError ? AlertTriangle : Lightbulb;

  // ===================== KẾT THÚC: THAY ĐỔI MÀU SẮC =====================

  return (
    <motion.div
      key={suggestion.type} // Thêm key để AnimatePresence hoạt động khi type thay đổi
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.3 }}
      className={`mt-6 p-4 rounded-2xl border flex items-start gap-4`}
    >
      <div className={`flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center ${colors.container}`}>
        <IconComponent className={`w-5 h-5 ${colors.icon}`} />
      </div>
      <p className={`text-sm font-semibold pt-1.5 ${colors.text}`}>
        {suggestion.message}
      </p>
    </motion.div>
  );
};

export default SuggestionNotification;
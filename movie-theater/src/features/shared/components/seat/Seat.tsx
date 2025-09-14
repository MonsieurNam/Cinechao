// src\features\shared\components\seat\Seat.tsx

import type { Seat as CleanSeat } from "@/types";
import { faLock } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import React, { useEffect, useState } from "react";

interface SeatProps {
  id: string;
  code: string;
  type: CleanSeat["type"];
  status: CleanSeat["status"] | "selected";
  onSelect: (seatId: string) => void;
  isProblematic?: boolean;
  isSuggested?: boolean;
  row?: string;
  seatNumber?: number;
}

const Seat: React.FC<SeatProps> = ({
  id,
  code,
  type,
  status,
  onSelect,
  isProblematic = false,
  isSuggested = false,
  row,
  seatNumber,
}) => {
  const [isDarkMode, setIsDarkMode] = useState(false);

  const isSelected = status === "selected";
  const isBooked = status === "booked";
  const isHeld = status === "held";
  const isAvailable = status === "available";
  const isUnavailable = isBooked || isHeld;

  // ===================== SỬA LỖI TẠI ĐÂY =====================
  // Bỏ `isProblematic` ra khỏi điều kiện `isDisabled`.
  // Ghế chỉ bị vô hiệu hóa khi nó thực sự không thể chọn được.
  const isDisabled = isBooked || isHeld;
  // ===================== KẾT THÚC SỬA LỖI =====================

  // ... (phần code getDisplayCode và useEffect không đổi)
  const getDisplayCode = () => {
    if (row && seatNumber) {
      return `${row}${seatNumber}`;
    }
    const rowLetter = code.match(/^[A-Z]/)?.[0];
    const seatNum = code.match(/\d+$/)?.[0];
    if (rowLetter && seatNum) {
      return `${rowLetter}${seatNum}`;
    }
    if (code.match(/^[A-Z]\d+$/)) {
      return code;
    }
    if (type === "couple") {
      const coupleNum = code.match(/\d+$/)?.[0];
      return coupleNum ? `K${coupleNum}` : code;
    }
    return code;
  };
  useEffect(() => {
    const checkDarkMode = () => {
      const htmlElement = document.documentElement;
      setIsDarkMode(htmlElement.classList.contains("dark"));
    };
    checkDarkMode();
    const observer = new MutationObserver(checkDarkMode);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    return () => observer.disconnect();
  }, []);

  const handleClick = (e: React.MouseEvent) => {
    if (isDisabled) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }

    // Một ghế 'problematic' hoặc 'suggested' vẫn là 'available' về mặt trạng thái,
    // nên logic này vẫn hoạt động đúng.
    if (isAvailable || isSelected) {
      onSelect(id);
    }
  };

  // Phần inline style (`getSeatInlineStyles`) cần được kiểm tra lại để đảm bảo
  // ghế 'problematic' không có `cursor: 'not-allowed'`.
  const getSeatInlineStyles = (): React.CSSProperties => {
    const baseStyles: React.CSSProperties = {
      transition: "all 0.25s ease",
      position: "relative",
      userSelect: "none",
      zIndex: 10,
    };

    if (isUnavailable) {
      return {
        ...baseStyles,
        background: isDarkMode ? "#4b5563" : "#9ca3af",
        borderColor: isDarkMode ? "#374151" : "#6b7280",
        color: isDarkMode ? "#6b7280" : "#ffffff",
        opacity: 0.6,
        boxShadow: "none",
        cursor: "not-allowed",
        pointerEvents: "none",
      };
    }

    // ===================== SỬA LỖI THỨ HAI (QUAN TRỌNG) =====================
    // Ghế 'problematic' chỉ là một cảnh báo, nó vẫn PHẢI có thể nhấp được.
    // Xóa `cursor: 'not-allowed'` và `pointerEvents: 'none'`.
    if (isProblematic) {
      return {
        ...baseStyles,
        background: isDarkMode ? "#fee2e2" : "#fef2f2",
        borderColor: "#ef4444",
        color: "#b91c1c",
        boxShadow: `0 0 0 0 rgba(239, 68, 68, 0.7)`,
        zIndex: 20,
        // Xóa các dòng này đi:
        // cursor: 'not-allowed',
        // pointerEvents: 'none'
        // Thay vào đó, nó nên có cursor pointer để báo hiệu có thể click:
        cursor: "pointer",
      };
    }
    // ===================== KẾT THÚC SỬA LỖI THỨ HAI =====================

    // Các điều kiện khác giữ nguyên
    if (isSuggested) {
      return {
        ...baseStyles,
        background: isDarkMode ? "#dcfce7" : "#f0fdf4",
        borderColor: "#22c55e",
        color: "#15803d",
        boxShadow: `0 0 0 0 rgba(34, 197, 94, 0.7)`,
        zIndex: 20,
        cursor: "pointer",
      };
    }

    if (isSelected) {
      return {
        ...baseStyles,
        background: isDarkMode
          ? "linear-gradient(135deg, #ff4500, #dc2626)"
          : "linear-gradient(135deg, #f97316, #ea580c)",
        borderColor: isDarkMode ? "#dc2626" : "#c2410c",
        color: "white",
        transform: "scale(1.1)",
        boxShadow: isDarkMode
          ? "0 4px 20px rgba(220, 38, 38, 0.6), 0 0 0 3px rgba(220, 38, 38, 0.3)"
          : "0 4px 20px rgba(249, 115, 22, 0.4), 0 0 0 3px rgba(249, 115, 22, 0.2)",
        zIndex: 15,
        cursor: "pointer",
      };
    }

    if (isAvailable && type === "vip") {
      return {
        ...baseStyles,
        background: "linear-gradient(135deg, #fbbf24, #f59e0b)",
        borderColor: isDarkMode ? "#f59e0b" : "#d97706",
        color: "#92400e",
        boxShadow: isDarkMode
          ? "0 3px 12px rgba(251, 191, 36, 0.5)"
          : "0 3px 12px rgba(251, 191, 36, 0.3)",
        cursor: "pointer",
      };
    }

    if (isAvailable && type === "couple") {
      return {
        ...baseStyles,
        background: isDarkMode
          ? "linear-gradient(135deg, #be185d, #9d174d)"
          : "linear-gradient(135deg, #ec4899, #db2777)",
        borderColor: isDarkMode ? "#831843" : "#be185d",
        color: "white",
        boxShadow: isDarkMode
          ? "0 3px 12px rgba(190, 24, 93, 0.5)"
          : "0 3px 12px rgba(236, 72, 153, 0.3)",
        borderRadius: "12px",
        cursor: "pointer",
      };
    }

    if (isAvailable) {
      return {
        ...baseStyles,
        background: isDarkMode
          ? "linear-gradient(135deg, #374151, #1f2937)"
          : "linear-gradient(135deg, #f1f5f9, #e2e8f0)",
        borderColor: isDarkMode ? "#4b5563" : "#cbd5e1",
        color: isDarkMode ? "#d1d5db" : "#475569",
        boxShadow: isDarkMode
          ? "0 2px 8px rgba(0, 0, 0, 0.2)"
          : "0 2px 8px rgba(0, 0, 0, 0.06)",
        cursor: "pointer",
      };
    }

    return {
      ...baseStyles,
      background: "#9ca3af",
      borderColor: "#6b7280",
      color: "#ffffff",
      cursor: "not-allowed",
    };
  };

  // ... (các hàm và phần return còn lại không đổi)
  const getSeatClasses = () => {
    let classes = "flex items-center justify-center font-bold relative ";

    // Thu gọn kích thước ghế để nhìn thấy toàn bộ layout
    if (type === "couple") {
      classes +=
        "w-12 h-6 sm:w-14 sm:h-7 md:w-16 md:h-8 lg:w-18 lg:h-9 rounded-lg ";
      classes += "text-xs sm:text-xs md:text-sm ";
    } else {
      classes +=
        "w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 lg:w-9 lg:h-9 rounded-md ";
      classes += "text-xs sm:text-xs md:text-sm ";
    }

    if (isProblematic) classes += "animate-[pulse-red_1.5s_infinite] ";
    else if (isSuggested) classes += "animate-[pulse-green_1.5s_infinite] ";
    classes += "transition-all duration-200 ";
    return classes;
  };
  const inlineStyles = getSeatInlineStyles();
  const tailwindClasses = getSeatClasses();
  const getStatusDotColor = () => {
    if (isProblematic) return "bg-red-500 shadow-red-500/50";
    if (isSuggested) return "bg-green-500 shadow-green-500/50";
    if (isSelected) return "bg-orange-500 shadow-orange-500/50";
    if (isUnavailable) return "bg-gray-500 shadow-gray-500/50";
    if (isAvailable) return "bg-green-500 shadow-green-500/50";
    return "bg-gray-400 shadow-gray-400/50";
  };
  const getTooltipText = () => {
    const seatType = type.charAt(0).toUpperCase() + type.slice(1);
    const displayCode = getDisplayCode();
    if (isProblematic)
      return `Seat ${displayCode} - ${seatType} (Out of Order)`;
    if (isSuggested) return `Seat ${displayCode} - ${seatType} (Recommended)`;
    if (isBooked) return `Seat ${displayCode} - ${seatType} (Already Booked)`;
    if (isHeld) return `Seat ${displayCode} - ${seatType} (Temporarily Held)`;
    if (isSelected) return `Seat ${displayCode} - ${seatType} (Selected)`;
    return `Seat ${displayCode} - ${seatType} (Available)`;
  };
  const handleMouseEnter = (e: React.MouseEvent) => {
    if (!isDisabled) {
      (e.currentTarget as HTMLElement).style.transform = isSelected
        ? "scale(1.12)"
        : "scale(1.05)";
      (e.currentTarget as HTMLElement).style.filter = isDarkMode
        ? "brightness(1.2)"
        : "brightness(1.1)";
    }
  };
  const handleMouseLeave = (e: React.MouseEvent) => {
    if (!isDisabled) {
      (e.currentTarget as HTMLElement).style.transform = isSelected
        ? "scale(1.1)"
        : "scale(1)";
      (e.currentTarget as HTMLElement).style.filter = "brightness(1)";
    }
  };

  // Responsive icon sizes - thu gọn để phù hợp với kích thước ghế mới
  const getIconSize = () => {
    if (type === "couple") {
      return "text-xs sm:text-xs md:text-sm";
    }
    return "text-xs sm:text-xs";
  };

  const getBadgeSize = () => {
    if (type === "couple") {
      return "w-1.5 h-1.5 sm:w-2 sm:h-2 md:w-2.5 md:h-2.5";
    }
    return "w-1 h-1 sm:w-1.5 sm:h-1.5 md:w-2 md:h-2";
  };

  const getStatusDotSize = () => {
    if (type === "couple") {
      return "w-0.5 h-0.5 sm:w-1 sm:h-1 md:w-1.5 md:h-1.5";
    }
    return "w-0.5 h-0.5 sm:w-1 sm:h-1";
  };

  return (
    <button
      id={`seat-${id}`}
      className={tailwindClasses}
      style={inlineStyles}
      onClick={handleClick}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      disabled={isDisabled}
      title={getTooltipText()}
      aria-label={getTooltipText()}
      aria-pressed={isSelected}
      aria-disabled={isDisabled}
      tabIndex={isDisabled ? -1 : 0}
    >
      <span className={`relative z-10 ${getIconSize()}`}>
        {isUnavailable ? <FontAwesomeIcon icon={faLock} /> : getDisplayCode()}
      </span>
      {type === "vip" && isAvailable && (
        <div
          className={`absolute -top-0.5 sm:-top-1 -right-0.5 sm:-right-1 ${getBadgeSize()} bg-yellow-400 rounded-full border border-white shadow-sm pointer-events-none`}
          style={{ zIndex: 30 }}
        >
          <i
            className="fas fa-star text-yellow-800 absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2"
            style={{ fontSize: (type as string) === "couple" ? "8px" : "6px" }}
          ></i>
        </div>
      )}
      {isSelected && (
        <div
          className={`absolute -top-0.5 sm:-top-1 -left-0.5 sm:-left-1 ${getBadgeSize()} bg-orange-500 rounded-full border border-white shadow-sm flex items-center justify-center pointer-events-none`}
          style={{ zIndex: 30 }}
        >
          <i
            className="fas fa-check text-white"
            style={{ fontSize: (type as string) === "couple" ? "8px" : "6px" }}
          ></i>
        </div>
      )}
      <div
        className={`absolute bottom-0.5 left-1/2 -translate-x-1/2 ${getStatusDotSize()} rounded-full shadow-sm z-10 ${getStatusDotColor()}`}
      ></div>
    </button>
  );
};

export default Seat;

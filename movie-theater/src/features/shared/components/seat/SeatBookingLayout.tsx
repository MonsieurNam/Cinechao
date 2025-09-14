// src\features\shared\components\seat\SeatBookingLayout.tsx

import type { Seat as CleanSeat } from "@/types";
import React, { useEffect, useMemo, useRef, useState } from "react";
import Seat from "./Seat";

export interface SeatBookingLayoutProps {
  seats: CleanSeat[];
  selectedSeatIds: string[];
  onSelect: (seatId: string) => void;
  problematicSeatIds?: string[];
  recommendedSeatIds?: string[];
}

// Interface cho VIP area để tránh lỗi TypeScript
interface VipAreaData {
  startRow: string;
  endRow: string;
  minCol: number;
  maxCol: number;
}

// Custom hook để observe VIP area
const useVipAreaObserver = (
  seats: CleanSeat[],
  vipArea: VipAreaData | null
) => {
  const [vipAreaBounds, setVipAreaBounds] = useState<{
    x: number;
    y: number;
    width: number;
    height: number;
  } | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const observerRef = useRef<ResizeObserver | null>(null);

  useEffect(() => {
    const updateVipArea = () => {
      // === BEGIN: SỬA LỖI - THÊM KIỂM TRA AN TOÀN ===
      // Chỉ thực thi logic nếu containerRef.current đã được gán (không phải null)
      if (containerRef.current) {
        const vipSeats = containerRef.current.querySelectorAll(
          '[data-seat-type="vip"]'
        );
        // === END: SỬA LỖI ===

        if (vipSeats.length === 0) return;

        let minX = Infinity,
          minY = Infinity,
          maxX = -Infinity,
          maxY = -Infinity;
        const containerRect = containerRef.current.getBoundingClientRect();

        vipSeats.forEach((element) => {
          const rect = element.getBoundingClientRect();
          const relativeX = rect.left - containerRect.left;
          const relativeY = rect.top - containerRect.top;

          minX = Math.min(minX, relativeX);
          minY = Math.min(minY, relativeY);
          maxX = Math.max(maxX, relativeX + rect.width);
          maxY = Math.max(maxY, relativeY + rect.height);
        });

        const padding = 8;
        setVipAreaBounds({
          x: minX - padding,
          y: minY - padding,
          width: maxX - minX + padding * 2,
          height: maxY - minY + padding * 2,
        });
      } // Đóng khối if an toàn
    };

    // Initial calculation
    const timer = setTimeout(updateVipArea, 100);

    // Setup ResizeObserver
    if (window.ResizeObserver && containerRef.current) {
      // Thêm kiểm tra an toàn ở đây nữa
      observerRef.current = new ResizeObserver(updateVipArea);
      observerRef.current.observe(containerRef.current);
    }

    return () => {
      clearTimeout(timer);
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, [seats, vipArea]);

  return { containerRef, vipAreaBounds };
};

const SeatBookingLayout: React.FC<SeatBookingLayoutProps> = ({
  seats,
  selectedSeatIds,
  onSelect,
  problematicSeatIds = [],
  recommendedSeatIds = [],
}) => {
  // Logic detect dark mode vẫn giữ nguyên, không cần thay đổi
  const [isDarkMode, setIsDarkMode] = useState(false);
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

  // Logic nhóm ghế theo hàng từ mảng 1 chiều
  const { rows, coupleSeats, vipArea } = useMemo(() => {
    const groupedRows: { [key: string]: CleanSeat[] } = {};
    const groupedCoupleSeats: CleanSeat[] = [];
    const vipRowsRange = {
      start: "",
      end: "",
      minCol: Infinity,
      maxCol: -Infinity,
    };

    if (!seats) {
      return {
        rows: groupedRows,
        coupleSeats: groupedCoupleSeats,
        vipArea: null,
      };
    }

    seats.forEach((seat) => {
      if (seat.type === "couple") {
        groupedCoupleSeats.push(seat);
      } else {
        const rowLetter = seat.code.match(/^[A-Z]/)?.[0] || seat.code[0];
        if (!groupedRows[rowLetter]) {
          groupedRows[rowLetter] = [];
        }
        groupedRows[rowLetter].push(seat);

        // Track VIP area bounds
        if (seat.type === "vip") {
          const seatNumber = parseInt(seat.code.match(/\d+$/)?.[0] || "0");
          if (!vipRowsRange.start || rowLetter < vipRowsRange.start) {
            vipRowsRange.start = rowLetter;
          }
          if (!vipRowsRange.end || rowLetter > vipRowsRange.end) {
            vipRowsRange.end = rowLetter;
          }
          if (seatNumber < vipRowsRange.minCol) {
            vipRowsRange.minCol = seatNumber;
          }
          if (seatNumber > vipRowsRange.maxCol) {
            vipRowsRange.maxCol = seatNumber;
          }
        }
      }
    });

    // Sắp xếp ghế trong mỗi hàng theo số thứ tự
    Object.keys(groupedRows).forEach((row) => {
      groupedRows[row].sort((a, b) => {
        const numA = parseInt(a.code.match(/\d+$/)?.[0] || "0");
        const numB = parseInt(b.code.match(/\d+$/)?.[0] || "0");
        return numA - numB;
      });
    });

    // Sắp xếp ghế couple theo số thứ tự
    groupedCoupleSeats.sort((a, b) => {
      const numA = parseInt(a.code.match(/\d+$/)?.[0] || "0");
      const numB = parseInt(b.code.match(/\d+$/)?.[0] || "0");
      return numA - numB;
    });

    const vipAreaData = vipRowsRange.start
      ? {
          startRow: vipRowsRange.start,
          endRow: vipRowsRange.end,
          minCol: vipRowsRange.minCol,
          maxCol: vipRowsRange.maxCol,
        }
      : null;

    return {
      rows: groupedRows,
      coupleSeats: groupedCoupleSeats,
      vipArea: vipAreaData,
    };
  }, [seats]);

  const rowLetters = useMemo(() => Object.keys(rows).sort(), [rows]);

  // Sử dụng custom hook để observe VIP area
  const { containerRef, vipAreaBounds } = useVipAreaObserver(seats, vipArea);

  // Style cho VIP area overlay dựa trên bounds thực tế
  const getVipAreaStyle = () => {
    if (!vipAreaBounds) return { display: "none" };

    return {
      position: "absolute" as const,
      top: `${vipAreaBounds.y}px`,
      left: `${vipAreaBounds.x}px`,
      width: `${vipAreaBounds.width}px`,
      height: `${vipAreaBounds.height}px`,
      backgroundColor: "rgba(34, 197, 94, 0.08)",
      border: "2px solid #22c55e",
      borderRadius: "12px",
      pointerEvents: "none" as const,
      zIndex: 1,
      boxShadow: "0 0 15px rgba(34, 197, 94, 0.3)",
    };
  };

  return (
    <div className="w-full max-w-6xl mx-auto p-2 sm:p-4 bg-white dark:bg-gray-800 rounded-lg overflow-x-auto">
      {/* Responsive Container Wrapper */}
      <div className="min-w-[320px] max-w-full transform scale-80 sm:scale-95 md:scale-100 lg:scale-100 origin-top">
        {/* Theater Screen - Premium Cinema Design */}
        <div className="mb-8 sm:mb-12 flex flex-col items-center relative">
          {/* Main Screen Container */}
          <div className="w-full max-w-7xl relative">
            <div className="relative px-4 sm:px-8">
              {/* Screen Background Glow */}
              <div className="absolute inset-0 bg-gradient-radial from-blue-200/20 via-purple-200/10 to-transparent dark:from-blue-500/10 dark:via-purple-500/5 rounded-[60px] sm:rounded-[120px] blur-2xl sm:blur-3xl scale-110"></div>

              {/* Main Screen */}
              <div className="relative">
                {/* Screen Frame */}
                <div className="relative h-12 sm:h-16 md:h-20 lg:h-24 bg-gradient-to-b from-slate-800 via-slate-900 to-black dark:from-slate-200 dark:via-slate-300 dark:to-slate-400 rounded-t-[60px] sm:rounded-t-[120px] border-2 sm:border-4 border-slate-700 dark:border-slate-400 shadow-xl sm:shadow-2xl transform perspective-1000 mb-2 sm:mb-3">
                  {/* Screen Surface */}
                  <div className="absolute inset-2 sm:inset-3 bg-gradient-to-b from-slate-100 via-slate-50 to-slate-100 dark:from-slate-800 dark:via-slate-700 dark:to-slate-800 rounded-t-[40px] sm:rounded-t-[100px] overflow-hidden">
                    {/* Screen Content Simulation */}
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-900/20 via-purple-900/20 to-red-900/20 dark:from-blue-400/10 dark:via-purple-400/10 dark:to-red-400/10"></div>

                    {/* Screen Reflection */}
                    <div className="absolute top-0 left-1/4 right-1/4 h-1/2 bg-gradient-to-b from-white/40 to-transparent dark:from-white/20 rounded-t-[30px] sm:rounded-t-[80px]"></div>

                    {/* Scanning Line Effect */}
                    <div className="absolute inset-0 bg-gradient-to-b from-transparent via-cyan-300/20 to-transparent dark:via-cyan-400/10 animate-pulse"></div>
                  </div>

                  {/* Screen Border Lights */}
                  <div className="absolute -inset-1 bg-gradient-to-r from-amber-400/30 via-transparent to-amber-400/30 rounded-t-[65px] sm:rounded-t-[125px] blur-sm"></div>
                </div>

                {/* Left Speaker */}
                <div className="absolute top-1 sm:top-2 -left-8 sm:-left-12 md:-left-16 lg:-left-20">
                  <div className="w-8 h-10 sm:w-10 sm:h-12 md:w-12 md:h-16 lg:w-16 lg:h-20 bg-gradient-to-b from-slate-700 to-slate-900 dark:from-slate-300 dark:to-slate-500 rounded-lg shadow-xl border border-slate-600 dark:border-slate-400">
                    <div className="p-1 sm:p-2 h-full flex flex-col justify-center space-y-0.5 sm:space-y-1">
                      {Array.from({ length: 6 }).map((_, i) => (
                        <div
                          key={i}
                          className="h-0.5 bg-slate-500 dark:bg-slate-600 rounded-full opacity-80"
                        ></div>
                      ))}
                    </div>
                    <div className="absolute top-1 right-1 w-1 h-1 bg-green-400 rounded-full animate-pulse"></div>
                  </div>
                </div>

                {/* Right Speaker */}
                <div className="absolute top-1 sm:top-2 -right-8 sm:-right-12 md:-right-16 lg:-right-20">
                  <div className="w-8 h-10 sm:w-10 sm:h-12 md:w-12 md:h-16 lg:w-16 lg:h-20 bg-gradient-to-b from-slate-700 to-slate-900 dark:from-slate-300 dark:to-slate-500 rounded-lg shadow-xl border border-slate-600 dark:border-slate-400">
                    <div className="p-1 sm:p-2 h-full flex flex-col justify-center space-y-0.5 sm:space-y-1">
                      {Array.from({ length: 6 }).map((_, i) => (
                        <div
                          key={i}
                          className="h-0.5 bg-slate-500 dark:bg-slate-600 rounded-full opacity-80"
                        ></div>
                      ))}
                    </div>
                    <div className="absolute top-1 right-1 w-1 h-1 bg-green-400 rounded-full animate-pulse"></div>
                  </div>
                </div>

                {/* Curtains */}
                <div className="absolute top-0 -left-4 sm:-left-6 lg:-left-8 w-12 sm:w-16 lg:w-24 h-full">
                  <div className="h-full bg-gradient-to-r from-red-700 via-red-600 to-red-500 dark:from-red-900 dark:via-red-800 dark:to-red-700 rounded-r-xl sm:rounded-r-2xl shadow-xl sm:shadow-2xl transform -skew-y-1 relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-b from-red-400/20 via-transparent to-red-800/30"></div>
                    <div className="absolute inset-y-0 right-1 sm:right-2 w-0.5 sm:w-1 bg-red-800/50 dark:bg-red-600/50"></div>
                    <div className="absolute inset-y-0 right-3 sm:right-6 w-0.5 bg-red-800/30 dark:bg-red-600/30"></div>
                  </div>
                </div>

                <div className="absolute top-0 -right-4 sm:-right-6 lg:-right-8 w-12 sm:w-16 lg:w-24 h-full">
                  <div className="h-full bg-gradient-to-l from-red-700 via-red-600 to-red-500 dark:from-red-900 dark:via-red-800 dark:to-red-700 rounded-l-xl sm:rounded-l-2xl shadow-xl sm:shadow-2xl transform skew-y-1 relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-b from-red-400/20 via-transparent to-red-800/30"></div>
                    <div className="absolute inset-y-0 left-1 sm:left-2 w-0.5 sm:w-1 bg-red-800/50 dark:bg-red-600/50"></div>
                    <div className="absolute inset-y-0 left-3 sm:left-6 w-0.5 bg-red-800/30 dark:bg-red-600/30"></div>
                  </div>
                </div>
              </div>

              {/* Premium Screen Label */}
              <div className="text-center mt-1 sm:mt-2">
                <div className="relative inline-block">
                  <div className="absolute inset-0 bg-gradient-to-r from-amber-300 to-amber-400 rounded-full blur-lg opacity-30 scale-110"></div>
                  <div className="relative px-4 sm:px-6 lg:px-8 py-2 sm:py-3 bg-gradient-to-r from-slate-800 via-slate-700 to-slate-800 dark:from-slate-200 dark:via-slate-100 dark:to-slate-200 rounded-full border-2 border-amber-400 dark:border-amber-500 shadow-xl sm:shadow-2xl">
                    <div className="absolute left-1 sm:left-2 top-1/2 transform -translate-y-1/2">
                      <div className="flex space-x-0.5 sm:space-x-1">
                        <div className="w-0.5 sm:w-1 h-0.5 sm:h-1 bg-red-500 rounded-full animate-pulse"></div>
                        <div
                          className="w-0.5 sm:w-1 h-0.5 sm:h-1 bg-amber-500 rounded-full animate-pulse"
                          style={{ animationDelay: "0.2s" }}
                        ></div>
                        <div
                          className="w-0.5 sm:w-1 h-0.5 sm:h-1 bg-green-500 rounded-full animate-pulse"
                          style={{ animationDelay: "0.4s" }}
                        ></div>
                      </div>
                    </div>
                    <span className="text-amber-400 dark:text-amber-600 font-bold text-sm sm:text-lg md:text-xl lg:text-2xl tracking-[0.1em] sm:tracking-[0.2em] lg:tracking-[0.3em] drop-shadow-lg">
                      CINEMA SCREEN
                    </span>
                    <div className="absolute right-1 sm:right-2 top-1/2 transform -translate-y-1/2">
                      <div className="flex space-x-0.5 sm:space-x-1">
                        <div className="w-0.5 sm:w-1 h-0.5 sm:h-1 bg-green-500 rounded-full animate-pulse"></div>
                        <div
                          className="w-0.5 sm:w-1 h-0.5 sm:h-1 bg-amber-500 rounded-full animate-pulse"
                          style={{ animationDelay: "0.2s" }}
                        ></div>
                        <div
                          className="w-0.5 sm:w-1 h-0.5 sm:h-1 bg-red-500 rounded-full animate-pulse"
                          style={{ animationDelay: "0.4s" }}
                        ></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Ambient Lighting Effects */}
              <div className="absolute -top-6 sm:-top-8 lg:-top-12 left-1/2 transform -translate-x-1/2">
                <div className="w-24 sm:w-32 lg:w-48 h-6 sm:h-8 lg:h-12 bg-gradient-to-b from-amber-200/20 via-amber-100/10 to-transparent dark:from-amber-400/15 dark:via-amber-300/8 rounded-full blur-xl"></div>
              </div>
              <div className="absolute top-4 sm:top-6 lg:top-8 -left-12 sm:-left-16 lg:-left-24 w-6 sm:w-8 lg:w-12 h-12 sm:h-16 lg:h-24 bg-gradient-to-r from-blue-300/10 to-transparent dark:from-blue-400/8 rounded-full blur-2xl"></div>
              <div className="absolute top-4 sm:top-6 lg:top-8 -right-12 sm:-right-16 lg:-right-24 w-6 sm:w-8 lg:w-12 h-12 sm:h-16 lg:h-24 bg-gradient-to-l from-blue-300/10 to-transparent dark:from-blue-400/8 rounded-full blur-2xl"></div>
            </div>
          </div>
        </div>

        {/* Seats Grid */}
        <div
          ref={containerRef}
          className="space-y-1.5 sm:space-y-1.5 md:space-y-2 relative"
        >
          {/* VIP Area Overlay - Sử dụng bounds thực tế */}
          {vipArea && <div style={getVipAreaStyle()}></div>}

          {/* Lặp qua các hàng đã được nhóm */}
          {rowLetters.map((rowLetter) => {
            const seatsInRow = rows[rowLetter];
            // Xác định các hàng cần tách (A, B, C, D, E, F, G, H, I, J)
            const needAisle = [
              "A",
              "B",
              "C",
              "D",
              "E",
              "F",
              "G",
              "H",
              "I",
              "J",
            ].includes(rowLetter);
            return (
              <div key={rowLetter} className="relative z-10">
                <div className="flex items-center justify-center gap-1 sm:gap-0.5 md:gap-1">
                  <div className="w-5 sm:w-5 md:w-6 text-center text-gray-600 dark:text-gray-400 font-bold text-xs sm:text-xs">
                    {rowLetter}
                  </div>
                  {seatsInRow.map((seat, index) => {
                    let displayStatus: CleanSeat["status"] | "selected" =
                      seat.status;
                    if (selectedSeatIds.includes(seat.id)) {
                      displayStatus = "selected";
                    }
                    const seatNumber = parseInt(
                      seat.code.match(/\d+$/)?.[0] || `${index + 1}`
                    );

                    const isLeftAisle = needAisle && seatNumber === 3;
                    const isRightAisle =
                      needAisle &&
                      seatNumber === 11 &&
                      seatsInRow[index + 1] &&
                      parseInt(
                        seatsInRow[index + 1].code.match(/\d+$/)?.[0] || "0"
                      ) === 12;
                    return (
                      <React.Fragment key={seat.id}>
                        <div data-seat-type={seat.type} data-seat-id={seat.id}>
                          <Seat
                            id={seat.id}
                            code={seat.code}
                            type={seat.type}
                            status={displayStatus}
                            onSelect={onSelect}
                            isProblematic={problematicSeatIds.includes(seat.id)}
                            isSuggested={recommendedSeatIds.includes(seat.id)}
                            row={rowLetter}
                            seatNumber={seatNumber}
                          />
                        </div>
                        {isLeftAisle && (
                          <div className="w-12 sm:w-7 md:w-9 lg:w-11"></div>
                        )}
                        {isRightAisle && (
                          <div className="w-12 sm:w-7 md:w-9 lg:w-11"></div>
                        )}
                      </React.Fragment>
                    );
                  })}
                  <div className="w-5 sm:w-5 md:w-6 text-center text-gray-600 dark:text-gray-400 font-bold text-xs sm:text-xs">
                    {rowLetter}
                  </div>
                </div>
              </div>
            );
          })}

          {/* Couple Seats Row */}
          {coupleSeats.length > 0 && (
            <div className="mt-4 sm:mt-6 pt-1 sm:pt-2 border-t-2 border-gray-300 dark:border-gray-600">
              <div className="flex items-center justify-center gap-0.5 sm:gap-1 md:gap-1.5">
                <div className="w-4 sm:w-5 md:w-6 text-center text-gray-600 dark:text-gray-400 font-bold text-xs sm:text-xs">
                  K
                </div>
                <div className="flex gap-0.5 sm:gap-1 md:gap-1.5 justify-center">
                  {coupleSeats.map((seat, index) => {
                    let displayStatus: CleanSeat["status"] | "selected" =
                      seat.status;
                    if (selectedSeatIds.includes(seat.id)) {
                      displayStatus = "selected";
                    }

                    const seatNumber = parseInt(
                      seat.code.match(/\d+$/)?.[0] || `${index + 1}`
                    );

                    return (
                      <div
                        key={seat.id}
                        data-seat-type={seat.type}
                        data-seat-id={seat.id}
                      >
                        <Seat
                          id={seat.id}
                          code={seat.code}
                          type={seat.type}
                          status={displayStatus}
                          onSelect={onSelect}
                          isProblematic={problematicSeatIds.includes(seat.id)}
                          isSuggested={recommendedSeatIds.includes(seat.id)}
                          row="K"
                          seatNumber={seatNumber}
                        />
                      </div>
                    );
                  })}
                </div>
                <div className="w-4 sm:w-5 md:w-6 text-center text-gray-600 dark:text-gray-400 font-bold text-xs sm:text-xs">
                  K
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Enhanced Legend */}
        <div className="mt-6 sm:mt-8 p-3 sm:p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
          <h3 className="text-base sm:text-lg font-semibold text-gray-800 dark:text-gray-200 mb-3 sm:mb-4 text-center">
            Seat Legend
          </h3>

          <div className="mb-3 sm:mb-4">
            <h4 className="text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Seat Status:
            </h4>
            <div className="flex flex-wrap justify-center gap-2 sm:gap-4 md:gap-6 text-xs sm:text-sm">
              <div className="flex items-center gap-1 sm:gap-2">
                <div
                  className="w-3 h-3 sm:w-4 sm:h-4 rounded"
                  style={{
                    background: `linear-gradient(135deg, ${
                      isDarkMode ? "#374151" : "#f1f5f9"
                    }, ${isDarkMode ? "#1f2937" : "#e2e8f0"})`,
                    border: `2px solid ${isDarkMode ? "#4b5563" : "#cbd5e1"}`,
                    boxShadow: isDarkMode
                      ? "0 2px 8px rgba(0, 0, 0, 0.2)"
                      : "0 2px 8px rgba(0, 0, 0, 0.06)",
                  }}
                ></div>
                <span className="text-gray-700 dark:text-gray-300">
                  Available
                </span>
              </div>

              <div className="flex items-center gap-1 sm:gap-2">
                <div
                  className="w-3 h-3 sm:w-4 sm:h-4 rounded"
                  style={{
                    background: `linear-gradient(135deg, ${
                      isDarkMode ? "#ff4500" : "#f97316"
                    }, ${isDarkMode ? "#dc2626" : "#ea580c"})`,
                    border: `2px solid ${isDarkMode ? "#dc2626" : "#c2410c"}`,
                    boxShadow: isDarkMode
                      ? "0 4px 10px rgba(220, 38, 38, 0.4)"
                      : "0 4px 10px rgba(249, 115, 22, 0.3)",
                  }}
                ></div>
                <span className="text-gray-700 dark:text-gray-300">
                  Selected
                </span>
              </div>

              <div className="flex items-center gap-1 sm:gap-2">
                <div
                  className="relative w-3 h-3 sm:w-4 sm:h-4 rounded"
                  style={{
                    background: `linear-gradient(135deg, ${
                      isDarkMode ? "#4b5563" : "#6b7280"
                    }, ${isDarkMode ? "#374151" : "#4b5563"})`,
                    border: `2px solid ${isDarkMode ? "#1f2937" : "#374151"}`,
                    opacity: 0.7,
                  }}
                >
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span
                      className="text-white text-xs"
                      style={{ transform: "scaleX(0.8)" }}
                    >
                      ✕
                    </span>
                  </div>
                </div>
                <span className="text-gray-700 dark:text-gray-300">Booked</span>
              </div>
            </div>
          </div>

          <div>
            <h4 className="text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Seat Types:
            </h4>
            <div className="flex flex-wrap justify-center gap-2 sm:gap-4 md:gap-6 text-xs sm:text-sm">
              <div className="flex items-center gap-1 sm:gap-2">
                <div
                  className="w-3 h-3 sm:w-4 sm:h-4 rounded"
                  style={{
                    background: `linear-gradient(135deg, ${
                      isDarkMode ? "#374151" : "#f1f5f9"
                    }, ${isDarkMode ? "#1f2937" : "#e2e8f0"})`,
                    border: `2px solid ${isDarkMode ? "#4b5563" : "#cbd5e1"}`,
                  }}
                ></div>
                <span className="text-gray-700 dark:text-gray-300">
                  Standard Seat
                </span>
              </div>

              <div className="flex items-center gap-1 sm:gap-2">
                <div
                  className="w-3 h-3 sm:w-4 sm:h-4 rounded"
                  style={{
                    background: `linear-gradient(135deg, ${
                      isDarkMode ? "#fbbf24" : "#fbbf24"
                    }, ${isDarkMode ? "#f59e0b" : "#f59e0b"})`,
                    border: `2px solid ${isDarkMode ? "#f59e0b" : "#d97706"}`,
                  }}
                ></div>
                <span className="text-gray-700 dark:text-gray-300">
                  VIP Seat
                </span>
              </div>

              <div className="flex items-center gap-1 sm:gap-2">
                <div
                  className="w-6 h-3 sm:w-8 sm:h-4 rounded-lg flex items-center justify-center"
                  style={{
                    background: `linear-gradient(135deg, ${
                      isDarkMode ? "#be185d" : "#ec4899"
                    }, ${isDarkMode ? "#9d174d" : "#db2777"})`,
                    border: `2px solid ${isDarkMode ? "#831843" : "#be185d"}`,
                  }}
                >
                  <span className="text-white text-xs">♥</span>
                </div>
                <span className="text-gray-700 dark:text-gray-300">
                  Couple Seat
                </span>
              </div>

              <div className="flex items-center gap-1 sm:gap-2">
                <div
                  className="w-4 h-3 sm:w-6 sm:h-4 rounded border-2 border-green-500"
                  style={{
                    backgroundColor: "rgba(34, 197, 94, 0.15)",
                  }}
                ></div>
                <span className="text-gray-700 dark:text-gray-300">
                  VIP Area
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SeatBookingLayout;

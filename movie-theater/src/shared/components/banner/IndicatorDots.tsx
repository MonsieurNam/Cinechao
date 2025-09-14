// src/shared/components/banner/IndicatorDots.tsx
import * as React from "react";

interface IndicatorDotsProps {
  total: number;         // Tổng số dot
  activeIndex: number;   // Dot đang active (bắt đầu từ 0)
  className?: string;    // Nếu muốn custom css ngoài
}

export const IndicatorDots: React.FC<IndicatorDotsProps> = ({
  total,
  activeIndex,
  className = "",
}) => {
  return (
    <div
      className={
        "flex gap-3 items-center justify-center " +
        className
      }
    >
      {Array.from({ length: total }).map((_, idx) => (
        <span
          key={idx}
          className={
            idx === activeIndex
              ? "w-5 h-5 rounded-full border-2 border-orange-500 bg-orange-400 shadow transition-all duration-200"
              : "w-3.5 h-3.5 rounded-full border-2 border-orange-400 bg-transparent transition-all duration-200"
          }
        />
      ))}
    </div>
  );
};

// Gợi ý vị trí file: src/features/selling/components/SeatAreaClassic.tsx

import { Card } from "@/components/ui/card"; // Sử dụng Card từ hệ thống UI chung
import SeatBookingLayout from "@/features/shared/components/seat/SeatBookingLayout";
import type { Seat as SeatData } from "@/types"; // Import kiểu dữ liệu Seat từ file types/index.ts
import React from "react";

/**
 * Định nghĩa các props mà component này sẽ nhận.
 * Nó chỉ nhận dữ liệu và hàm callback, không chứa logic state.
 */
interface SeatAreaClassicProps {
  seats: SeatData[]; // Toàn bộ dữ liệu của sơ đồ ghế (CleanSeat[])
  selectedSeatIds: string[]; // Mảng các ID của ghế đang được chọn
  problematicSeatIds?: string[]; // (Tùy chọn) Mảng ID các ghế bị lỗi
  recommendedSeatIds?: string[]; // (Tùy chọn) Mảng ID các ghế được gợi ý
  onSeatSelect: (seatId: string) => void; // Hàm callback được gọi khi một ghế được click
}

/**
 * SeatAreaClassic là một component đóng gói toàn bộ khu vực chọn ghế
 * theo phong cách của Code 1. Nó bao gồm tiêu đề, sơ đồ ghế, màn hình,
 * và chú thích, tất cả được điều khiển bởi props.
 */
const SeatAreaClassic: React.FC<SeatAreaClassicProps> = ({
  seats,
  selectedSeatIds,
  problematicSeatIds = [], // Đảm bảo luôn là mảng rỗng nếu không có
  recommendedSeatIds = [], // Đảm bảo luôn là mảng rỗng nếu không có
  onSeatSelect,
}) => {
  return (
    // Sử dụng Card làm khung chứa, giữ nguyên style từ Code 1
    // Hoàn thiện các class Tailwind CSS bị thiếu
    <Card className="p-8 shadow-xl border-0 bg-white/80 backdrop-blur-sm dark:bg-gray-800/80 rounded-xl"> {/* Added rounded-xl */}
      <h2 className="text-2xl font-bold mb-6 text-center text-gray-800 dark:text-gray-100">
        Select Your Seats
      </h2>

      {/* 
        Truyền tất cả các props cần thiết xuống cho SeatBookingLayout.
        Component này bây giờ hoàn toàn được điều khiển từ bên ngoài.
      */}
      <SeatBookingLayout
        seats={seats}
        onSelect={onSeatSelect}
        selectedSeatIds={selectedSeatIds}
        problematicSeatIds={problematicSeatIds}
        recommendedSeatIds={recommendedSeatIds}
      />
    </Card>
  );
};

export default SeatAreaClassic;
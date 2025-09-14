// src/features/booking/SeatSelectionPage.tsx

import MiniLoadingOverlay from "@/components/ui/MiniLoadingOverlay";
import SeatBookingLayout from "@/features/shared/components/seat/SeatBookingLayout";
import type { Seat } from "@/types";
import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

// SỬA LẠI THÀNH DÒNG NÀY (nếu cần)
const getAuthToken = () => {
  return localStorage.getItem("token") || localStorage.getItem("accessToken");
};

// Interface cho API response (không đổi)
interface SeatFromAPI {
  seat_id: number;
  seat_code: string;
  seat_type_name: string;
  price: number;
  status: string;
}

/**
 * Chuyển đổi dữ liệu ghế từ API sang định dạng Seat dùng trong UI.
 * Bao gồm cả logic tính toán 'position'.
 */
const transformSeatData = (
  apiSeat: SeatFromAPI,
  allSeatsInRow: SeatFromAPI[]
): Seat => {
  // Chuyển đổi seat_type_name
  let seatType: "standard" | "vip" | "couple";
  switch (apiSeat.seat_type_name.toLowerCase()) {
    case "vip":
      seatType = "vip";
      break;
    case "couple":
      seatType = "couple";
      break;
    default:
      seatType = "standard";
  }

  // Chuyển đổi status - cập nhật để xử lý status từ ShowtimeSeat
  let seatStatus: "available" | "booked" | "held";
  switch (apiSeat.status.toLowerCase()) {
    case "hold":
    case "holded":
      seatStatus = "held";
      break;
    case "booked":
      seatStatus = "booked";
      break;
    default:
      seatStatus = "available";
  }

  let position: Seat["position"] = "normal";
  const seatNumber = parseInt(apiSeat.seat_code.match(/\d+$/)?.[0] || "0");

  if (allSeatsInRow.length > 0) {
    const rowSeatsSorted = [...allSeatsInRow].sort((a, b) => {
      const numA = parseInt(a.seat_code.match(/\d+$/)?.[0] || "0");
      const numB = parseInt(b.seat_code.match(/\d+$/)?.[0] || "0");
      return numA - numB;
    });
    const minSeatNum = parseInt(
      rowSeatsSorted[0].seat_code.match(/\d+$/)?.[0] || "0"
    );
    const maxSeatNum = parseInt(
      rowSeatsSorted[rowSeatsSorted.length - 1].seat_code.match(/\d+$/)?.[0] ||
        "0"
    );

    if (seatNumber === minSeatNum) position = "left-edge";
    if (seatNumber === maxSeatNum) position = "right-edge";
  }

  if (seatNumber === 3) position = "aisle-right";
  if (seatNumber === 4) position = "aisle-left";
  if (seatNumber === 11) position = "aisle-right";
  if (seatNumber === 12) position = "aisle-left";

  return {
    id: apiSeat.seat_id.toString(),
    seatId: apiSeat.seat_id,
    code: apiSeat.seat_code,
    type: seatType,
    status: seatStatus,
    price: apiSeat.price,
    position: position,
  };
};

// ===================== HOÀN THIỆN INTERFACE PROPS =====================
interface SeatSelectionPageProps {
  allSeats: Seat[]; // Nhận toàn bộ ghế để render
  selectedSeats: Seat[];
  onSeatSelect: (seat: Seat) => void;
  onSeatsFetched: (seats: Seat[]) => void; // Callback để gửi dữ liệu lên
  problematicSeatIds: string[];
  recommendedSeatIds: string[];
}
// ====================================================================

const SeatSelectionPage: React.FC<SeatSelectionPageProps> = ({
  allSeats, // Nhận từ props
  selectedSeats,
  onSeatSelect,
  onSeatsFetched,
  problematicSeatIds,
  recommendedSeatIds,
}) => {
  const { showtimeId } = useParams<{ showtimeId: string }>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // useEffect này chỉ còn nhiệm vụ fetch và đẩy dữ liệu lên
  useEffect(() => {
    // Flag để tránh setState trên component đã unmount
    let isMounted = true;

    const fetchSeats = async () => {
      if (!showtimeId) {
        if (isMounted) {
          setError("Showtime ID is required");
          setLoading(false);
        }
        return;
      }

      try {
        if (isMounted) setLoading(true);

        const token = getAuthToken();
        const headers: HeadersInit = { "Content-Type": "application/json" };
        if (token) {
          headers["Authorization"] = `Bearer ${token}`;
        }

        const response = await fetch(
          `http://localhost:8080/api/booking/showtimes/${showtimeId}/seats`,
          { method: "GET", headers }
        );

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();

        if (isMounted) {
          if (data.success) {
            const rawApiSeats = data.data;
            const seatsByRow: { [key: string]: SeatFromAPI[] } = {};
            rawApiSeats.forEach((seat: SeatFromAPI) => {
              const rowKey = seat.seat_code.charAt(0);
              if (!seatsByRow[rowKey]) seatsByRow[rowKey] = [];
              seatsByRow[rowKey].push(seat);
            });

            const transformedSeats = rawApiSeats.map((apiSeat: SeatFromAPI) => {
              const rowKey = apiSeat.seat_code.charAt(0);
              return transformSeatData(apiSeat, seatsByRow[rowKey] || []);
            });

            // Gửi dữ liệu đã được xử lý lên component cha
            onSeatsFetched(transformedSeats);
          } else {
            setError("Failed to load seats data");
          }
        }
      } catch (err: unknown) {
        if (isMounted) {
          console.error("Error fetching seats:", err);
          if (
            err &&
            typeof err === "object" &&
            "response" in err &&
            err.response &&
            typeof err.response === "object" &&
            "status" in err.response &&
            err.response.status === 401
          ) {
            setError("Unauthorized - Please login again");
            // Save current booking URL to localStorage for redirect after login
            const currentUrl =
              window.location.pathname + window.location.search;
            localStorage.setItem("redirectAfterLogin", currentUrl);
            // Redirect to login if unauthorized
            window.location.href = "/login";
            return;
          }
          setError("Error loading seats data");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchSeats();

    return () => {
      isMounted = false; // Cleanup function
    };
  }, [showtimeId, onSeatsFetched]);

  const handleSeatSelect = (seatId: string) => {
    // Tìm ghế trong danh sách `allSeats` được truyền từ props
    const seat = allSeats.find((s) => s.id === seatId);
    // Chỉ cho phép chọn ghế available
    if (seat && seat.status === "available") {
      onSeatSelect(seat);
    }
  };

  const selectedSeatIds = selectedSeats.map((seat) => seat.id);

  // Nếu `allSeats` chưa có dữ liệu (đang fetch), hiển thị loading
  if (loading || allSeats.length === 0) {
    return (
      <div className="relative bg-white dark:bg-gray-800 rounded-lg shadow-md p-3 sm:p-4 md:p-6 min-h-[300px] sm:min-h-[400px] border border-gray-200 dark:border-gray-700">
        <MiniLoadingOverlay show={true} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-3 sm:p-4 md:p-6 border border-gray-200 dark:border-gray-700">
        <div className="text-center py-6 sm:py-8">
          <div className="text-red-500 text-base sm:text-lg mb-2">Error</div>
          <div className="text-gray-600 dark:text-gray-400 text-sm sm:text-base">
            {error}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-3 sm:p-4 md:p-6 border border-gray-200 dark:border-gray-700">
      <SeatBookingLayout
        seats={allSeats} // Render toàn bộ ghế từ props
        selectedSeatIds={selectedSeatIds}
        onSelect={handleSeatSelect}
        // ===================== TRUYỀN PROPS XUỐNG LAYOUT =====================
        problematicSeatIds={problematicSeatIds}
        recommendedSeatIds={recommendedSeatIds}
        // ====================================================================
      />
    </div>
  );
};

export default SeatSelectionPage;

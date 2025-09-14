// src\features\shared\components\seat\index.ts
export { default as Seat } from "./Seat";
export { default as SeatBookingInfo } from "./SeatBookingInfo";
export { default as SeatBookingLayout } from "./SeatBookingLayout";
export { default as SeatPageTest } from "./SeatPageTest";

// Types
export type { SeatBookingLayoutProps } from "./SeatBookingLayout";

// Hooks
export { useBookingFlow } from "../../hooks/useBookingFlow";
export type {
  BookingFlowState,
  UseBookingFlowReturn,
} from "../../hooks/useBookingFlow";
export { useSeatBooking } from "../../hooks/useSeatBooking";

export type {
  SeatPricing,
  SelectedSeat,
  UseSeatBookingReturn,
} from "../../hooks/useSeatBooking";

// Utils
export {
  generateDefaultSeats,
  generateRandomBookedSeats,
  getSeatInfo,
} from "../../utils/seatGenerator";

// Dùng chung cho cả customer và employee
export interface ApiSeat {
  seat_id: number;
  seat_code: string;
  seat_type_name: string;
  price: number;
  status: string;
}

import type { Seat } from "@/types";

export function mapSeatsFromApi(apiSeats: ApiSeat[]): Seat[] {
  const filtered = apiSeats.filter(
    (s) =>
      s &&
      typeof s.seat_code === "string" &&
      typeof s.seat_type_name === "string" &&
      typeof s.status === "string" &&
      typeof s.price !== "undefined"
  );
  if (filtered.length !== apiSeats.length) {
    console.warn(
      "Some seats are missing required fields and were skipped.",
      apiSeats.filter(
        (s) =>
          !s ||
          typeof s.seat_code !== "string" ||
          typeof s.seat_type_name !== "string" ||
          typeof s.status !== "string" ||
          typeof s.price === "undefined"
      )
    );
  }
  return filtered.map((s) => {
    let type: "standard" | "vip" | "couple" = "standard";
    const t = s.seat_type_name.toLowerCase();
    if (t === "vip") type = "vip";
    else if (t === "couple") type = "couple";
    // Map status về đúng 3 giá trị layout yêu cầu
    let status: "available" | "booked" | "held" = "available";
    if (s.status === "booked" || s.status === "held") status = s.status;
    // Nếu backend trả về status khác, mặc định là available
    return {
      id: s.seat_code,
      code: s.seat_code,
      seatId: s.seat_id,
      type,
      status,
      price: s.price,
      // position: undefined, // Không trả về 'standard', để undefined hoặc đúng type nếu có logic xác định
    };
  });
}

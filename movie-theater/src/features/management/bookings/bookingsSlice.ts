// src/features/management/bookings/bookingsSlice.ts
import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { Booking } from "../../../types";
import { mockBookings as initialMockBookings } from "../../../utils/mockData";

interface BookingsState {
  bookings: Booking[];
}

const initialState: BookingsState = {
  bookings: initialMockBookings,
};

const bookingsSlice = createSlice({
  name: "bookings",
  initialState,
  reducers: {
    // Action để thêm một booking mới
    addBooking: (state, action: PayloadAction<Booking>) => {
      // ---- Set trạng thái ban đầu là 'Pending Print' ----
      // Tạo một object booking mới với trạng thái 'Pending Print'
      const newBookingWithStatus: Booking = {
        ...action.payload, // Giữ các thông tin khác từ payload
        status: "Pending", // Thiết lập trạng thái ban đầu
      };
      state.bookings.push(newBookingWithStatus);
      // ---- Kết thúc set trạng thái ----
    },
    // Action để cập nhật trạng thái của một booking
    updateBookingStatus: (
      state,
      action: PayloadAction<{ bookingId: string; status: Booking["status"] }>
    ) => {
      const booking = state.bookings.find(
        (b) => b.id === action.payload.bookingId
      );
      if (booking) {
        booking.status = action.payload.status;
      }
    },
    // ---- Thêm action mới markBookingAsPrinted ----
    markBookingAsPrinted: (state, action: PayloadAction<string>) => {
      // Payload là bookingId
      const booking = state.bookings.find((b) => b.id === action.payload);
      // Chỉ cập nhật nếu trạng thái hiện tại là 'Pending'
      if (booking && booking.status === "Pending") {
        booking.status = "Confirmed"; // Chuyển trạng thái sang Confirmed
      }
    },
    // ---- Kết thúc thêm action ----
    // setBookings action (commented out)
  },
});

// Export action markBookingAsPrinted
export const { addBooking, updateBookingStatus, markBookingAsPrinted } =
  bookingsSlice.actions;
export default bookingsSlice.reducer;

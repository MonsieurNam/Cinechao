import axiosInstance from "@/services/api/axiosInstance";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { isAxiosError } from "axios";

// Kiểu dữ liệu cho seat
export interface Seat {
  seat_id: number;
  seat_code: string;
  seat_type_name: string;
  price: number;
  status: string;
}

// Kiểu dữ liệu cho showtime info truyền từ URL
export interface ShowtimeInfo {
  movieId: string;
  movieNameEnglish: string;
  genres: string;
  movieShowtimeId: string;
  startTime: string;
  endTime: string;
}

interface SeatSelectionState {
  seats: Seat[];
  loading: boolean;
  error: string | null;
  showtimeInfo: ShowtimeInfo | null;
  selectedSeatIds: string[]; // Thêm selectedSeatIds vào state
}

const initialState: SeatSelectionState = {
  seats: [],
  loading: false,
  error: null,
  showtimeInfo: null,
  selectedSeatIds: [], // Khởi tạo rỗng
};

// Async thunk fetch seats by movieShowtimeId
export const fetchSeatsByShowtime = createAsyncThunk(
  "seatSelection/fetchSeatsByShowtime",
  async (movieShowtimeId: string, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get(
        `/booking/showtimes/${movieShowtimeId}/seats`
      );
      console.log("SEAT RESPONSE", response.data);
      if (response.data && Array.isArray(response.data.data)) {
        return response.data.data;
      }
      if (Array.isArray(response.data)) {
        return response.data;
      }
      return rejectWithValue("Invalid seat data from server");
    } catch (err: unknown) {
      if (isAxiosError(err)) {
        return rejectWithValue(
          err.response?.data?.message || "Failed to fetch seats"
        );
      }
      return rejectWithValue("Failed to fetch seats");
    }
  }
);

const seatSelectionSlice = createSlice({
  name: "seatSelection",
  initialState,
  reducers: {
    setShowtimeInfo: (state, action) => {
      state.showtimeInfo = action.payload;
    },
    clearSeatSelection: (state) => {
      state.seats = [];
      state.error = null;
      state.loading = false;
      state.showtimeInfo = null;
      state.selectedSeatIds = [];
    },
    toggleSelectSeat: (state, action) => {
      const seatId = action.payload;
      if (state.selectedSeatIds.includes(seatId)) {
        state.selectedSeatIds = state.selectedSeatIds.filter(
          (id) => id !== seatId
        );
      } else {
        state.selectedSeatIds.push(seatId);
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSeatsByShowtime.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSeatsByShowtime.fulfilled, (state, action) => {
        state.loading = false;
        state.seats = action.payload;
        state.error = null;
      })
      .addCase(fetchSeatsByShowtime.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { setShowtimeInfo, clearSeatSelection, toggleSelectSeat } =
  seatSelectionSlice.actions;
export default seatSelectionSlice.reducer;

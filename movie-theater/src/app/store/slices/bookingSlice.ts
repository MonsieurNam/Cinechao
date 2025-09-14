// src\app\store\slices\bookingSlice.ts
import {
  bookingService,
  type Booking,
  type BookingFilters,
  type CreateBookingRequest,
} from "@/services/booking";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

// Async thunks
export const fetchBookings = createAsyncThunk(
  "booking/fetchBookings",
  async ({ filters }: { filters?: BookingFilters } = {}, { rejectWithValue }) => {
    try {
      const response = await bookingService.getBookings(filters);
      if (response.success) {
        return response.data;
      } else {
        return rejectWithValue(response.error || "Failed to fetch bookings");
      }
    } catch {
      return rejectWithValue("Network error");
    }
  }
);

export const fetchMyBookings = createAsyncThunk(
  "booking/fetchMyBookings",
  async ({ filters }: { filters?: BookingFilters } = {}, { rejectWithValue }) => {
    try {
      const response = await bookingService.getMyBookings(filters);
      if (response.success) {
        return response.data;
      } else {
        return rejectWithValue(response.error || "Failed to fetch my bookings");
      }
    } catch {
      return rejectWithValue("Network error");
    }
  }
);

export const createBooking = createAsyncThunk(
  "booking/createBooking",
  async (bookingData: CreateBookingRequest, { rejectWithValue }) => {
    try {
      const response = await bookingService.createBooking(bookingData);
      if (response.success) {
        return response.data;
      } else {
        return rejectWithValue(response.error || "Failed to create booking");
      }
    } catch {
      return rejectWithValue("Network error");
    }
  }
);

export const cancelBooking = createAsyncThunk(
  "booking/cancelBooking",
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await bookingService.cancelBooking(id);
      if (response.success) {
        return id;
      } else {
        return rejectWithValue(response.error || "Failed to cancel booking");
      }
    } catch {
      return rejectWithValue("Network error");
    }
  }
);

// Initial state
interface BookingState {
  bookings: Booking[];
  myBookings: Booking[];
  currentBooking: Booking | null;
  loading: boolean;
  error: string | null;
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  } | null;
}

const initialState: BookingState = {
  bookings: [],
  myBookings: [],
  currentBooking: null,
  loading: false,
  error: null,
  pagination: null,
};

// Slice
const bookingSlice = createSlice({
  name: "booking",
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearCurrentBooking: (state) => {
      state.currentBooking = null;
    },
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
  },
  extraReducers: (builder) => {
    // Fetch bookings
    builder
      .addCase(fetchBookings.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchBookings.fulfilled, (state, action) => {
        state.loading = false;
        state.bookings = action.payload;
        state.pagination = null;
        state.error = null;
      })
      .addCase(fetchBookings.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Fetch my bookings
    builder
      .addCase(fetchMyBookings.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMyBookings.fulfilled, (state, action) => {
        state.loading = false;
        state.myBookings = action.payload;
        state.pagination = null;
        state.error = null;
      })
      .addCase(fetchMyBookings.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Create booking
    builder
      .addCase(createBooking.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createBooking.fulfilled, (state, action) => {
        state.loading = false;
        state.myBookings.push(action.payload);
        state.currentBooking = action.payload;
        state.error = null;
      })
      .addCase(createBooking.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Cancel booking
    builder
      .addCase(cancelBooking.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(cancelBooking.fulfilled, (state, action) => {
        state.loading = false;
        state.myBookings = state.myBookings.filter(
          (booking) => booking.id !== action.payload
        );
        if (state.currentBooking?.id === action.payload) {
          state.currentBooking = null;
        }
        state.error = null;
      })
      .addCase(cancelBooking.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearError, clearCurrentBooking, setLoading } =
  bookingSlice.actions;
export default bookingSlice.reducer;

import {
  showtimeService,
  type AddShowtimeRequest,
  type CinemaRoom,
  type MovieShowtime,
  type Showtime,
  type ShowtimeData,
} from "@/services/showtime";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";

// Async thunks
export const fetchShowtimes = createAsyncThunk(
  "showtime/fetchShowtimes",
  async (_, { rejectWithValue }) => {
    try {
      const response = await showtimeService.getShowtimes();
      if (response.success) {
        return response.data;
      } else {
        return rejectWithValue(response.error || "Failed to fetch showtimes");
      }
    } catch {
      return rejectWithValue("Network error");
    }
  }
);

export const fetchShowtimesByMovie = createAsyncThunk(
  "showtime/fetchShowtimesByMovie",
  async (movieId: string | number, { rejectWithValue }) => {
    try {
      const data = await showtimeService.getShowtimesByMovieAdmin(
        String(movieId)
      );
      return data;
    } catch (error: unknown) {
      let message = "Failed to fetch showtimes";
      if (axios.isAxiosError(error)) {
        message =
          error.response?.data?.message ||
          error.response?.data?.error ||
          error.message ||
          message;
      } else if (error instanceof Error) {
        message = error.message;
      }
      return rejectWithValue(message);
    }
  }
);

export const fetchCinemaRooms = createAsyncThunk(
  "showtime/fetchCinemaRooms",
  async (_, { rejectWithValue }) => {
    try {
      const data = await showtimeService.getCinemaRooms();
      return data;
    } catch (error: unknown) {
      let message = "Lỗi không xác định";
      if (axios.isAxiosError(error)) {
        message =
          error.response?.data?.message ||
          error.response?.data?.error ||
          error.message ||
          message;
      } else if (error instanceof Error) {
        message = error.message;
      }
      return rejectWithValue(message);
    }
  }
);

export const addShowtimes = createAsyncThunk(
  "showtime/addShowtimes",
  async (data: AddShowtimeRequest, { rejectWithValue }) => {
    try {
      const response = await showtimeService.addShowtimes(data);
      return response;
    } catch (error: unknown) {
      let message = "Lỗi không xác định";
      if (axios.isAxiosError(error)) {
        message =
          error.response?.data?.message ||
          error.response?.data?.error ||
          error.message ||
          message;
      } else if (error instanceof Error) {
        message = error.message;
      }
      return rejectWithValue(message);
    }
  }
);

// Initial state
interface ShowtimeState {
  showtimes: Showtime[];
  loading: boolean;
  error: string | null;
  cinemaRooms: CinemaRoom[];
  addShowtimesLoading: boolean;
  addShowtimesError: string | null;
  addShowtimesSuccess: boolean;
  addShowtimesResponse: Array<{
    success: boolean;
    error?: string;
    input?: ShowtimeData;
  }> | null;
  showtimesByMovie: MovieShowtime[];
  showtimesByMovieLoading: boolean;
  showtimesByMovieError: string | null;
}

const initialState: ShowtimeState = {
  showtimes: [],
  loading: false,
  error: null,
  cinemaRooms: [],
  addShowtimesLoading: false,
  addShowtimesError: null,
  addShowtimesSuccess: false,
  addShowtimesResponse: null,
  showtimesByMovie: [],
  showtimesByMovieLoading: false,
  showtimesByMovieError: null,
};

// Slice
const showtimeSlice = createSlice({
  name: "showtime",
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    clearAddShowtimesState: (state) => {
      state.addShowtimesLoading = false;
      state.addShowtimesError = null;
      state.addShowtimesSuccess = false;
      state.addShowtimesResponse = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchShowtimes.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchShowtimes.fulfilled, (state, action) => {
        state.loading = false;
        state.showtimes = action.payload;
        state.error = null;
      })
      .addCase(fetchShowtimes.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchShowtimesByMovie.pending, (state) => {
        state.showtimesByMovieLoading = true;
        state.showtimesByMovieError = null;
      })
      .addCase(fetchShowtimesByMovie.fulfilled, (state, action) => {
        state.showtimesByMovieLoading = false;
        state.showtimesByMovie = Array.isArray(action.payload)
          ? action.payload
          : [];
        state.error = null;
      })
      .addCase(fetchShowtimesByMovie.rejected, (state, action) => {
        state.showtimesByMovieLoading = false;
        state.showtimesByMovieError = action.payload as string;
      })
      .addCase(fetchCinemaRooms.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCinemaRooms.fulfilled, (state, action) => {
        state.loading = false;
        state.cinemaRooms = action.payload;
      })
      .addCase(fetchCinemaRooms.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(addShowtimes.pending, (state) => {
        state.addShowtimesLoading = true;
        state.addShowtimesError = null;
        state.addShowtimesSuccess = false;
        state.addShowtimesResponse = null;
      })
      .addCase(addShowtimes.fulfilled, (state, action) => {
        state.addShowtimesLoading = false;
        // Kiểm tra nếu response có data là array và có ít nhất 1 item failed
        if (action.payload?.data && Array.isArray(action.payload.data)) {
          const failedShowtimes = action.payload.data.filter(
            (item: {
              success: boolean;
              error?: string;
              input?: ShowtimeData;
            }) => !item.success
          );
          if (failedShowtimes.length > 0) {
            // Có showtime bị lỗi
            state.addShowtimesError = "Some showtimes could not be added";
            state.addShowtimesResponse = action.payload.data;
            state.addShowtimesSuccess = false;
          } else {
            // Tất cả showtime thành công
            state.addShowtimesSuccess = true;
            state.addShowtimesResponse = null;
          }
        } else {
          // Response không đúng format, coi như thành công
          state.addShowtimesSuccess = true;
          state.addShowtimesResponse = null;
        }
      })
      .addCase(addShowtimes.rejected, (state, action) => {
        state.addShowtimesLoading = false;
        state.addShowtimesError = action.payload as string;
        state.addShowtimesResponse = null;
      });
  },
});

export const { clearError, setLoading, clearAddShowtimesState } =
  showtimeSlice.actions;
export default showtimeSlice.reducer;

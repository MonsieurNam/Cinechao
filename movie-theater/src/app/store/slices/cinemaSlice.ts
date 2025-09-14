import { cinemaService, type CinemaRoom } from "@/services/cinema";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

// Async thunks
export const fetchCinemaRooms = createAsyncThunk(
  "cinema/fetchCinemaRooms",
  async (_, { rejectWithValue }) => {
    try {
      const response = await cinemaService.getCinemaRooms();
      if (response.success) {
        return response.data;
      } else {
        return rejectWithValue(
          response.error || "Failed to fetch cinema rooms"
        );
      }
    } catch {
      return rejectWithValue("Network error");
    }
  }
);

// Initial state
interface CinemaState {
  rooms: CinemaRoom[];
  loading: boolean;
  error: string | null;
}

const initialState: CinemaState = {
  rooms: [],
  loading: false,
  error: null,
};

// Slice
const cinemaSlice = createSlice({
  name: "cinema",
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCinemaRooms.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCinemaRooms.fulfilled, (state, action) => {
        state.loading = false;
        state.rooms = action.payload.data;
        state.error = null;
      })
      .addCase(fetchCinemaRooms.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearError, setLoading } = cinemaSlice.actions;
export default cinemaSlice.reducer;

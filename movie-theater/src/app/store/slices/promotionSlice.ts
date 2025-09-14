import { promotionService, type Promotion } from "@/services/promotion";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

// Async thunks
export const fetchPromotions = createAsyncThunk(
  "promotion/fetchPromotions",
  async (_, { rejectWithValue }) => {
    try {
      const response = await promotionService.getPromotions();
      if (response.success) {
        return response.data;
      } else {
        return rejectWithValue(response.error || "Failed to fetch promotions");
      }
    } catch {
      return rejectWithValue("Network error");
    }
  }
);

// Initial state
interface PromotionState {
  promotions: Promotion[];
  loading: boolean;
  error: string | null;
}

const initialState: PromotionState = {
  promotions: [],
  loading: false,
  error: null,
};

// Slice
const promotionSlice = createSlice({
  name: "promotion",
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
      .addCase(fetchPromotions.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPromotions.fulfilled, (state, action) => {
        state.loading = false;
        state.promotions = action.payload.data;
        state.error = null;
      })
      .addCase(fetchPromotions.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearError, setLoading } = promotionSlice.actions;
export default promotionSlice.reducer;

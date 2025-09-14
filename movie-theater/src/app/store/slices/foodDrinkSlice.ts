import { foodDrinkService, type FoodDrink } from "@/services/food-drink";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

// Async thunks
export const fetchFoodDrinks = createAsyncThunk(
  "foodDrink/fetchFoodDrinks",
  async (_, { rejectWithValue }) => {
    try {
      const response = await foodDrinkService.getFoodDrinks();
      if (response.success) {
        return response.data;
      } else {
        return rejectWithValue(response.error || "Failed to fetch food drinks");
      }
    } catch {
      return rejectWithValue("Network error");
    }
  }
);

// Initial state
interface FoodDrinkState {
  items: FoodDrink[];
  loading: boolean;
  error: string | null;
}

const initialState: FoodDrinkState = {
  items: [],
  loading: false,
  error: null,
};

// Slice
const foodDrinkSlice = createSlice({
  name: "foodDrink",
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
      .addCase(fetchFoodDrinks.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchFoodDrinks.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.data;
        state.error = null;
      })
      .addCase(fetchFoodDrinks.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearError, setLoading } = foodDrinkSlice.actions;
export default foodDrinkSlice.reducer;

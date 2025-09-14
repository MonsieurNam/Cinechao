// src\app\store\index.ts

import seatSelectionReducer from "@/features/booking/seatSelectionSlice";
// import bookingsReducer from "@/features/management/bookings/bookingsSlice";
import sellingReducer from "@/features/selling/sellingSlice";
import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./slices/authSlice";
import bookingReducer from "./slices/bookingSlice";
import cinemaReducer from "./slices/cinemaSlice";
import foodDrinkReducer from "./slices/foodDrinkSlice";
import movieReducer from "./slices/movieSlice";
import promotionReducer from "./slices/promotionSlice";
import showtimeReducer from "./slices/showtimeSlice";
import userReducer from "./slices/userSlice";
import invoicesReducer from "@/features/management/bookings/invoicesSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    movie: movieReducer,
    booking: bookingReducer,
    showtime: showtimeReducer,
    user: userReducer,
    cinema: cinemaReducer,
    foodDrink: foodDrinkReducer,
    promotion: promotionReducer,
    selling: sellingReducer,
    // bookings: bookingsReducer,
    seatSelection: seatSelectionReducer,
    invoices: invoicesReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ["persist/PERSIST"],
      },
    }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

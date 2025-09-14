import type { AppDispatch, RootState } from "@/app/store/index";
import {
  useDispatch,
  useSelector,
  type TypedUseSelectorHook,
} from "react-redux";

// Typed hooks
export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;

// Auth hooks
export const useAuth = () => {
  return useAppSelector((state) => state.auth);
};

export const useUser = () => {
  return useAppSelector((state) => state.auth.user);
};

export const useIsAuthenticated = () => {
  return useAppSelector((state) => state.auth.isAuthenticated);
};

// Movie hooks
export const useMovies = () => {
  return useAppSelector((state) => state.movie);
};

export const useNowShowing = () => {
  return useAppSelector((state) => state.movie.nowShowing);
};

export const useComingSoon = () => {
  return useAppSelector((state) => state.movie.comingSoon);
};

// Booking hooks
export const useBookings = () => {
  return useAppSelector((state) => state.booking);
};

export const useMyBookings = () => {
  return useAppSelector((state) => state.booking.myBookings);
};

// Showtime hooks
export const useShowtimes = () => {
  return useAppSelector((state) => state.showtime);
};

// User management hooks
export const useUsers = () => {
  return useAppSelector((state) => state.user);
};

// Cinema hooks
export const useCinemaRooms = () => {
  return useAppSelector((state) => state.cinema);
};

// Food & Drink hooks
export const useFoodDrinks = () => {
  return useAppSelector((state) => state.foodDrink);
};

// Promotion hooks
export const usePromotions = () => {
  return useAppSelector((state) => state.promotion);
};

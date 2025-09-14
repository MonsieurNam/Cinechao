// Booking data interfaces
export interface SelectedSeat {
  id: string;
  type: "standard" | "vip" | "couple";
  price: number;
}

export interface SelectedCombo {
  id: string;
  name: string;
  price: number;
  quantity: number;
  items: string[];
  icon: string;
}

export interface BookingData {
  movieId: string;
  selectedSeats: SelectedSeat[];
  selectedCombos: SelectedCombo[];
  totalSeatPrice: number;
  totalComboPrice: number;
  timestamp: string;
}

// Local storage keys
const BOOKING_DATA_KEY = "cinechao_booking_data";

// Default booking data
const getDefaultBookingData = (): BookingData => ({
  movieId: "",
  selectedSeats: [],
  selectedCombos: [],
  totalSeatPrice: 0,
  totalComboPrice: 0,
  timestamp: new Date().toISOString(),
});

// Get booking data from localStorage
export const getBookingData = (): BookingData => {
  try {
    const saved = localStorage.getItem(BOOKING_DATA_KEY);
    if (saved) {
      return JSON.parse(saved);
    }
  } catch (error) {
    console.error("Error loading booking data:", error);
  }
  return getDefaultBookingData();
};

// Save booking data to localStorage
export const saveBookingData = (data: BookingData): void => {
  try {
    localStorage.setItem(BOOKING_DATA_KEY, JSON.stringify(data));
  } catch (error) {
    console.error("Error saving booking data:", error);
  }
};

// Update seats in booking data
export const updateBookingSeats = (
  movieId: string,
  seats: SelectedSeat[]
): void => {
  const bookingData = getBookingData();
  bookingData.movieId = movieId;
  bookingData.selectedSeats = seats;
  bookingData.totalSeatPrice = seats.reduce(
    (total, seat) => total + seat.price,
    0
  );
  bookingData.timestamp = new Date().toISOString();
  saveBookingData(bookingData);
};

// Update combos in booking data
export const updateBookingCombos = (combos: SelectedCombo[]): void => {
  const bookingData = getBookingData();
  bookingData.selectedCombos = combos;
  bookingData.totalComboPrice = combos.reduce(
    (total, combo) => total + combo.price * combo.quantity,
    0
  );
  bookingData.timestamp = new Date().toISOString();
  saveBookingData(bookingData);
};

// Clear booking data (for new booking)
export const clearBookingData = (): void => {
  localStorage.removeItem(BOOKING_DATA_KEY);
};

// Format currency helper
export const formatBookingCurrency = (amount: number): string => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
  }).format(amount);
};

// Seat prices configuration - updated to match seat component system
export const SEAT_PRICES = {
  standard: 20, // $20
  vip: 22, // $22
  couple: 38, // $38
  // Legacy support
  regular: 20, // Map old 'regular' to 'standard'
};

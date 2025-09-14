import {
  formatBookingCurrency,
  getBookingData,
  updateBookingCombos,
  updateBookingSeats,
  type SelectedSeat as BookingSelectedSeat,
  type SelectedCombo,
} from "@/utils/bookingUtils";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import type { Seat } from "../components/seat/SeatBookingLayout";
import { useSeatBooking, type SelectedSeat } from "./useSeatBooking";

// Extended booking state for full flow
export interface BookingFlowState {
  movieId: string | null;
  step: "seats" | "snacks" | "payment" | "confirmation";
  // Seat data
  selectedSeats: SelectedSeat[];
  totalSeats: number;
  seatPrice: number;
  // Snack data (for future implementation)
  selectedCombos: SelectedCombo[];
  comboPrice: number;
  // Totals
  totalPrice: number;
  // UI state
  isLoading: boolean;
}

export interface UseBookingFlowReturn {
  // State
  bookingState: BookingFlowState;

  // Seat management
  seats: Seat[];
  onSeatSelect: (seatId: string) => void;
  clearSeatSelection: () => void;

  // Navigation
  setCurrentStep: (step: BookingFlowState["step"]) => void;
  canContinue: boolean;

  // Persistence
  saveBookingData: () => void;
  loadBookingData: (movieId: string) => void;
  clearBookingData: () => void;

  // Utilities
  formatPrice: (amount: number) => string;
}

interface UseBookingFlowOptions {
  movieId?: string;
  initialStep?: BookingFlowState["step"];
  bookedSeats?: string[];
}

export const useBookingFlow = (
  options: UseBookingFlowOptions = {}
): UseBookingFlowReturn => {
  const { movieId, initialStep = "seats", bookedSeats = [] } = options;

  // Internal state
  const [currentStep, setCurrentStep] =
    useState<BookingFlowState["step"]>(initialStep);
  const [selectedCombos, setSelectedCombos] = useState<SelectedCombo[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Use seat booking hook
  const {
    seats,
    selectedSeats,
    totalPrice: seatPrice,
    totalSeats,
    onSeatSelect: handleSeatSelect,
    clearSelection: clearSeatSelection,
  } = useSeatBooking({
    bookedSeats,
    onSelectionChange: (seats) => {
      // Auto-save when seat selection changes
      if (movieId && seats.length > 0) {
        const bookingSeats: BookingSelectedSeat[] = seats.map((seat) => ({
          id: seat.id,
          type: seat.type === "normal" ? "standard" : seat.type,
          price: seat.price,
        }));
        updateBookingSeats(movieId, bookingSeats);
      }
    },
  });

  // Calculate combo price
  const comboPrice = useMemo(() => {
    return selectedCombos.reduce(
      (total, combo) => total + combo.price * combo.quantity,
      0
    );
  }, [selectedCombos]);

  // Calculate total price
  const totalPrice = useMemo(() => {
    return seatPrice + comboPrice;
  }, [seatPrice, comboPrice]);

  // Determine if user can continue to next step
  const canContinue = useMemo(() => {
    switch (currentStep) {
      case "seats":
        return totalSeats > 0;
      case "snacks":
        return true; // Can continue with or without snacks
      case "payment":
        return totalSeats > 0; // Must have seats to complete payment
      case "confirmation":
        return false; // Final step
      default:
        return false;
    }
  }, [currentStep, totalSeats]);

  // Booking flow state
  const bookingState: BookingFlowState = useMemo(
    () => ({
      movieId: movieId || null,
      step: currentStep,
      selectedSeats,
      totalSeats,
      seatPrice,
      selectedCombos,
      comboPrice,
      totalPrice,
      isLoading,
    }),
    [
      movieId,
      currentStep,
      selectedSeats,
      totalSeats,
      seatPrice,
      selectedCombos,
      comboPrice,
      totalPrice,
      isLoading,
    ]
  );

  // Enhanced seat selection with validation
  const onSeatSelect = useCallback(
    (seatId: string) => {
      // Check if trying to deselect the last seat
      const currentSeat = seats.find((s) => s.id === seatId);
      if (currentSeat?.status === "selected" && totalSeats === 1) {
        toast.warning(
          "You must select at least one seat to continue with your booking.",
          {
            position: "top-right",
            autoClose: 3000,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
          }
        );
        return;
      }

      handleSeatSelect(seatId);
    },
    [seats, totalSeats, handleSeatSelect]
  );

  // Enhanced clear selection with validation
  const clearSelection = useCallback(() => {
    if (totalSeats > 0) {
      toast.warning(
        "You must select at least one seat to continue with your booking.",
        {
          position: "top-right",
          autoClose: 3000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
        }
      );
      return;
    }
    clearSeatSelection();
  }, [totalSeats, clearSeatSelection]);

  // Save current booking state
  const saveBookingData = useCallback(() => {
    if (!movieId) return;

    setIsLoading(true);
    try {
      // Save seats
      if (selectedSeats.length > 0) {
        const bookingSeats: BookingSelectedSeat[] = selectedSeats.map(
          (seat) => ({
            id: seat.id,
            type: seat.type === "normal" ? "standard" : seat.type,
            price: seat.price,
          })
        );
        updateBookingSeats(movieId, bookingSeats);
      }

      // Save combos
      if (selectedCombos.length > 0) {
        updateBookingCombos(selectedCombos);
      }
    } catch (error) {
      console.error("Error saving booking data:", error);
      toast.error("Failed to save booking data");
    } finally {
      setIsLoading(false);
    }
  }, [movieId, selectedSeats, selectedCombos]);

  // Load existing booking data
  const loadBookingData = useCallback((movieId: string) => {
    setIsLoading(true);
    try {
      const bookingData = getBookingData();
      if (bookingData.movieId === movieId) {
        // Load combos
        setSelectedCombos(bookingData.selectedCombos);

        // Note: Seats are loaded by the useSeatBooking hook
        // via the onSelectionChange callback in the parent component
      }
    } catch (error) {
      console.error("Error loading booking data:", error);
      toast.error("Failed to load booking data");
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Clear all booking data
  const clearBookingData = useCallback(() => {
    setSelectedCombos([]);
    clearSeatSelection();
    if (movieId) {
      updateBookingSeats(movieId, []);
      updateBookingCombos([]);
    }
  }, [movieId, clearSeatSelection]);

  // Auto-load booking data when movieId changes
  useEffect(() => {
    if (movieId) {
      loadBookingData(movieId);
    }
  }, [movieId, loadBookingData]);

  // Format price utility
  const formatPrice = useCallback((amount: number) => {
    return formatBookingCurrency(amount);
  }, []);

  return {
    // State
    bookingState,

    // Seat management
    seats,
    onSeatSelect,
    clearSeatSelection: clearSelection,

    // Navigation
    setCurrentStep,
    canContinue,

    // Persistence
    saveBookingData,
    loadBookingData,
    clearBookingData,

    // Utilities
    formatPrice,
  };
};

import { useMemo, useState } from "react";
import { toast } from "react-toastify";
import { generateDefaultSeats } from "../utils/seatGenerator";
import type { Seat, UiSuggestion } from "@/types";


// =======================================================================
// TYPE DEFINITIONS FOR ADVANCED VALIDATION
// =======================================================================

export enum ValidationResultType {
  VALID,
  ERROR_SINGLE_GAP,
}

export interface ValidationSuggestionPayload {
  message: string;
  recommendedSeatIds: string[];
}

export interface ValidationResult {
  isValid: boolean;
  type?: ValidationResultType;
  problematicSeatIds?: string[];
  suggestion?: ValidationSuggestionPayload;
}

// =======================================================================
// HOOK-SPECIFIC INTERFACES
// =======================================================================

export interface SeatPricing {
  normal: number;
  vip: number;
  couple: number;
}

export interface SelectedSeat {
  id: string;
  type: "normal" | "vip" | "couple";
  price: number;
}

export interface UseSeatBookingReturn {
  seats: Seat[];
  selectedSeats: SelectedSeat[];
  totalPrice: number;
  totalSeats: number;
  onSeatSelect: (seatId: string) => void;
  clearSelection: () => void;
  isLoading: boolean;
  pricing: SeatPricing;
  validationSuggestion: UiSuggestion | null; // Use the new UiSuggestion type
  clearSuggestion: () => void;
}

const DEFAULT_PRICING: SeatPricing = {
  normal: 20,
  vip: 22,
  couple: 38,
};

interface UseSeatBookingOptions {
  bookedSeats?: string[];
  pricing?: SeatPricing;
  onSelectionChange?: (selectedSeats: SelectedSeat[]) => void;
}

// =======================================================================
// ALGORITHM HELPER FUNCTIONS
// =======================================================================

type SeatingChart = Seat[][];

const createSeatingChart = (seats: Seat[]): SeatingChart => {
    const chart: { [key: string]: Seat[] } = {};
    seats.forEach(seat => {
        const rowId = seat.id.match(/^[A-Z]+/)?.[0];
        if (!rowId) return;
        if (!chart[rowId]) chart[rowId] = [];
        chart[rowId].push(seat);
    });
    Object.values(chart).forEach(row => {
        row.sort((a, b) => {
            const numA = parseInt(a.id.match(/\d+$/)?.[0] ?? '0');
            const numB = parseInt(b.id.match(/\d+$/)?.[0] ?? '0');
            return numA - numB;
        });
    });
    return Object.keys(chart).sort().map(key => chart[key]);
};


const findLonelySeatsInRow = (row: Seat[]): string[] => {
  const lonelySeatIds: string[] = [];

  for (let i = 0; i < row.length; i++) {
    const currentSeat = row[i];

    if (currentSeat.status === 'available') {
      
      // <<<<----- LOGIC MỚI ĐƯỢC TINH CHỈNH Ở ĐÂY ----->>>>

      let isLeftBlocked = false;
      let isRightBlocked = false;

      // --- Case 1: Normal seat in the middle ---
      if (currentSeat.position === 'normal') {
        // A normal seat is lonely if both its direct neighbors are occupied.
        const leftNeighbor = row[i - 1];
        const rightNeighbor = row[i + 1];
        isLeftBlocked = leftNeighbor.status === 'selected' || leftNeighbor.status === 'booked';
        isRightBlocked = rightNeighbor.status === 'selected' || rightNeighbor.status === 'booked';
      }
      
      // --- Case 2: Seat next to an aisle ---
      else if (currentSeat.position === 'aisle-left') {
        // This seat (e.g., F3) is ONLY blocked by its left neighbor (F2).
        // The right side is an open aisle, so it can never be "blocked".
        isLeftBlocked = (i > 0) && (row[i - 1].status === 'selected' || row[i - 1].status === 'booked');
        isRightBlocked = false; // The aisle is always considered "open".
      } 
      else if (currentSeat.position === 'aisle-right') {
        // This seat (e.g., F4) is ONLY blocked by its right neighbor (F5).
        // The left side is an open aisle.
        isLeftBlocked = false; // The aisle is always considered "open".
        isRightBlocked = (i < row.length - 1) && (row[i + 1].status === 'selected' || row[i + 1].status === 'booked');
      }

      // We don't need to check edge seats (e.g., A1, A15) because they
      // can't be surrounded on both sides by other seats.

      // --- Conclusion ---
      // A seat is only lonely if it's a 'normal' seat trapped between two others.
      // Aisle seats can't be lonely by this definition.
      if (isLeftBlocked && isRightBlocked) {
        lonelySeatIds.push(currentSeat.id);
      }

      // <<<<-------------------------------------------------->>>>
    }
  }
  return lonelySeatIds;
};

// Hàm getAdvancedValidation không cần thay đổi, vì nó đã sử dụng findLonelySeatsInRow đúng cách.
const getAdvancedValidation = (chart: SeatingChart, selectedCount: number): ValidationResult => {
    // Ngoại lệ cho người đi một mình
    if (selectedCount <= 1) {
        return { isValid: true };
    }

    const allLonelySeatIds: string[] = [];
    
    // Lặp qua từng hàng
    for (const row of chart) {
        // Bỏ qua các hàng đặc biệt như ghế đôi hoặc hàng rỗng
        if (row.length === 0 || row[0].type === 'couple') {
            continue; 
        }
        allLonelySeatIds.push(...findLonelySeatsInRow(row));
    }
  
    // Nếu không tìm thấy ghế mồ côi nào, lựa chọn hợp lệ
    if (allLonelySeatIds.length === 0) {
        return { isValid: true };
    }
  
    // Nếu có, tạo gợi ý
    const problemSeatId = allLonelySeatIds[0];
    return {
        isValid: false,
        type: ValidationResultType.ERROR_SINGLE_GAP,
        problematicSeatIds: allLonelySeatIds,
        suggestion: {
            message: `Để tối ưu chỗ ngồi, bạn vui lòng chọn ghế ${problemSeatId} để lấp khoảng trống.`,
            recommendedSeatIds: [problemSeatId], // Gợi ý người dùng chọn chính ghế bị cô lập
        },
    };
};


// =======================================================================
// THE MAIN HOOK
// =======================================================================

export const useSeatBooking = (
  options: UseSeatBookingOptions = {}
): UseSeatBookingReturn => {
  const {
    bookedSeats = [],
    pricing = DEFAULT_PRICING,
    onSelectionChange,
  } = options;

  const [seats, setSeats] = useState<Seat[]>(() =>
    generateDefaultSeats(bookedSeats)
  );
  const [isLoading, setIsLoading] = useState(false);
  const [uiSuggestion, setUiSuggestion] = useState<UiSuggestion | null>(null);

  const selectedSeats = useMemo((): SelectedSeat[] => {
    return seats
      .filter((seat) => seat.status === "selected")
      .map((seat) => ({ id: seat.id, type: seat.type, price: pricing[seat.type] }));
  }, [seats, pricing]);

  const totalPrice = useMemo(() => {
    return selectedSeats.reduce((total, seat) => total + seat.price, 0);
  }, [selectedSeats]);

  const totalSeats = useMemo(() => {
    return selectedSeats.length;
  }, [selectedSeats]);
  
  const clearSuggestion = () => {
    setUiSuggestion(null);
  };

  const handleSeatSelect = (seatId: string) => {
    clearSuggestion();

    const currentSeat = seats.find((s) => s.id === seatId);
    if (!currentSeat || currentSeat.status === "booked") return;

    const tempSeats = seats.map(s => ({ ...s }));
    const targetSeatInTemp = tempSeats.find(s => s.id === seatId)!;
    targetSeatInTemp.status = targetSeatInTemp.status === 'selected' ? 'available' : 'selected';
    const isSelecting = currentSeat.status === 'available';
    const selectedCount = tempSeats.filter(s => s.status === 'selected').length;
    const tempChart = createSeatingChart(tempSeats);
    const validationResult = getAdvancedValidation(tempChart, selectedCount);

    if (validationResult.isValid) {
      setSeats(tempSeats);
      if (onSelectionChange) {
        const newSelectedSeats = tempSeats
          .filter(seat => seat.status === 'selected')
          .map(seat => ({ id: seat.id, type: seat.type, price: pricing[seat.type] }));
        onSelectionChange(newSelectedSeats);
      }
    } else {
      if (validationResult.suggestion && validationResult.problematicSeatIds) {
        setUiSuggestion({
            message: validationResult.suggestion.message,
            recommendedSeatIds: validationResult.suggestion.recommendedSeatIds,
            problematicSeatIds: validationResult.problematicSeatIds,
        });

        // <<<<----- SỬA ĐỔI Ở ĐÂY ----->>>>
        // Thêm một toastId cố định để ngăn thông báo bị trùng lặp
        toast.warn("Vui lòng xem gợi ý để tối ưu hóa chỗ ngồi.", {
          toastId: 'lonely-seat-error-toast', // ID duy nhất cho loại lỗi này
          position: "top-center",
          autoClose: 1000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
        });
        // <<<<-------------------------->>>>
      }
    }
  };

  const clearSelection = () => {
    clearSuggestion();
    setIsLoading(true);
    const newSeats = seats.map((seat) => ({
      ...seat,
      status: seat.status === "selected" ? ("available" as const) : seat.status,
    }));
    setSeats(newSeats);
    if (onSelectionChange) onSelectionChange([]);
    setIsLoading(false);
  };

  return {
    seats,
    selectedSeats,
    totalPrice,
    totalSeats,
    onSeatSelect: handleSeatSelect,
    clearSelection,
    isLoading,
    pricing,
    validationSuggestion: uiSuggestion,
    clearSuggestion,
  };
};
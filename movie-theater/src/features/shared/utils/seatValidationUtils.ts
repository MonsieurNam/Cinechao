// src/features/booking/utils/seatValidation.ts

import type { Seat, UiSuggestion } from "@/types";

type TempSeat = Omit<Seat, "status"> & { status: Seat["status"] | "selected" };
type SeatingChart = { [key: string]: Seat[] };

const isBlockContiguous = (selectedSeats: Seat[]): boolean => {
  if (selectedSeats.length <= 1) return true;
  const sortedSeats = [...selectedSeats].sort(
    (a, b) =>
      parseInt(a.code.match(/\d+$/)?.[0] || "0") -
      parseInt(b.code.match(/\d+$/)?.[0] || "0")
  );
  const firstRow = sortedSeats[0].code.charAt(0);
  if (!sortedSeats.every((seat) => seat.code.charAt(0) === firstRow))
    return false;
  for (let i = 1; i < sortedSeats.length; i++) {
    const prevSeatNum = parseInt(
      sortedSeats[i - 1].code.match(/\d+$/)?.[0] || "0"
    );
    const currentSeatNum = parseInt(
      sortedSeats[i].code.match(/\d+$/)?.[0] || "0"
    );
    if (currentSeatNum !== prevSeatNum + 1) return false;
  }
  return true;
};

const getExpansionSuggestion = (
  allSeats: Seat[],
  selectedSeats: Seat[]
): UiSuggestion | null => {
  if (selectedSeats.length === 0 || !isBlockContiguous(selectedSeats))
    return null;
  const sortedSelected = [...selectedSeats].sort((a, b) => a.seatId - b.seatId);
  const startSeat = sortedSelected[0];
  const endSeat = sortedSelected[sortedSelected.length - 1];
  const recommendedSeats: Seat[] = [];
  const leftSeatCodeNum =
    parseInt(startSeat.code.match(/\d+$/)?.[0] || "0") - 1;
  const leftNeighbor = allSeats.find(
    (s) =>
      s.code.charAt(0) === startSeat.code.charAt(0) &&
      parseInt(s.code.match(/\d+$/)?.[0] || "0") === leftSeatCodeNum
  );
  if (
    leftNeighbor &&
    leftNeighbor.status === "available" &&
    startSeat.position !== "aisle-left"
  ) {
    recommendedSeats.push(leftNeighbor);
  }
  const rightSeatCodeNum = parseInt(endSeat.code.match(/\d+$/)?.[0] || "0") + 1;
  const rightNeighbor = allSeats.find(
    (s) =>
      s.code.charAt(0) === endSeat.code.charAt(0) &&
      parseInt(s.code.match(/\d+$/)?.[0] || "0") === rightSeatCodeNum
  );
  if (
    rightNeighbor &&
    rightNeighbor.status === "available" &&
    endSeat.position !== "aisle-right"
  ) {
    recommendedSeats.push(rightNeighbor);
  }
  if (recommendedSeats.length === 0) return null;
  return {
    type: "suggestion",
    message: "Expand your group? Select the suggested seats.",
    recommendedSeatIds: recommendedSeats.map((s) => s.id),
    problematicSeatIds: [],
  };
};

const findLonelySeatsInRow = (row: TempSeat[]): string[] => {
  const lonelySeatIds: string[] = [];
  if (row.length < 3) return lonelySeatIds;
  for (let i = 0; i < row.length; i++) {
    const currentSeat = row[i];
    if (currentSeat.status !== "available") continue;
    const leftNeighbor = i > 0 ? row[i - 1] : null;
    const rightNeighbor = i < row.length - 1 ? row[i + 1] : null;

    const isLeftSelected = leftNeighbor && leftNeighbor.status === "selected";
    const isRightSelected =
      rightNeighbor && rightNeighbor.status === "selected";

    // FIXED: "Boundary" now refers ONLY to structural boundaries (edge or aisle).
    const isAtStructuralLeftBoundary =
      !leftNeighbor || currentSeat.position === "aisle-left";
    const isAtStructuralRightBoundary =
      !rightNeighbor || currentSeat.position === "aisle-right";

    if (isLeftSelected && isRightSelected) {
      lonelySeatIds.push(currentSeat.id);
      continue;
    }
    if (isAtStructuralLeftBoundary && isRightSelected) {
      lonelySeatIds.push(currentSeat.id);
      continue;
    }
    if (isAtStructuralRightBoundary && isLeftSelected) {
      lonelySeatIds.push(currentSeat.id);
      continue;
    }
  }
  return [...new Set(lonelySeatIds)];
};

const getLonelySeatValidation = (
  allSeats: Seat[],
  selectedSeatIds: string[],
  userRole: "employee" | "customer" | "admin" = "customer"
): UiSuggestion | null => {
  if (selectedSeatIds.length <= 1) {
    return null;
  }
  const tempSeatsWithSelection: TempSeat[] = allSeats.map((seat) => ({
    ...seat,
    status: selectedSeatIds.includes(seat.id) ? "selected" : seat.status,
  }));
  const allLonelySeatIds: string[] = [];
  const createSeatingChart = (seats: Seat[]): SeatingChart => {
    const chart: SeatingChart = {};
    seats.forEach((seat) => {
      const rowId = seat.code.match(/^[A-Z]/)?.[0];
      if (!rowId) return;
      if (!chart[rowId]) chart[rowId] = [];
      chart[rowId].push(seat);
    });
    Object.values(chart).forEach((row) =>
      row.sort(
        (a, b) =>
          parseInt(a.code.match(/\d+$/)?.[0] || "0") -
          parseInt(b.code.match(/\d+$/)?.[0] || "0")
      )
    );
    return chart;
  };
  const chart = createSeatingChart(tempSeatsWithSelection as Seat[]);
  for (const rowKey in chart) {
    const tempRow = chart[rowKey];
    if (tempRow.length > 0 && tempRow[0].type !== "couple") {
      allLonelySeatIds.push(...findLonelySeatsInRow(tempRow));
    }
  }
  if (allLonelySeatIds.length === 0) return null;
  const problemSeatCodes = allLonelySeatIds
    .map((id) => allSeats.find((s) => s.id === id)?.code)
    .filter(Boolean)
    .join(", ");
  const messageEnd = `to avoid creating isolated single gaps.`;
  if (userRole === "employee" || userRole === "admin") {
    return {
      type: "suggestion",
      message: `Suggestion: Select additional seats ${problemSeatCodes} to optimize seating.`,
      recommendedSeatIds: allLonelySeatIds,
      problematicSeatIds: [],
    };
  } else {
    return {
      type: "error",
      message: `Please select additional seats ${problemSeatCodes} ${messageEnd}`,
      recommendedSeatIds: allLonelySeatIds,
      problematicSeatIds: allLonelySeatIds,
    };
  }
};

export function getSmartSuggestion(
  allSeats: Seat[],
  selectedSeats: Seat[],
  userRole: "employee" | "customer" | "admin" = "customer"
): UiSuggestion | null {
  const expansionSuggestion = getExpansionSuggestion(allSeats, selectedSeats);
  if (expansionSuggestion) {
    return expansionSuggestion;
  }
  const selectedSeatIds = selectedSeats.map((s) => s.id);
  const validationResult = getLonelySeatValidation(
    allSeats,
    selectedSeatIds,
    userRole
  );
  return validationResult;
}

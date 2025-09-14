import type { Seat } from '@/features/shared/hooks/useSeatBooking'; // Import kiểu Seat từ hook

export const generateDefaultSeats = (bookedSeats: string[] = []): Seat[] => {
  const seats: Seat[] = [];
  const allRows = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"];
  const seatsPerRow = 14;

  // Define aisle positions based on the image
  const firstAisleAfterSeat = 3;
  const secondAisleAfterSeat = 11;

  // VIP center area definition
  const isVipCenterSeat = (row: string, seatNum: number): boolean => {
    const vipRows = ["D", "E", "F", "G"];
    const isVipRow = vipRows.includes(row);
    // As per the image, VIP seats are from 4 to 11
    const isVipSeatNumber = seatNum >= 4 && seatNum <= 11;
    return isVipRow && isVipSeatNumber;
  };

  // Generate all seats (A-J)
  allRows.forEach((row) => {
    for (let seatNum = 1; seatNum <= seatsPerRow; seatNum++) {
      const seatId = `${row}${seatNum}`;
      const type = isVipCenterSeat(row, seatNum) ? "vip" : "normal";
      const status = bookedSeats.includes(seatId) ? "booked" : "available";

      // NEW: Determine seat position based on the new layout
      let position: Seat['position'] = 'normal';
      if (seatNum === 1) {
        position = 'left-edge';
      } else if (seatNum === seatsPerRow) {
        position = 'right-edge';
      } else if (seatNum === firstAisleAfterSeat) {
        position = 'aisle-left';
      } else if (seatNum === firstAisleAfterSeat + 1) {
        position = 'aisle-right';
      } else if (seatNum === secondAisleAfterSeat) {
        position = 'aisle-left';
      } else if (seatNum === secondAisleAfterSeat + 1) {
        position = 'aisle-right';
      }

      seats.push({
        id: seatId,
        type,
        status,
        position, // Add the position property
      });
    }
  });

  // Generate couple seats (assuming they are in a separate row K, not shown in main layout)
  const coupleSeats = ["K1", "K2", "K3", "K4", "K5", "K6"];
  coupleSeats.forEach((seatId, index) => {
    const status = bookedSeats.includes(seatId) ? "booked" : "available";
    seats.push({
      id: seatId,
      type: "couple",
      status,
      position: index === 0 ? 'left-edge' : (index === coupleSeats.length - 1 ? 'right-edge' : 'normal'),
    });
  });

  return seats;
};

export const generateRandomBookedSeats = (count: number = 30): string[] => {
  const rows = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"];
  const coupleSeats = ["K1", "K2", "K3", "K4", "K5", "K6"];
  const seatsPerRow = 15;
  const allSeats: string[] = [];

  // Generate all possible seat IDs for normal and VIP seats
  for (const row of rows) {
    for (let seatNum = 1; seatNum <= seatsPerRow; seatNum++) {
      allSeats.push(`${row}${seatNum}`);
    }
  }

  // Add couple seats
  allSeats.push(...coupleSeats);

  // Randomly select seats to be booked
  const bookedSeats: string[] = [];
  const shuffled = [...allSeats].sort(() => 0.5 - Math.random());

  for (let i = 0; i < Math.min(count, shuffled.length); i++) {
    bookedSeats.push(shuffled[i]);
  }

  return bookedSeats;
};

export const getSeatInfo = (seatId: string) => {
  const row = seatId[0];
  const seatNum = parseInt(seatId.substring(1));

  let type: "normal" | "vip" | "couple" = "normal";

  if (["K1", "K2", "K3", "K4", "K5", "K6"].includes(seatId)) {
    type = "couple";
  } else if (
    ["D", "E", "F", "G"].includes(row) &&
    seatNum >= 4 &&
    seatNum <= 11
  ) {
    // Only center area D4-G11 is VIP
    type = "vip";
  }

  return {
    row,
    seatNumber: seatNum,
    type,
    isVip: type === "vip",
    isCouple: type === "couple",
    displayName: seatId,
  };
};

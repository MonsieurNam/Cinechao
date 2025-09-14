import type { Seat } from "@/types";

/**
 * Dữ liệu ghế mẫu đúng chuẩn với layout VIP center area
 * Đảm bảo giao diện luôn đẹp và đúng như thiết kế gốc của SeatAreaClassic
 */
export const sampleSeatData: Seat[] = [
  // Hàng A - Standard seats (A1-A14)
  ...Array.from({ length: 14 }, (_, i) => ({
    id: `A${i + 1}`,
    type: "standard" as const,
    status: "available" as const,
    price: 70,
    position: "standard" as const,
  })),

  // Hàng B - Standard seats (B1-B14)
  ...Array.from({ length: 14 }, (_, i) => ({
    id: `B${i + 1}`,
    type: "standard" as const,
    status: "available" as const,
    price: 70,
    position: "standard" as const,
  })),

  // Hàng C - Standard seats (C1-C14)
  ...Array.from({ length: 14 }, (_, i) => ({
    id: `C${i + 1}`,
    type: "standard" as const,
    status: "available" as const,
    price: 70,
    position: "standard" as const,
  })),

  // Hàng D - 3 standard, 8 vip, 3 standard (D1-D14)
  ...Array.from({ length: 3 }, (_, i) => ({
    id: `D${i + 1}`,
    type: "standard" as const,
    status: "available" as const,
    price: 70,
    position: "standard" as const,
  })),
  ...Array.from({ length: 8 }, (_, i) => ({
    id: `D${i + 4}`,
    type: "vip" as const,
    status: "available" as const,
    price: 120,
    position: "standard" as const,
  })),
  ...Array.from({ length: 3 }, (_, i) => ({
    id: `D${i + 12}`,
    type: "standard" as const,
    status: "available" as const,
    price: 70,
    position: "standard" as const,
  })),

  // Hàng E - 3 standard, 8 vip, 3 standard (E1-E14)
  ...Array.from({ length: 3 }, (_, i) => ({
    id: `E${i + 1}`,
    type: "standard" as const,
    status: "available" as const,
    price: 70,
    position: "standard" as const,
  })),
  ...Array.from({ length: 8 }, (_, i) => ({
    id: `E${i + 4}`,
    type: "vip" as const,
    status: "available" as const,
    price: 120,
    position: "standard" as const,
  })),
  ...Array.from({ length: 3 }, (_, i) => ({
    id: `E${i + 12}`,
    type: "standard" as const,
    status: "available" as const,
    price: 70,
    position: "standard" as const,
  })),

  // Hàng F - 3 standard, 8 vip, 3 standard (F1-F14)
  ...Array.from({ length: 3 }, (_, i) => ({
    id: `F${i + 1}`,
    type: "standard" as const,
    status: "available" as const,
    price: 70,
    position: "standard" as const,
  })),
  ...Array.from({ length: 8 }, (_, i) => ({
    id: `F${i + 4}`,
    type: "vip" as const,
    status: "available" as const,
    price: 120,
    position: "standard" as const,
  })),
  ...Array.from({ length: 3 }, (_, i) => ({
    id: `F${i + 12}`,
    type: "standard" as const,
    status: "available" as const,
    price: 70,
    position: "standard" as const,
  })),

  // Hàng G - 3 standard, 8 vip, 3 standard (G1-G14)
  ...Array.from({ length: 3 }, (_, i) => ({
    id: `G${i + 1}`,
    type: "standard" as const,
    status: "available" as const,
    price: 70,
    position: "standard" as const,
  })),
  ...Array.from({ length: 8 }, (_, i) => ({
    id: `G${i + 4}`,
    type: "vip" as const,
    status: "available" as const,
    price: 120,
    position: "standard" as const,
  })),
  ...Array.from({ length: 3 }, (_, i) => ({
    id: `G${i + 12}`,
    type: "standard" as const,
    status: "available" as const,
    price: 70,
    position: "standard" as const,
  })),

  // Hàng H - Standard seats (H1-H14)
  ...Array.from({ length: 14 }, (_, i) => ({
    id: `H${i + 1}`,
    type: "standard" as const,
    status: "available" as const,
    price: 70,
    position: "standard" as const,
  })),

  // Hàng I - Standard seats (I1-I14)
  ...Array.from({ length: 14 }, (_, i) => ({
    id: `I${i + 1}`,
    type: "standard" as const,
    status: "available" as const,
    price: 70,
    position: "standard" as const,
  })),

  // Hàng J - Standard seats (J1-J14)
  ...Array.from({ length: 14 }, (_, i) => ({
    id: `J${i + 1}`,
    type: "standard" as const,
    status: "available" as const,
    price: 70,
    position: "standard" as const,
  })),

  // Hàng K - Couple seats (K1-K6)
  ...Array.from({ length: 6 }, (_, i) => ({
    id: `K${i + 1}`,
    type: "couple" as const,
    status: "available" as const,
    price: 150,
    position: "standard" as const,
  })),
];

/**
 * Hàm tạo dữ liệu ghế với một số ghế đã được đặt
 */
export const generateSeatsWithBookings = (): Seat[] => {
  return sampleSeatData.map((seat) => {
    // Một số ghế ngẫu nhiên được đặt
    const isBooked = Math.random() < 0.2; // 20% ghế được đặt
    return {
      ...seat,
      status: isBooked ? "booked" : "available",
    };
  });
};

/**
 * Hàm tạo dữ liệu ghế cho phòng cụ thể
 */
export const generateSeatsForRoom = (roomId: string): Seat[] => {
  // Có thể tùy chỉnh dựa trên roomId
  if (roomId === "1") {
    return sampleSeatData;
  } else if (roomId === "2") {
    // Phòng nhỏ hơn
    return sampleSeatData.slice(0, 100);
  } else {
    // Phòng lớn hơn
    return [...sampleSeatData, ...sampleSeatData.slice(0, 50)];
  }
};

export const getDefaultPrice = (type: string) => {
  if (type === "vip") return 90000;
  if (type === "couple") return 120000;
  return 60000;
};

# 🎬 CineChao Seat Booking System

A complete seat booking solution with pricing, selection management, and responsive design.

## Features

- ✅ **Smart Seat Layout**: 156 seats (10 rows × 15 seats + 6 couple seats)
- ✅ **Dynamic Pricing**: Different prices for Standard ($20), VIP ($22), and Couple ($38) seats
- ✅ **Real-time Updates**: Instant price calculation and seat status
- ✅ **Responsive Design**: Works on desktop, tablet, and mobile
- ✅ **TypeScript Support**: Full type safety
- ✅ **Easy Integration**: Simple hook-based API

## Quick Start

### Basic Usage

```tsx
import React from "react";
import {
  useSeatBooking,
  SeatBookingLayout,
  SeatBookingInfo,
} from "./features/shared/components/seat";

const MyBookingPage = () => {
  const bookedSeats = ["A3", "B8", "C2"]; // From your database

  const {
    seats,
    selectedSeats,
    totalPrice,
    totalSeats,
    onSeatSelect,
    clearSelection,
    pricing,
  } = useSeatBooking({
    bookedSeats,
    onSelectionChange: (selectedSeats) => {
      // Handle selection changes
      console.log("Selected:", selectedSeats);
    },
  });

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
      {/* Seat Layout */}
      <div className="xl:col-span-2">
        <SeatBookingLayout seats={seats} onSelect={onSeatSelect} />
      </div>

      {/* Booking Info */}
      <div className="xl:col-span-1">
        <SeatBookingInfo
          selectedSeats={selectedSeats}
          totalPrice={totalPrice}
          totalSeats={totalSeats}
          pricing={pricing}
          onClearSelection={clearSelection}
        />
      </div>
    </div>
  );
};
```

### Custom Pricing

```tsx
const customPricing = {
  normal: 25, // $25 for standard seats
  vip: 30, // $30 for VIP seats
  couple: 50, // $50 for couple seats
};

const booking = useSeatBooking({
  bookedSeats: [],
  pricing: customPricing,
});
```

### With Database Integration

```tsx
const BookingPage = () => {
  const [bookedSeats, setBookedSeats] = useState<string[]>([]);

  // Fetch booked seats from API
  useEffect(() => {
    fetchBookedSeats(movieId, showtimeId).then(setBookedSeats);
  }, [movieId, showtimeId]);

  const booking = useSeatBooking({
    bookedSeats,
    onSelectionChange: (selectedSeats) => {
      // Save to state for checkout
      setSelectedSeatsForCheckout(selectedSeats);
    },
  });

  const handleProceedToPayment = () => {
    // Use booking.selectedSeats for payment
    proceedToPayment({
      seats: booking.selectedSeats,
      total: booking.totalPrice,
    });
  };

  return (
    <div>
      <SeatBookingLayout
        seats={booking.seats}
        onSelect={booking.onSeatSelect}
      />
      <button onClick={handleProceedToPayment}>
        Pay ${booking.totalPrice.toFixed(2)}
      </button>
    </div>
  );
};
```

## API Reference

### `useSeatBooking(options)`

#### Options

- `bookedSeats?: string[]` - Array of seat IDs that are already booked
- `pricing?: SeatPricing` - Custom pricing configuration
- `onSelectionChange?: (selectedSeats: SelectedSeat[]) => void` - Callback when selection changes

#### Returns

- `seats: Seat[]` - All seats with current status
- `selectedSeats: SelectedSeat[]` - Currently selected seats with pricing
- `totalPrice: number` - Total price of selected seats
- `totalSeats: number` - Number of selected seats
- `onSeatSelect: (seatId: string) => void` - Function to handle seat selection
- `clearSelection: () => void` - Function to clear all selections
- `isLoading: boolean` - Loading state
- `pricing: SeatPricing` - Current pricing configuration

### Types

```tsx
interface SeatPricing {
  normal: number;
  vip: number;
  couple: number;
}

interface SelectedSeat {
  id: string;
  type: "normal" | "vip" | "couple";
  price: number;
}

interface Seat {
  id: string;
  type: "normal" | "vip" | "couple";
  status: "available" | "booked" | "selected";
}
```

## Seat Layout

- **Standard Seats**: A1-A15, B1-B15, C1-C15, D1-D3, D13-D15, E1-E3, E13-E15, F1-F3, F13-F15, G1-G3, G13-G15, H1-H15, I1-I15, J1-J15
- **VIP Seats**: D4-D12, E4-E12, F4-F12, G4-G12 (center area)
- **Couple Seats**: K1-K6 (bottom row)

## Styling

The components use Tailwind CSS with dark mode support. All colors and spacing can be customized via Tailwind classes.

## Integration Examples

### With React Query

```tsx
const { data: bookedSeats } = useQuery(
  ["booked-seats", movieId, showtimeId],
  () => fetchBookedSeats(movieId, showtimeId)
);

const booking = useSeatBooking({ bookedSeats: bookedSeats || [] });
```

### With Redux

```tsx
const dispatch = useDispatch();
const booking = useSeatBooking({
  onSelectionChange: (selectedSeats) => {
    dispatch(updateSelectedSeats(selectedSeats));
  },
});
```

# Seat Layout Component - Hướng dẫn sử dụng

## Tổng quan

Component `SeatAreaClassic` là component layout ghế chính được sử dụng trong toàn bộ ứng dụng. Nó đảm bảo giao diện đẹp, hiện đại và nhất quán.

## Cấu trúc Component

```
SeatAreaClassic
├── SeatBookingLayout
    ├── Screen (Màn hình rạp chiếu)
    ├── Seat Grid (Lưới ghế)
    │   ├── Standard Seats (Ghế thường)
    │   ├── VIP Seats (Ghế VIP)
    │   └── Couple Seats (Ghế đôi)
    └── Legend (Chú thích)
```

## Props Interface

```typescript
interface SeatAreaClassicProps {
  seats: SeatData[]; // Dữ liệu ghế
  selectedSeatIds: string[]; // ID các ghế đang chọn
  problematicSeatIds?: string[]; // ID các ghế có vấn đề (optional)
  recommendedSeatIds?: string[]; // ID các ghế được gợi ý (optional)
  onSeatSelect: (seatId: string) => void; // Callback khi click ghế
}
```

## Cấu trúc dữ liệu ghế

```typescript
interface Seat {
  id: string; // ID ghế (ví dụ: "A1", "D5", "K1")
  type: "standard" | "vip" | "couple"; // Loại ghế
  status: "available" | "booked" | "selected"; // Trạng thái ghế
  price: number; // Giá ghế
  position: "standard"; // Vị trí (luôn là "standard")
}
```

## Layout VIP Center Area

Vùng VIP center area được định nghĩa:

- **Hàng:** D, E, F, G
- **Cột:** 4-11
- **Hiển thị:** Vùng màu xanh lá với border
- **Giá:** 120$ (cao hơn standard 70$)

## Cách sử dụng

### 1. Import component

```typescript
import SeatAreaClassic from "@/features/selling/components/SeatAreaClassic";
```

### 2. Chuẩn bị dữ liệu ghế

```typescript
import { sampleSeatData } from "@/features/shared/data/cinemaRooms/sampleSeatData";

const seats = sampleSeatData; // Hoặc dữ liệu từ API
```

### 3. Sử dụng component

```typescript
const [selectedSeatIds, setSelectedSeatIds] = useState<string[]>([]);

const handleSelectSeat = (seatId: string) => {
  setSelectedSeatIds((prev) =>
    prev.includes(seatId)
      ? prev.filter((id) => id !== seatId)
      : [...prev, seatId]
  );
};

return (
  <SeatAreaClassic
    seats={seats}
    selectedSeatIds={selectedSeatIds}
    onSeatSelect={handleSelectSeat}
  />
);
```

## Dữ liệu mẫu

### Sử dụng dữ liệu mẫu có sẵn

```typescript
import {
  sampleSeatData,
  generateSeatsWithBookings,
  generateSeatsForRoom,
} from "@/features/shared/data/cinemaRooms/sampleSeatData";

// Dữ liệu ghế mẫu đầy đủ
const seats = sampleSeatData;

// Dữ liệu với một số ghế đã đặt
const seatsWithBookings = generateSeatsWithBookings();

// Dữ liệu cho phòng cụ thể
const seatsForRoom = generateSeatsForRoom("1");
```

### Tạo dữ liệu tùy chỉnh

```typescript
const customSeats: Seat[] = [
  // Hàng A - 15 ghế standard
  ...Array.from({ length: 15 }, (_, i) => ({
    id: `A${i + 1}`,
    type: "standard" as const,
    status: "available" as const,
    price: 70,
    position: "standard" as const,
  })),

  // Hàng D - VIP center area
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
  // ... thêm các hàng khác
];
```

## Các trường hợp sử dụng

### 1. Trang quản lý phòng chiếu

```typescript
// CinemaRoomLayoutPage.tsx
const [seats, setSeats] = useState<Seat[]>(getSeatsFromRoom(roomId));

const handleSelectSeat = (seatId: string) => {
  // Mở modal chỉnh sửa ghế
  setSelectedSeatId(seatId);
  setShowSeatModal(true);
};
```

### 2. Trang đặt vé

```typescript
// BookingPage.tsx
const [selectedSeats, setSelectedSeats] = useState<string[]>([]);

const handleSelectSeat = (seatId: string) => {
  // Thêm/xóa ghế khỏi danh sách đặt
  setSelectedSeats((prev) =>
    prev.includes(seatId)
      ? prev.filter((id) => id !== seatId)
      : [...prev, seatId]
  );
};
```

### 3. Trang bán vé (Employee)

```typescript
// SellingPage.tsx
const [selectedSeats, setSelectedSeats] = useState<string[]>([]);

const handleSelectSeat = (seatId: string) => {
  // Logic bán vé cho khách hàng
  if (canSelectSeat(seatId)) {
    setSelectedSeats((prev) => [...prev, seatId]);
  }
};
```

## Kiểm tra và Debug

### 1. Sử dụng trang test

```typescript
// Truy cập: /test/seat-layout
import SeatLayoutTestPage from "@/features/test/pages/SeatLayoutTestPage";
```

### 2. Kiểm tra console

- Không có lỗi JavaScript
- Không có warning về props
- Dữ liệu ghế đúng format

### 3. Kiểm tra giao diện

- [ ] VIP center area hiển thị đúng vùng màu xanh
- [ ] Ghế VIP có màu vàng
- [ ] Ghế couple có màu hồng
- [ ] Ghế booked có opacity thấp
- [ ] Ghế selected có màu cam
- [ ] Layout responsive trên mobile
- [ ] Click ghế hoạt động mượt mà

## Lưu ý quan trọng

1. **Không thay đổi SeatAreaClassic.tsx** trừ khi thực sự cần thiết
2. **Luôn sử dụng dữ liệu mẫu** để test trước khi deploy
3. **Đảm bảo cấu trúc dữ liệu** đúng format
4. **Kiểm tra responsive** trên các thiết bị khác nhau
5. **Test các trường hợp edge case** (ghế trống, ghế đầy, v.v.)

## Troubleshooting

### Vấn đề thường gặp

1. **Layout bị lệch**

   - Kiểm tra dữ liệu ghế có đủ số lượng không
   - Đảm bảo ID ghế đúng format (A1, B2, v.v.)

2. **VIP area không hiển thị**

   - Kiểm tra ghế D4-G11 có type "vip" không
   - Đảm bảo CSS không bị override

3. **Click ghế không hoạt động**

   - Kiểm tra callback onSeatSelect
   - Đảm bảo ghế không có status "booked"

4. **Màu sắc không đúng**
   - Kiểm tra type của ghế
   - Đảm bảo không có CSS global override

### Liên hệ hỗ trợ

Nếu gặp vấn đề, hãy:

1. Kiểm tra console log
2. Sử dụng trang test để reproduce
3. Chụp ảnh màn hình lỗi
4. Gửi thông tin chi tiết cho team dev

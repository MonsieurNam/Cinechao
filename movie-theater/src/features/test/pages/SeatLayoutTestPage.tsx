import SeatAreaClassic from "@/features/selling/components/SeatAreaClassic";
import {
  generateSeatsWithBookings,
  sampleSeatData,
} from "@/features/shared/data/cinemaRooms/sampleSeatData";
import type { Seat } from "@/types";
import React, { useState } from "react";

const SeatLayoutTestPage: React.FC = () => {
  const [seats, setSeats] = useState<Seat[]>(sampleSeatData);
  const [selectedSeatIds, setSelectedSeatIds] = useState<string[]>([]);
  const [testCase, setTestCase] = useState<string>("default");

  // Xử lý click ghế
  const handleSelectSeat = (seatId: string) => {
    setSelectedSeatIds((prev) =>
      prev.includes(seatId)
        ? prev.filter((id) => id !== seatId)
        : [...prev, seatId]
    );
  };

  // Các test case khác nhau
  const testCases = {
    default: () => {
      setSeats(sampleSeatData);
      setSelectedSeatIds([]);
      setTestCase("default");
    },
    withBookings: () => {
      setSeats(generateSeatsWithBookings());
      setSelectedSeatIds([]);
      setTestCase("withBookings");
    },
    withSelections: () => {
      setSeats(sampleSeatData);
      setSelectedSeatIds(["D5", "D6", "E7", "F8", "K1", "K2"]);
      setTestCase("withSelections");
    },
    mixed: () => {
      const mixedSeats = generateSeatsWithBookings();
      setSeats(mixedSeats);
      setSelectedSeatIds(["A1", "B3", "C5", "D7", "E9", "F11"]);
      setTestCase("mixed");
    },
  };

  return (
    <div className="w-full min-h-screen flex flex-col items-center py-10 bg-gradient-to-b from-white to-slate-100">
      <div className="w-full max-w-6xl">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-gray-800 mb-4">
            Seat Layout Test Page
          </h1>
          <p className="text-gray-600 mb-6">
            Test các trường hợp khác nhau của layout ghế để đảm bảo giao diện
            luôn đẹp
          </p>

          {/* Test Controls */}
          <div className="flex flex-wrap justify-center gap-3 mb-6">
            <button
              onClick={testCases.default}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                testCase === "default"
                  ? "bg-orange-500 text-white"
                  : "bg-gray-200 text-gray-700 hover:bg-gray-300"
              }`}
            >
              Default Layout
            </button>
            <button
              onClick={testCases.withBookings}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                testCase === "withBookings"
                  ? "bg-orange-500 text-white"
                  : "bg-gray-200 text-gray-700 hover:bg-gray-300"
              }`}
            >
              With Bookings
            </button>
            <button
              onClick={testCases.withSelections}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                testCase === "withSelections"
                  ? "bg-orange-500 text-white"
                  : "bg-gray-200 text-gray-700 hover:bg-gray-300"
              }`}
            >
              With Selections
            </button>
            <button
              onClick={testCases.mixed}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                testCase === "mixed"
                  ? "bg-orange-500 text-white"
                  : "bg-gray-200 text-gray-700 hover:bg-gray-300"
              }`}
            >
              Mixed State
            </button>
          </div>

          {/* Current Test Info */}
          <div className="bg-white rounded-lg p-4 shadow-md mb-6">
            <h3 className="font-semibold text-gray-800 mb-2">
              Current Test: {testCase}
            </h3>
            <div className="text-sm text-gray-600 space-y-1">
              <div>Total Seats: {seats.length}</div>
              <div>
                Available:{" "}
                {seats.filter((s) => s.status === "available").length}
              </div>
              <div>
                Booked: {seats.filter((s) => s.status === "booked").length}
              </div>
              <div>Selected: {selectedSeatIds.length}</div>
              <div>
                VIP Seats: {seats.filter((s) => s.type === "vip").length}
              </div>
              <div>
                Couple Seats: {seats.filter((s) => s.type === "couple").length}
              </div>
            </div>
          </div>
        </div>

        {/* Seat Layout */}
        <div className="w-full">
          <SeatAreaClassic
            seats={seats}
            selectedSeatIds={selectedSeatIds}
            onSeatSelect={handleSelectSeat}
          />
        </div>

        {/* Instructions */}
        <div className="mt-8 bg-blue-50 rounded-lg p-6">
          <h3 className="font-semibold text-blue-800 mb-3">
            Hướng dẫn kiểm tra:
          </h3>
          <ul className="text-blue-700 space-y-2 text-sm">
            <li>
              • <strong>VIP Center Area:</strong> Kiểm tra vùng màu xanh lá
              (D4-G11) hiển thị đúng
            </li>
            <li>
              • <strong>Seat Types:</strong> Ghế VIP màu vàng, Couple màu hồng,
              Standard màu xám
            </li>
            <li>
              • <strong>Seat Status:</strong> Ghế booked có opacity thấp,
              selected có màu cam
            </li>
            <li>
              • <strong>Layout:</strong> Ghế được chia thành 3 sections với
              aisles ở giữa
            </li>
            <li>
              • <strong>Responsive:</strong> Layout đẹp trên các kích thước màn
              hình khác nhau
            </li>
            <li>
              • <strong>Interactions:</strong> Click ghế hoạt động mượt mà,
              không có lỗi console
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default SeatLayoutTestPage;

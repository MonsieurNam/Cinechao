import SeatAreaClassic from "@/features/selling/components/SeatAreaClassic";
import { sampleSeatData } from "@/features/shared/data/cinemaRooms/sampleSeatData";
import type { Seat } from "@/types";
import React, { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

const CinemaRoomLayoutPage: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [seats, setSeats] = useState<Seat[]>(sampleSeatData);
  const [selectedSeatIds, setSelectedSeatIds] = useState<string[]>([]);
  const [showSeatModal, setShowSeatModal] = useState(false);
  const [showInactiveModal, setShowInactiveModal] = useState(false);
  const [hasChange, setHasChange] = useState(false);
  const [saving, setSaving] = useState(false);

  // Lấy ghế đang chọn (chỉ lấy ghế đầu tiên trong selectedSeatIds)
  const selectedSeat = seats.find((s) => s.id === selectedSeatIds[0]);

  // Xử lý click ghế
  const handleSelectSeat = (seatId: string) => {
    const seat = seats.find((s) => s.id === seatId);
    if (!seat) return;
    // Không cho click nếu ghế đã inactive
    if (seat.status === "booked") return;
    setSelectedSeatIds([seatId]);
    setShowSeatModal(true);
  };

  // Đổi trạng thái ghế (cập nhật hasChange)
  const handleChangeSeatStatus = (status: "available" | "booked") => {
    setSeats((prev) =>
      prev.map((s) => (s.id === selectedSeatIds[0] ? { ...s, status } : s))
    );
    setShowSeatModal(false);
    setSelectedSeatIds([]);
    setHasChange(true);
  };

  // Đổi loại ghế (cập nhật hasChange)
  const handleChangeSeatType = (type: "standard" | "vip") => {
    setSeats((prev) =>
      prev.map((s) => (s.id === selectedSeatIds[0] ? { ...s, type } : s))
    );
    setShowSeatModal(false);
    setSelectedSeatIds([]);
    setHasChange(true);
  };

  // Lưu thay đổi (giả lập lưu)
  const handleSaveChanges = () => {
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      setHasChange(false);
      // Có thể thêm logic gọi API ở đây
    }, 1000);
  };

  // Lấy danh sách ghế inactive
  const inactiveSeats = seats.filter((s) => s.status === "booked");

  // Chuyển ghế inactive sang active từ modal
  const handleReactivateSeat = (seatId: string) => {
    setSeats((prev) =>
      prev.map((s) => (s.id === seatId ? { ...s, status: "available" } : s))
    );
    setHasChange(true);
  };

  return (
    <div className="w-full min-h-screen flex flex-col items-center py-10 bg-gradient-to-b from-white to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <div className="flex items-center w-full max-w-5xl mb-8 px-2 justify-between">
        <button
          className="text-orange-600 font-semibold hover:underline dark:text-orange-400"
          onClick={() => navigate(-1)}
        >
          ← Back
        </button>
        <h1 className="text-2xl font-bold text-center flex-1">
          Room Layout - Room {id}
        </h1>
        <div className="flex gap-3">
          <button
            className="px-4 py-2 rounded bg-orange-500 text-white font-semibold hover:bg-orange-600 shadow transition disabled:opacity-60 disabled:cursor-not-allowed dark:bg-orange-600 dark:hover:bg-orange-700"
            onClick={handleSaveChanges}
            disabled={!hasChange || saving}
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
          <button
            className="px-4 py-2 rounded bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold border border-gray-300 shadow dark:bg-gray-700 dark:hover:bg-gray-600 dark:text-gray-100 dark:border-gray-600"
            onClick={() => setShowInactiveModal(true)}
          >
            Show Inactive Seats
          </button>
        </div>
      </div>
      <div className="w-full max-w-5xl">
        <SeatAreaClassic
          seats={seats}
          selectedSeatIds={[]}
          onSeatSelect={handleSelectSeat}
        />
      </div>
      {/* Modal xem/chỉnh ghế */}
      {showSeatModal && selectedSeat && (
        <div
          className="fixed inset-0 bg-black/30 dark:bg-black/60 flex items-center justify-center z-50"
          onClick={() => setShowSeatModal(false)}
        >
          <div
            className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl p-6 w-full max-w-xs flex flex-col gap-5 relative border border-orange-100 dark:border-slate-700"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-col items-center gap-2">
              {/* Icon loại ghế */}
              {selectedSeat.type === "vip" ? (
                <span className="text-yellow-500 text-3xl">★</span>
              ) : selectedSeat.type === "couple" ? (
                <span className="text-pink-500 text-3xl">♥</span>
              ) : (
                <span className="text-gray-400 text-3xl">●</span>
              )}
              <h2 className="text-xl font-bold text-orange-600 mb-1 dark:text-orange-400">
                Seat Info
              </h2>
            </div>
            <div className="text-center text-gray-700 text-base mb-2 space-y-1 dark:text-gray-200">
              <div>
                <b>ID:</b> {selectedSeat.id}
              </div>
              <div>
                <b>Type:</b> {selectedSeat.type}
              </div>
              <div>
                <b>Status:</b>{" "}
                <span
                  className={
                    selectedSeat.status === "available"
                      ? "text-green-600 font-semibold dark:text-green-400"
                      : "text-gray-500 font-semibold dark:text-gray-400"
                  }
                >
                  {selectedSeat.status === "available" ? "Active" : "Inactive"}
                </span>
              </div>
            </div>
            {/* Đổi trạng thái và loại ghế bằng button */}
            <div className="flex flex-col gap-3">
              <div className="flex gap-2 justify-center">
                <button
                  className={`px-4 py-2 rounded font-semibold transition ${
                    selectedSeat.status === "available"
                      ? "bg-green-500 text-white dark:bg-green-600"
                      : "bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-200"
                  }`}
                  onClick={() => handleChangeSeatStatus("available")}
                  disabled={selectedSeat.status === "available"}
                >
                  Active
                </button>
                <button
                  className={`px-4 py-2 rounded font-semibold transition ${
                    selectedSeat.status === "booked"
                      ? "bg-red-500 text-white dark:bg-red-600"
                      : "bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-200"
                  }`}
                  onClick={() => handleChangeSeatStatus("booked")}
                  disabled={selectedSeat.status === "booked"}
                >
                  Inactive
                </button>
              </div>
              {/* Nếu là couple thì không cho đổi loại ghế */}
              {selectedSeat.type !== "couple" && (
                <div className="flex gap-2 justify-center">
                  <button
                    className={`px-4 py-2 rounded font-semibold transition ${
                      selectedSeat.type === "standard"
                        ? "bg-orange-500 text-white dark:bg-orange-600"
                        : "bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-200"
                    }`}
                    onClick={() => handleChangeSeatType("standard")}
                    disabled={selectedSeat.type === "standard"}
                  >
                    Normal
                  </button>
                  <button
                    className={`px-4 py-2 rounded font-semibold transition ${
                      selectedSeat.type === "vip"
                        ? "bg-orange-500 text-white dark:bg-orange-600"
                        : "bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-200"
                    }`}
                    onClick={() => handleChangeSeatType("vip")}
                    disabled={selectedSeat.type === "vip"}
                  >
                    VIP
                  </button>
                </div>
              )}
            </div>
            <div className="flex gap-2 justify-end mt-2">
              <button
                type="button"
                onClick={() => {
                  setShowSeatModal(false);
                  setSelectedSeatIds([]);
                }}
                className="px-4 py-2 rounded bg-gray-200 hover:bg-gray-300 text-sm font-medium dark:bg-gray-700 dark:hover:bg-gray-600 dark:text-gray-100"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Modal hiển thị danh sách ghế inactive */}
      {showInactiveModal && (
        <div
          className="fixed inset-0 bg-black/30 dark:bg-black/60 flex items-center justify-center z-50"
          onClick={() => setShowInactiveModal(false)}
        >
          <div
            className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl p-6 w-full max-w-md flex flex-col gap-5 relative border border-orange-100 dark:border-slate-700"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-xl font-bold text-orange-600 mb-2 text-center dark:text-orange-400">
              Inactive Seats
            </h2>
            {inactiveSeats.length === 0 ? (
              <div className="text-center text-gray-500 dark:text-gray-300">
                No inactive seats.
              </div>
            ) : (
              <div className="grid grid-cols-4 gap-3">
                {inactiveSeats.map((seat) => (
                  <button
                    key={seat.id}
                    className="px-3 py-2 rounded bg-gray-300 hover:bg-green-500 hover:text-white font-semibold text-sm transition dark:bg-gray-700 dark:hover:bg-green-600"
                    onClick={() => handleReactivateSeat(seat.id)}
                  >
                    {seat.id}
                  </button>
                ))}
              </div>
            )}
            <button
              className="mt-4 px-4 py-2 rounded bg-gray-200 hover:bg-gray-300 text-gray-800 font-medium dark:bg-gray-700 dark:hover:bg-gray-600 dark:text-gray-100"
              onClick={() => setShowInactiveModal(false)}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CinemaRoomLayoutPage;

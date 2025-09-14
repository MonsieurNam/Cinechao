import type { Seat } from "@/types";
import React, { useEffect, useRef, useState } from "react";

interface SeatPriceManagerProps {
  seats: Seat[];
  open: boolean;
  onClose: () => void;
  onUpdatePrices: (prices: Record<string, number>) => void;
  anchorRef: React.RefObject<HTMLButtonElement>;
}

const SEAT_TYPES = [
  { type: "normal", label: "Normal" },
  { type: "vip", label: "VIP" },
  { type: "couple", label: "Couple" },
];

const defaultPrices: Record<string, number> = {
  normal: 2,
  vip: 2.5,
  couple: 2.8,
};

const SeatPriceManager: React.FC<SeatPriceManagerProps> = ({
  seats,
  open,
  onClose,
  onUpdatePrices,
  anchorRef,
}) => {
  // Lấy giá hiện tại từ seats, nếu không có thì lấy default
  const getCurrentPrice = (type: string) => {
    const found = seats.find((s) => s.type === type);
    return found ? found.price : defaultPrices[type];
  };

  const initialPrices = {
    normal: getCurrentPrice("normal"),
    vip: getCurrentPrice("vip"),
    couple: getCurrentPrice("couple"),
  };

  const [prices, setPrices] = useState<Record<string, number>>(initialPrices);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const modalRef = useRef<HTMLDivElement>(null);

  // Check if there are any changes
  const hasChanges = () => {
    return Object.keys(prices).some(
      (key) => prices[key] !== initialPrices[key as keyof typeof initialPrices]
    );
  };

  // Đóng modal khi click ra ngoài
  useEffect(() => {
    if (!open) return;
    const handleClick = (e: MouseEvent) => {
      if (
        modalRef.current &&
        !modalRef.current.contains(e.target as Node) &&
        anchorRef.current &&
        !anchorRef.current.contains(e.target as Node)
      ) {
        onClose();
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open, onClose, anchorRef]);

  if (!open) return null;

  // Tính vị trí modal dưới anchor, không tràn phải
  let style: React.CSSProperties = {
    position: "fixed",
    zIndex: 1000,
    minWidth: 340,
    top: "50%",
    left: "50%",
    transform: "translate(-50%, -50%)",
  };
  if (anchorRef.current) {
    const rect = anchorRef.current.getBoundingClientRect();
    const modalWidth = 340;
    let left = rect.left + window.scrollX;
    // Nếu modal tràn phải, dịch sang trái
    if (left + modalWidth > window.innerWidth - 16) {
      left = window.innerWidth - modalWidth - 16;
    }
    style = {
      ...style,
      top: rect.bottom + window.scrollY + 8,
      left,
    };
  }

  const handleChange = (type: string, value: number) => {
    setPrices((prev) => ({ ...prev, [type]: value }));
  };

  const handleSave = () => {
    setLoading(true);
    setTimeout(() => {
      onUpdatePrices(prices);
      setLoading(false);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 2000);
      onClose();
    }, 600); // Giả lập delay
  };

  return (
    <div
      ref={modalRef}
      style={style}
      className="bg-white rounded-xl shadow-xl p-6 min-w-[320px] border border-orange-200"
    >
      <h2 className="text-lg font-bold mb-4 text-orange-600">
        Manage Seat Prices
      </h2>
      <div className="space-y-4">
        {SEAT_TYPES.map(({ type, label }) => (
          <div key={type} className="flex items-center gap-4">
            <span className="w-24 font-medium">{label}</span>
            <div className="flex items-center gap-2">
              <button
                className="px-2 py-1 rounded bg-gray-200 hover:bg-gray-300 text-lg"
                onClick={() =>
                  handleChange(type, Math.max(0, prices[type] - 1))
                }
                disabled={prices[type] <= 0 || loading}
              >
                -
              </button>
              <input
                type="number"
                className="border rounded px-2 py-1 w-20 text-center"
                value={prices[type]}
                min={0}
                onChange={(e) =>
                  handleChange(type, Math.max(0, Number(e.target.value)))
                }
                disabled={loading}
              />
              <button
                className="px-2 py-1 rounded bg-gray-200 hover:bg-gray-300 text-lg"
                onClick={() => handleChange(type, prices[type] + 1)}
                disabled={loading}
              >
                +
              </button>
              <span className="ml-2 text-gray-500">$</span>
            </div>
          </div>
        ))}
      </div>
      <div className="flex gap-2 justify-end mt-6">
        <button
          className="px-5 py-2 rounded bg-orange-500 text-white font-semibold hover:bg-orange-600 transition disabled:opacity-50 disabled:cursor-not-allowed"
          onClick={handleSave}
          disabled={loading || !hasChanges()}
        >
          {loading ? "Saving..." : "Save changes"}
        </button>
        <button
          className="px-4 py-2 rounded bg-gray-200 hover:bg-gray-300 text-sm font-medium"
          onClick={onClose}
        >
          Close
        </button>
      </div>
      {success && (
        <div className="mt-4 text-green-600 font-medium text-center animate-pulse">
          ✅ Seat prices updated successfully!
        </div>
      )}
    </div>
  );
};

export default SeatPriceManager;

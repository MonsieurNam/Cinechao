import type { CinemaRoom } from "@/services/cinema";
import React, { useState } from "react";

interface RenameRoomModalProps {
  open: boolean;
  onClose: () => void;
  onRename: (roomId: number, newName: string) => void;
  room: CinemaRoom | null;
  isLoading?: boolean;
}

const RenameRoomModal: React.FC<RenameRoomModalProps> = ({
  open,
  onClose,
  onRename,
  room,
  isLoading = false,
}) => {
  const [newName, setNewName] = useState(room?.cinema_room_name || "");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!room || !newName.trim()) return;
    onRename(room.cinema_room_id, newName.trim());
  };

  // Reset form when room changes
  React.useEffect(() => {
    if (room) {
      setNewName(room.cinema_room_name);
    }
  }, [room]);

  if (!open || !room) return null;

  return (
    <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-2xl p-6 min-w-[320px] max-w-[400px] w-full animate-fadeIn">
        <h2 className="text-xl font-bold mb-4 text-orange-600 text-center">
          Rename Cinema Room
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">
              Current Name
            </label>
            <div className="p-3 bg-gray-50 rounded border text-gray-600">
              {room.cinema_room_name}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">New Name</label>
            <input
              type="text"
              className="w-full border border-slate-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-400 transition"
              placeholder="Enter new room name..."
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              required
              disabled={isLoading}
            />
          </div>

          <div className="flex gap-3 justify-end mt-6">
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="px-4 py-2 rounded bg-gray-200 hover:bg-gray-300 font-medium disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={
                isLoading ||
                !newName.trim() ||
                newName.trim() === room.cinema_room_name
              }
              className="px-4 py-2 rounded bg-orange-600 text-white hover:bg-orange-700 font-semibold shadow disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? "Renaming..." : "Rename"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RenameRoomModal;

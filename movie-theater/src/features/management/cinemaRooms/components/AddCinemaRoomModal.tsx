import React, { useState } from "react";

interface AddCinemaRoomModalProps {
  open: boolean;
  onClose: () => void;
  onAdd: (name: string) => void;
}

const AddCinemaRoomModal: React.FC<AddCinemaRoomModalProps> = ({
  open,
  onClose,
  onAdd,
}) => {
  const [name, setName] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onAdd(name.trim());
    setName("");
    onClose();
  };

  if (!open) return null;
  return (
    <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl shadow-2xl p-5 flex flex-col gap-4 min-w-[280px] max-w-[400px] w-full animate-fadeIn"
      >
        <h2 className="text-2xl font-bold mb-2 text-center text-orange-600 tracking-wide">
          Add Cinema Room
        </h2>
        <div className="flex flex-col gap-3">
          <label className="block text-sm font-medium mb-1">Room Name</label>
          <input
            className="border border-slate-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-400 transition"
            placeholder="Room name..."
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>
        <div className="flex gap-3 justify-end mt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded bg-gray-200 hover:bg-gray-300 font-medium"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 rounded bg-orange-600 text-white hover:bg-orange-700 font-semibold shadow"
          >
            Add
          </button>
        </div>
      </form>
    </div>
  );
};

interface DeleteCinemaRoomModalProps {
  open: boolean;
  onClose: () => void;
  onDelete: () => void;
  roomName: string;
}

export const DeleteCinemaRoomModal: React.FC<DeleteCinemaRoomModalProps> = ({
  open,
  onClose,
  onDelete,
  roomName,
}) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-2xl p-8 min-w-[340px] max-w-[95vw] w-full animate-fadeIn flex flex-col gap-6">
        <h2 className="text-xl font-bold text-center text-red-600">
          Delete Cinema Room
        </h2>
        <div className="text-center text-gray-700 text-base mb-2">
          Are you sure you want to delete{" "}
          <span className="font-semibold text-black">{roomName}</span>?
        </div>
        <div className="flex gap-3 justify-end mt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded bg-gray-200 hover:bg-gray-300 font-medium"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onDelete}
            className="px-4 py-2 rounded bg-red-600 text-white hover:bg-red-700 font-semibold shadow"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddCinemaRoomModal;

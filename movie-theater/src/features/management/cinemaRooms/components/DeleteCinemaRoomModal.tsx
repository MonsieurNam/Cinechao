import React from "react";

interface DeleteCinemaRoomModalProps {
  open: boolean;
  onClose: () => void;
  onDelete: () => void;
  roomName: string;
}

const DeleteCinemaRoomModal: React.FC<DeleteCinemaRoomModalProps> = ({
  open,
  onClose,
  onDelete,
  roomName,
}) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-sm animate-fadeIn flex flex-col gap-4">
        <h2 className="text-lg font-bold text-center text-red-600 mb-1">
          Delete Room
        </h2>
        <div className="text-center text-gray-700 text-sm mb-2">
          Are you sure you want to delete{" "}
          <span className="font-semibold text-black">{roomName}</span>?
        </div>
        <div className="flex gap-2 justify-end mt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 rounded bg-gray-200 hover:bg-gray-300 text-sm font-medium"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onDelete}
            className="px-3 py-1.5 rounded bg-red-600 text-white hover:bg-red-700 text-sm font-semibold shadow"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeleteCinemaRoomModal;

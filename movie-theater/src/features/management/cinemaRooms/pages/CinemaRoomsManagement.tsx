import type { CinemaRoom, SeatType } from "@/services/cinema";
import { cinemaService } from "@/services/cinema";
import React, { useEffect, useRef, useState } from "react";
import { FaVideo } from "react-icons/fa";
import { toast } from "react-toastify";
import AddCinemaRoomModal from "../components/AddCinemaRoomModal";
import DeleteCinemaRoomModal from "../components/DeleteCinemaRoomModal";
import RenameRoomModal from "../components/RenameRoomModal";
import SeatPriceManager from "../components/SeatPriceManager";

const CinemaRoomsManagement: React.FC = () => {
  const [allCinemaRooms, setAllCinemaRooms] = useState<CinemaRoom[]>([]);
  const [allSeatTypes, setAllSeatTypes] = useState<SeatType[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [showRename, setShowRename] = useState(false);
  const [deleteRoomIdx, setDeleteRoomIdx] = useState<number | null>(null);
  const [selectedRoom, setSelectedRoom] = useState<CinemaRoom | null>(null);
  const [showPriceModal, setShowPriceModal] = useState(false);
  const [isRenaming, setIsRenaming] = useState(false);
  const priceBtnRef = useRef<HTMLButtonElement>(null);

  // Load cinema rooms và seat types
  const loadData = async () => {
    setLoading(true);
    try {
      const [roomsResponse, seatTypesResponse] = await Promise.all([
        cinemaService.getCinemaRooms(),
        cinemaService.getSeatTypes(),
      ]);

      setAllCinemaRooms(roomsResponse.data || []);
      setAllSeatTypes(seatTypesResponse.data || []);
    } catch (error) {
      toast.error("Failed to load cinema rooms");
      console.error("Error loading data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAddRoom = async (name: string) => {
    try {
      await cinemaService.createCinemaRoom({ cinema_room_name: name });
      toast.success("Cinema room created successfully");
      loadData(); // Reload data
    } catch (error) {
      toast.error("Failed to create cinema room");
      console.error("Error creating room:", error);
    }
  };

  const handleDeleteRoom = () => {
    if (deleteRoomIdx !== null) {
      setAllCinemaRooms(
        allCinemaRooms.filter((_, idx) => idx !== deleteRoomIdx)
      );
      setShowDelete(false);
      setDeleteRoomIdx(null);
    }
  };

  const handleRename = async (roomId: number, newName: string) => {
    try {
      setIsRenaming(true);
      await cinemaService.updateCinemaRoom(roomId, {
        cinema_room_name: newName,
      });
      toast.success("Room renamed successfully");
      loadData(); // Reload data
      setShowRename(false);
      setSelectedRoom(null);
    } catch (error) {
      toast.error("Failed to rename room");
      console.error("Error renaming room:", error);
    } finally {
      setIsRenaming(false);
    }
  };

  const openRenameModal = (room: CinemaRoom) => {
    setSelectedRoom(room);
    setShowRename(true);
  };

  // Convert seat types to format expected by SeatPriceManager
  const seatTypesForManager = allSeatTypes.map((seatType) => ({
    id: seatType.seat_type_id.toString(),
    seatId: seatType.seat_type_id,
    code: seatType.seat_type_name,
    type: seatType.seat_type_name.toLowerCase() as "normal" | "vip" | "couple",
    price: seatType.price,
    status: "available" as "available" | "booked" | "held",
    position: "normal" as
      | "normal"
      | "left-edge"
      | "right-edge"
      | "aisle-left"
      | "aisle-right",
  }));

  // Handle price updates
  const handleUpdatePrices = async (prices: Record<string, number>) => {
    try {
      // Update each seat type price
      const updatePromises = allSeatTypes.map((seatType) => {
        const newPrice = prices[seatType.seat_type_name.toLowerCase()];
        if (newPrice !== undefined && newPrice !== seatType.price) {
          return cinemaService.updateSeatTypePrice(seatType.seat_type_id, {
            price: newPrice,
          });
        }
        return Promise.resolve();
      });

      await Promise.all(updatePromises);
      toast.success("Seat prices updated successfully");
      loadData(); // Reload data to get updated prices
    } catch (error) {
      toast.error("Failed to update seat prices");
      console.error("Error updating prices:", error);
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="w-full min-h-screen flex flex-col items-center py-10 bg-gradient-to-b from-white to-slate-100 dark:from-slate-900 dark:to-slate-800">
      {/* Nút quản lý giá ghế và Add Room cùng hàng */}
      <div className="w-full max-w-5xl flex justify-end items-center mb-10 px-2 gap-4 relative">
        <button
          ref={priceBtnRef}
          className="px-5 py-2 rounded bg-orange-500 text-white font-semibold hover:bg-orange-600 shadow transition dark:bg-orange-600 dark:hover:bg-orange-700"
          onClick={() => setShowPriceModal((prev) => !prev)}
        >
          Manage Seat Prices
        </button>
        <button
          className="bg-orange-600 hover:bg-orange-700 text-white font-semibold px-5 py-2 rounded-lg shadow transition dark:bg-orange-700 dark:hover:bg-orange-800"
          onClick={() => setShowAdd(true)}
        >
          + Add Room
        </button>
        <SeatPriceManager
          seats={seatTypesForManager}
          open={showPriceModal}
          onClose={() => setShowPriceModal(false)}
          onUpdatePrices={handleUpdatePrices}
          anchorRef={priceBtnRef}
        />
      </div>
      <h1 className="text-3xl font-bold mb-6 text-gray-900 dark:text-gray-100">
        Cinema Room Management
      </h1>
      <AddCinemaRoomModal
        open={showAdd}
        onClose={() => setShowAdd(false)}
        onAdd={(name: string) => handleAddRoom(name)}
      />
      <DeleteCinemaRoomModal
        open={showDelete}
        onClose={() => setShowDelete(false)}
        onDelete={handleDeleteRoom}
        roomName={
          deleteRoomIdx !== null
            ? allCinemaRooms[deleteRoomIdx]?.cinema_room_name
            : ""
        }
      />
      <RenameRoomModal
        open={showRename}
        onClose={() => {
          setShowRename(false);
          setSelectedRoom(null);
        }}
        onRename={handleRename}
        room={selectedRoom}
        isLoading={isRenaming}
      />
      <div className="w-full max-w-5xl grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-10 justify-center">
        {allCinemaRooms.length === 0 ? (
          <div className="col-span-full flex flex-col items-center justify-center py-20">
            <FaVideo className="text-6xl text-gray-300 mb-4 dark:text-gray-600" />
            <div className="text-xl font-semibold text-gray-500 dark:text-gray-400 mb-2">
              Không còn phòng chiếu nào để hiển thị!
            </div>
            <div className="text-base text-gray-400 dark:text-gray-500">
              Hãy thêm phòng chiếu mới để bắt đầu quản lý.
            </div>
          </div>
        ) : (
          allCinemaRooms.map((room) => (
            <div
              key={room.cinema_room_id}
              className="rounded-2xl shadow bg-white dark:bg-slate-800 flex flex-col items-center justify-center py-10 px-6 transition hover:shadow-xl border border-slate-100 hover:border-orange-200 dark:border-slate-700 dark:hover:border-orange-400"
            >
              <FaVideo className="text-orange-500 text-3xl mb-3" />
              <div className="text-lg font-bold text-orange-600 mb-1 dark:text-orange-400">
                No. {room.cinema_room_id}
              </div>
              <div className="text-2xl font-extrabold text-gray-900 mb-4 dark:text-gray-100">
                {room.cinema_room_name}
              </div>
              <button
                onClick={() => openRenameModal(room)}
                className="px-4 py-2 text-sm bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition font-medium"
              >
                Rename
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default CinemaRoomsManagement;

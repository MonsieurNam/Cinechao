/* eslint-disable react-hooks/exhaustive-deps */

import { useEffect, useMemo, useState } from "react";

import type { Showtime } from "@/features/management/showtime/types/showtime";
import cinemaService, { CinemaRoom } from "@/services/cinema";
import { DatePicker } from "../components/DatePicker";
import ShowtimeBlock from "../components/ShowtimeBlock";
import ShowtimeRoom from "../components/ShowtimeRoom";
import TimeColumn from "../components/TimeColumn";
import { useShowtimeCalendar } from "../hooks/useShowtimeCalendar ";

const ShowtimePage = () => {
  const [selectedDate, setSelectedDate] = useState(
    () => new Date().toISOString().split("T")[0]
  );
  const [rooms, setRooms] = useState<CinemaRoom[]>([]);
  const [roomsLoading, setRoomsLoading] = useState(true);

  const { data: allShowtimes, loading, error, execute } = useShowtimeCalendar();

  // Load cinema rooms
  useEffect(() => {
    const loadRooms = async () => {
      try {
        setRoomsLoading(true);
        const response = await cinemaService.getCinemaRooms();
        setRooms(response.data || []);
      } catch (error) {
        console.error("Error loading cinema rooms:", error);
      } finally {
        setRoomsLoading(false);
      }
    };

    loadRooms();
  }, []);

  // Gọi API 1 lần duy nhất khi load page
  useEffect(() => {
    execute();
  }, []);

  // Lọc showtimes theo ngày được chọn
  const showtimes: Showtime[] = useMemo(() => {
    if (!allShowtimes) return [];
    return allShowtimes.filter((s) => s.startTime.startsWith(selectedDate));
  }, [allShowtimes, selectedDate]);

  return (
    <div className="flex flex-col h-full w-full">
      {/* Header */}
      <div className="w-full p-6 border-b flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
            Showtime Management
          </h1>
          <p className="text-slate-600 dark:text-slate-400 mt-2">
            Manage all showtimes for your movies and rooms
          </p>
        </div>
        <DatePicker selectedDate={selectedDate} onChange={setSelectedDate} />
      </div>

      {/* Main content */}
      <div className="flex-1 overflow-x-auto flex">
        <TimeColumn />
        <div className="relative flex min-h-[1440px]">
          {(loading || roomsLoading) && (
            <p className="p-4 text-sm text-gray-500">
              Loading showtimes and rooms...
            </p>
          )}
          {error && <p className="p-4 text-sm text-red-500">Error: {error}</p>}

          {!loading &&
            !error &&
            !roomsLoading &&
            rooms.map((room) => (
              <ShowtimeRoom
                key={room.cinema_room_id}
                roomName={room.cinema_room_name}
              >
                {showtimes
                  .filter((s) => s.cinema_room_id === room.cinema_room_id)
                  .map((s, idx) => (
                    <ShowtimeBlock key={idx} showtime={s} />
                  ))}
              </ShowtimeRoom>
            ))}
        </div>
      </div>
    </div>
  );
};

export default ShowtimePage;

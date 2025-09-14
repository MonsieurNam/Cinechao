import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/ui/date-picker";
import { Label } from "@/components/ui/label";
import MiniLoadingOverlay from "@/components/ui/MiniLoadingOverlay";
import type { CinemaRoom, ShowtimeData } from "@/services/showtime";
import { format, parse } from "date-fns";
import React from "react";
import * as FaIcons from "react-icons/fa";
import CinemaRoomSelector from "./CinemaRoomSelector";

interface ShowtimeManagerProps {
  value: ShowtimeData[];
  onChange: (showtimes: ShowtimeData[]) => void;
  error?: string;
  cinemaRooms: CinemaRoom[];
  failedShowtimes?: Array<{
    success: boolean;
    error?: string;
    input?: ShowtimeData;
  }>;
  loading?: boolean;
}

// Helper function to get cinema room info
const getCinemaRoomInfo = (roomId: string, cinemaRooms: CinemaRoom[]) => {
  return cinemaRooms.find((room) => room.cinema_room_id.toString() === roomId);
};

const ShowtimeManager: React.FC<ShowtimeManagerProps> = ({
  value,
  onChange,
  error,
  cinemaRooms,
  failedShowtimes = [],
  loading = false,
}) => {
  // Separate state for current selection (not stored in form until added)
  const [currentCinemaRoom, setCurrentCinemaRoom] = React.useState("");
  const [selectedDate, setSelectedDate] = React.useState("");
  const [selectedHour, setSelectedHour] = React.useState("");
  const [selectedMinute, setSelectedMinute] = React.useState("");
  const [selectedPeriod, setSelectedPeriod] = React.useState<"AM" | "PM">("AM");

  // Time options
  const hours = Array.from({ length: 12 }, (_, i) => i + 1);
  const minutes = [0, 15, 30, 45];

  const addShowtime = () => {
    if (
      selectedDate &&
      selectedHour &&
      selectedMinute !== "" &&
      currentCinemaRoom
    ) {
      // Convert to 24-hour format
      let hour24 = parseInt(selectedHour);
      if (selectedPeriod === "PM" && hour24 !== 12) hour24 += 12;
      if (selectedPeriod === "AM" && hour24 === 12) hour24 = 0;

      const timeString = `${hour24.toString().padStart(2, "0")}:${selectedMinute
        .toString()
        .padStart(2, "0")}`;

      const showtime: ShowtimeData = {
        cinema_room_id: parseInt(currentCinemaRoom),
        date: selectedDate,
        time: timeString,
      };

      // Check for duplicates (same date, time, AND room)
      const isDuplicate = value.some(
        (s) =>
          s.date === showtime.date &&
          s.time === showtime.time &&
          s.cinema_room_id === showtime.cinema_room_id
      );

      if (!isDuplicate) {
        onChange([...value, showtime]);
        // Reset time selections but keep room and date for easy adding
        setSelectedHour("");
        setSelectedMinute("");
      }
    }
  };

  const removeShowtime = (index: number) => {
    onChange(value.filter((_, i) => i !== index));
  };

  const removeFailedShowtimes = () => {
    const failedInputs = failedShowtimes
      .map((failed) => failed.input)
      .filter(Boolean);
    const newShowtimes = value.filter(
      (showtime) =>
        !failedInputs.some(
          (failed) =>
            failed?.cinema_room_id === showtime.cinema_room_id &&
            failed?.date === showtime.date &&
            failed?.time === showtime.time
        )
    );
    onChange(newShowtimes);
  };

  const formatDateTime = (date: string, time: string) => {
    const dateObj = new Date(`${date}T${time}`);
    return {
      date: dateObj.toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
      }),
      time: dateObj.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };
  };

  return (
    <div className="w-full relative">
      <MiniLoadingOverlay show={loading} />
      {/* Cinema Room & Date Selection */}
      <div className="mb-6">
        <div className="flex flex-col lg:flex-row gap-6 items-stretch">
          {/* Cinema Room */}
          <div className="flex-1 min-w-[220px] flex flex-col lg:flex-row lg:items-center gap-2">
            <Label className="text-sm font-medium text-slate-700 dark:text-slate-300 lg:mb-0 lg:w-40 w-full">
              Select Cinema Room <span className="text-red-500">*</span>
            </Label>
            <div className="flex-1">
              <CinemaRoomSelector
                value={currentCinemaRoom}
                onChange={setCurrentCinemaRoom}
                cinemaRooms={cinemaRooms}
              />
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                Choose cinema room for new showtimes
              </p>
            </div>
          </div>
          {/* Date Selection */}
          <div className="flex-1 min-w-[220px] flex flex-col lg:flex-row lg:items-center gap-2">
            <Label className="text-sm font-medium text-slate-700 dark:text-slate-300 lg:mb-0 lg:w-32 w-full">
              Select Date <span className="text-red-500">*</span>
            </Label>
            <div className="flex-1">
              <DatePicker
                date={
                  selectedDate
                    ? parse(selectedDate, "yyyy-MM-dd", new Date())
                    : undefined
                }
                onDateChange={(date) => {
                  setSelectedDate(date ? format(date, "yyyy-MM-dd") : "");
                }}
                placeholder="mm/dd/yyyy"
                className={`w-full`}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Time Picker */}
      <div className="space-y-4">
        <div>
          <div className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            Select Hour
          </div>
          <div className="grid grid-cols-6 gap-2">
            {hours.map((hour) => (
              <Button
                key={hour}
                type="button"
                variant={
                  selectedHour === hour.toString() ? "default" : "outline"
                }
                onClick={() => setSelectedHour(hour.toString())}
                className="h-12"
              >
                {hour}
              </Button>
            ))}
          </div>
        </div>

        <div>
          <div className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            Select Minutes
          </div>
          <div className="flex gap-2">
            <div className="flex-1 grid grid-cols-4 gap-2">
              {minutes.map((minute) => (
                <Button
                  key={minute}
                  type="button"
                  variant={
                    selectedMinute === minute.toString() ? "default" : "outline"
                  }
                  onClick={() => setSelectedMinute(minute.toString())}
                  className="h-12"
                >
                  :{minute.toString().padStart(2, "0")}
                </Button>
              ))}
            </div>

            <div className="flex gap-2">
              <Button
                type="button"
                variant={selectedPeriod === "AM" ? "default" : "outline"}
                onClick={() => setSelectedPeriod("AM")}
                className="h-12 w-16 text-sm font-medium"
              >
                AM
              </Button>
              <Button
                type="button"
                variant={selectedPeriod === "PM" ? "default" : "outline"}
                onClick={() => setSelectedPeriod("PM")}
                className="h-12 w-16 text-sm font-medium"
              >
                PM
              </Button>
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <Button
            type="button"
            onClick={addShowtime}
            disabled={
              !selectedDate ||
              !selectedHour ||
              selectedMinute === "" ||
              !currentCinemaRoom
            }
            className="h-12 w-36 bg-orange-500 hover:bg-orange-600 text-white font-medium"
          >
            <FaIcons.FaPlus className="w-4 h-4 mr-2" />
            ADD
          </Button>
        </div>
      </div>

      {/* Scheduled Showtimes - Enhanced Design */}
      {value.length > 0 && (
        <div className="mt-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h4 className="text-lg font-semibold text-slate-900 dark:text-white">
                Scheduled Showtimes
              </h4>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                {value.length} showtime{value.length !== 1 ? "s" : ""} scheduled
              </p>
            </div>
            <div className="flex items-center gap-3">
              {failedShowtimes.length > 0 && (
                <Button
                  type="button"
                  onClick={removeFailedShowtimes}
                  variant="outline"
                  size="sm"
                  className="border-red-300 text-red-600 hover:bg-red-50 dark:border-red-600 dark:text-red-400 dark:hover:bg-red-950/30"
                >
                  <FaIcons.FaTrash className="w-3 h-3 mr-1" />
                  Remove Failed ({failedShowtimes.length})
                </Button>
              )}
              <div className="flex items-center gap-2 px-3 py-1.5 bg-orange-100 dark:bg-orange-950/30 rounded-full">
                <FaIcons.FaClock className="w-3 h-3 text-orange-600 dark:text-orange-400" />
                <span className="text-sm font-medium text-orange-700 dark:text-orange-300">
                  {value.length} Sessions
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {value
              .sort((a, b) => {
                const dateCompare =
                  new Date(`${a.date}T${a.time}`).getTime() -
                  new Date(`${b.date}T${b.time}`).getTime();
                if (dateCompare !== 0) return dateCompare;
                const roomCompare = a.cinema_room_id - b.cinema_room_id;
                if (roomCompare !== 0) return roomCompare;
                return a.time.localeCompare(b.time);
              })
              .map((showtime, index) => {
                const formatted = formatDateTime(showtime.date, showtime.time);
                const roomInfo = getCinemaRoomInfo(
                  showtime.cinema_room_id.toString(),
                  cinemaRooms
                );

                // Kiểm tra xem showtime này có bị lỗi không
                const failedShowtime = failedShowtimes.find(
                  (failed) =>
                    failed.input?.cinema_room_id === showtime.cinema_room_id &&
                    failed.input?.date === showtime.date &&
                    failed.input?.time === showtime.time
                );

                const isFailed = !!failedShowtime;

                return (
                  <div
                    key={index}
                    className={`group relative rounded-2xl p-5 transition-all duration-300 transform hover:-translate-y-1 ${
                      isFailed
                        ? "bg-gradient-to-br from-red-50 to-red-100 dark:from-red-950/30 dark:to-red-900/30 border-2 border-red-300 dark:border-red-600 hover:shadow-xl hover:shadow-red-500/10"
                        : "bg-gradient-to-br from-white to-slate-50 dark:from-slate-900 dark:to-slate-800 border border-slate-200 dark:border-slate-700 hover:shadow-xl hover:shadow-orange-500/10 hover:border-orange-300 dark:hover:border-orange-600"
                    }`}
                  >
                    {/* Delete Button */}
                    <button
                      onClick={() => removeShowtime(index)}
                      className="absolute -top-2 -right-2 w-7 h-7 bg-red-500 hover:bg-red-600 text-white rounded-full opacity-0 group-hover:opacity-100 transition-all duration-200 flex items-center justify-center shadow-lg hover:scale-110 z-10"
                      aria-label="Remove showtime"
                    >
                      <FaIcons.FaTimes className="w-3 h-3" />
                    </button>

                    {/* Header */}
                    <div className="flex items-center gap-2 mb-4">
                      <div
                        className={`w-2 h-2 rounded-full animate-pulse ${
                          isFailed ? "bg-red-500" : "bg-orange-500"
                        }`}
                      ></div>
                      <span
                        className={`text-xs font-bold uppercase tracking-wider ${
                          isFailed
                            ? "text-red-600 dark:text-red-400"
                            : "text-orange-600 dark:text-orange-400"
                        }`}
                      >
                        {isFailed ? "Error" : "Showtime"}
                      </span>
                    </div>

                    {/* Error Message */}
                    {isFailed && failedShowtime?.error && (
                      <div className="mb-4 p-3 bg-red-100 dark:bg-red-950/50 border border-red-200 dark:border-red-800 rounded-lg">
                        <div className="flex items-center gap-2 mb-1">
                          <FaIcons.FaExclamationTriangle className="w-3 h-3 text-red-600 dark:text-red-400" />
                          <span className="text-xs font-medium text-red-700 dark:text-red-300 uppercase tracking-wide">
                            Error
                          </span>
                        </div>
                        <p className="text-sm text-red-600 dark:text-red-400">
                          {failedShowtime.error}
                        </p>
                      </div>
                    )}

                    {/* Date */}
                    <div className="mb-4">
                      <div className="flex items-center gap-2 mb-1">
                        <FaIcons.FaCalendarAlt className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                        <span className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                          Date
                        </span>
                      </div>
                      <div className="text-base font-semibold text-slate-900 dark:text-white">
                        {formatted.date}
                      </div>
                    </div>

                    {/* Cinema Room */}
                    <div className="mb-4">
                      <div className="flex items-center gap-2 mb-2">
                        <FaIcons.FaBuilding className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                        <span className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                          Cinema
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                            {roomInfo?.cinema_room_name ||
                              `Room ${showtime.cinema_room_id}`}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            Standard Room
                          </div>
                        </div>
                        <div className="w-8 h-8 bg-slate-100 dark:bg-slate-700 rounded-lg flex items-center justify-center">
                          <FaIcons.FaCouch className="w-3.5 h-3.5 text-slate-600 dark:text-slate-400" />
                        </div>
                      </div>
                    </div>

                    {/* Time - Featured */}
                    <div className="relative">
                      <div className="absolute inset-0 bg-gradient-to-r from-orange-400 to-orange-600 rounded-xl opacity-10"></div>
                      <div className="relative bg-gradient-to-r from-orange-50 to-orange-100 dark:from-orange-950/50 dark:to-orange-900/50 border border-orange-200 dark:border-orange-800 rounded-xl p-4 text-center">
                        <div className="flex items-center justify-center gap-2 mb-1">
                          <FaIcons.FaClock className="w-3 h-3 text-orange-600 dark:text-orange-400" />
                          <span className="text-xs text-orange-600 dark:text-orange-400 font-medium uppercase tracking-wide">
                            Time
                          </span>
                        </div>
                        <div className="text-2xl font-bold text-orange-700 dark:text-orange-300">
                          {formatted.time}
                        </div>
                      </div>
                    </div>

                    {/* Decorative Elements */}
                    <div
                      className={`absolute top-0 left-0 w-full h-1 rounded-t-2xl ${
                        isFailed
                          ? "bg-gradient-to-r from-red-400 via-red-500 to-red-600"
                          : "bg-gradient-to-r from-orange-400 via-orange-500 to-orange-600"
                      }`}
                    ></div>
                    <div
                      className={`absolute bottom-4 right-4 w-12 h-12 rounded-full opacity-20 ${
                        isFailed
                          ? "bg-gradient-to-br from-red-100 to-red-200 dark:from-red-950/30 dark:to-red-900/30"
                          : "bg-gradient-to-br from-orange-100 to-orange-200 dark:from-orange-950/30 dark:to-orange-900/30"
                      }`}
                    ></div>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {error && (
        <div className="mt-4 p-3 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 rounded-lg">
          <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
        </div>
      )}

      {failedShowtimes.length > 0 && (
        <div className="mt-4 p-4 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 rounded-lg">
          <div className="flex items-center gap-2 mb-2">
            <FaIcons.FaExclamationTriangle className="w-4 h-4 text-red-600 dark:text-red-400" />
            <span className="text-sm font-medium text-red-700 dark:text-red-300">
              {failedShowtimes.length} showtime
              {failedShowtimes.length !== 1 ? "s" : ""} could not be added
            </span>
          </div>
          <p className="text-sm text-red-600 dark:text-red-400 mb-3">
            The following showtimes have conflicts or are outside the movie's
            screening period. Please review and remove them.
          </p>
          <ul className="space-y-2">
            {failedShowtimes.map((item, idx) => (
              <li
                key={idx}
                className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 shadow-sm"
              >
                <div className="mb-1">
                  <span className="font-semibold text-base text-red-800">
                    {item.input?.date} {item.input?.time}
                  </span>
                  <span className="italic text-red-700">
                    {" "}
                    (Room {item.input?.cinema_room_id}):
                  </span>
                </div>
                <div className="text-sm text-red-700">{item.error}</div>
              </li>
            ))}
          </ul>
        </div>
      )}

      <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
        Add multiple showtimes for different cinema rooms and dates. Each
        showtime must be unique per room.
      </p>
    </div>
  );
};

export default ShowtimeManager;

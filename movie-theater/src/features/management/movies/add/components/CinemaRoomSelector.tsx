import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select";
import type { CinemaRoom } from "@/services/showtime";
import React from "react";
import * as FaIcons from "react-icons/fa";

interface CinemaRoomSelectorProps {
  value: string;
  onChange: (value: string) => void;
  error?: string;
  cinemaRooms: CinemaRoom[];
}

const CinemaRoomSelector: React.FC<CinemaRoomSelectorProps> = ({
  value,
  onChange,
  error,
  cinemaRooms,
}) => {
  const selectedRoom = cinemaRooms.find(
    (room) => room.cinema_room_id.toString() === value
  );

  return (
    <div className="w-full">
      <Label className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-3 block">
        Cinema Room <span className="text-red-500">*</span>
      </Label>

      <div className="relative">
        <Select value={value} onValueChange={onChange}>
          <SelectTrigger
            className={`w-full h-14 pl-16 pr-4 border-2 rounded-xl transition-all duration-200 ${
              value
                ? "border-orange-300 bg-orange-50/50 dark:bg-orange-950/20 dark:border-orange-600"
                : "border-slate-300 dark:border-slate-600 hover:border-orange-400 dark:hover:border-orange-500"
            } focus:border-orange-500 focus:ring-2 focus:ring-orange-200 dark:focus:ring-orange-800`}
          >
            {/* Cinema Icon */}
            <div className="absolute left-2 top-1/2 transform -translate-y-1/2">
              <div
                className={`w-12 h-12 rounded-lg flex items-center justify-center transition-all duration-200 ${
                  value
                    ? "bg-orange-100 dark:bg-orange-900/30"
                    : "bg-slate-100 dark:bg-slate-800"
                }`}
              >
                <FaIcons.FaBuilding
                  className={`w-6 h-6 transition-colors duration-200 ${
                    value
                      ? "text-orange-600 dark:text-orange-400"
                      : "text-slate-500 dark:text-slate-400"
                  }`}
                />
              </div>
            </div>

            <div className="flex items-center gap-3 w-full text-left">
              <div className="flex-1 min-w-0 ml-2">
                {selectedRoom ? (
                  <>
                    <div className="font-medium text-slate-900 dark:text-white text-base">
                      {selectedRoom.cinema_room_name}
                    </div>
                    <div className="text-sm text-slate-500 dark:text-slate-400">
                      Standard Room
                    </div>
                  </>
                ) : (
                  <span className="text-slate-500 dark:text-slate-400 text-base">
                    Select a cinema room
                  </span>
                )}
              </div>
            </div>

            {/* Selected Badge */}
            {value && (
              <div className="absolute right-12 top-1/2 transform -translate-y-1/2 pointer-events-none">
                <span className="text-xs font-medium text-orange-600 dark:text-orange-400 bg-orange-100 dark:bg-orange-900/30 px-2 py-1 rounded-full">
                  Selected
                </span>
              </div>
            )}
          </SelectTrigger>

          <SelectContent className="bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700">
            {cinemaRooms.map((room) => (
              <SelectItem
                key={room.cinema_room_id}
                value={room.cinema_room_id.toString()}
                className="cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-700"
              >
                <div className="flex items-center gap-3">
                  <FaIcons.FaBuilding className="w-4 h-4 text-orange-500" />
                  <div>
                    <div className="font-medium text-slate-900 dark:text-white">
                      {room.cinema_room_name}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      Standard Room
                    </div>
                  </div>
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {error && (
        <p className="mt-2 text-sm text-red-600 dark:text-red-400 flex items-center gap-1">
          <FaIcons.FaExclamationTriangle className="w-3 h-3 flex-shrink-0" />
          {error}
        </p>
      )}

      <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
        Choose the cinema room where this movie will be shown
      </p>
    </div>
  );
};

export default CinemaRoomSelector;

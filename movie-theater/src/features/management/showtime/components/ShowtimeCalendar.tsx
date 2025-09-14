import type { FC } from "react";
import { Calendar } from "@/components/ui/calendar";
import dayjs from "dayjs";

interface Props {
  selectedDate: string;
  onDateChange: (date: string) => void;
}

const ShowtimeCalendar: FC<Props> = ({ selectedDate, onDateChange }) => {
  return (
    <div className="p-4">
      <div className="rounded-xl border border-gray-300 shadow-sm overflow-hidden bg-white">
        <Calendar
          mode="single"
          selected={new Date(selectedDate)}
          onSelect={(date) => {
            if (date) onDateChange(dayjs(date).format("YYYY-MM-DD"));
          }}
          className="w-full"
        />
      </div>
    </div>
  );
};

export default ShowtimeCalendar;

import type { Showtime } from "@/features/management/showtime/types/showtime";
import { format, addMinutes } from "date-fns";

interface Props {
  showtime: Showtime;
}

const ShowtimeBlock = ({ showtime }: Props) => {
  const { movie_name_english, startTime, duration } = showtime;

  // Chuyển startTime thành Date object
  const startDate = new Date(startTime);
  const endDate = addMinutes(startDate, duration);

  const startFormatted = format(startDate, "HH:mm");
  const endFormatted = format(endDate, "HH:mm");

  return (
    <div
      className="absolute w-56 bg-orange-500 text-white rounded-lg p-4 shadow-md text-sm font-medium"
      style={{
        top: `${getTopPosition(startDate)}px`,
        height: `${duration}px`,
      }}
    >
      <div className="font-bold">{movie_name_english}</div>
      <div>
        {startFormatted} – {endFormatted}
      </div>
    </div>
  );
};

// Tính khoảng cách từ đầu ngày để định vị block theo giờ
function getTopPosition(date: Date): number {
  const hours = date.getHours();
  const minutes = date.getMinutes();
  return hours * 60 + minutes;
}

export default ShowtimeBlock;

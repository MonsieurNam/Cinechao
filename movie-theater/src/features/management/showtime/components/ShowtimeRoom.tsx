import type { FC, ReactNode } from "react";
import ShowtimeLine from "./ShowtimeLine";

interface Props {
  roomName: string;
  children: ReactNode;
}

const ShowtimeRoom: FC<Props> = ({ roomName, children }) => {
  const hours = Array.from({ length: 24 }, (_, i) => i); // 0 → 23

  return (
    <div className="relative w-64 shrink-0 border-r border-gray-200 min-h-[1440px]">
      {/* Room Title */}
      <div className="text-center py-2 font-semibold sticky top-0 bg-white shadow-sm z-10">
        {roomName}
      </div>

      {/* Content */}
      <div className="relative">
        {/* Grid Lines mỗi giờ */}
        {hours.map((hour) => (
          <div
            key={hour}
            className="absolute left-0 w-full border-t border-gray-200"
            style={{ top: `${hour * 60}px` }} // 60px = 1 giờ
          />
        ))}

        {/* Line thời gian thực */}
        <ShowtimeLine />

        {/* Các block showtime */}
        {children}
      </div>
    </div>
  );
};

export default ShowtimeRoom;

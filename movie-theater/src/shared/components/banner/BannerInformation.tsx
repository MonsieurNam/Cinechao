// src/components/BannerInformation.tsx
import React from "react";
import PlayIcon from '@/assets/PlayIcon.svg';
import TicketIcon from '@/assets/Ticket.svg';

interface BannerInformationProps {
  title?: string;
  rating?: string;
  genre?: string;
  onPlay?: () => void;
  onGetTickets?: () => void;
}

const BannerInformation: React.FC<BannerInformationProps> = ({
  title = "Bring Her Back",
  rating = "R",
  genre = "",
  onPlay,
  onGetTickets,
}) => {
  return (
    // Thay đổi: w-full để khớp với parent, h-[100px] theo yêu cầu, bỏ margin
    <div className="w-full h-[100px] bg-orange-600 flex items-center justify-between px-8">
      {/* Left Section */}
      <div className="flex flex-col">
        <div className="flex items-center gap-2 text-white font-bold">
          <span>{rating}</span>
          <span>•</span>
          <span>{genre}</span>
        </div>
        <h1 className="text-white text-4xl font-bold mt-1">{title}</h1>
      </div>

      {/* Right Section */}
      <div className="flex items-center gap-5">
        <button
          className="flex items-center justify-center w-[58px] h-[58px] p-0 bg-transparent border-none"
          onClick={onPlay}
          aria-label="Play"
        >
          <span className="flex items-center justify-center w-[46px] h-[46px] rounded-full border-[3px] border-white bg-transparent">
            <img src={PlayIcon} alt="Play" className="w-[19.25px] h-[16.09px]" />
          </span>
        </button>

        <button
          className="border-[3px] border-white rounded-full px-6 py-3 flex items-center gap-2"
          onClick={onGetTickets}
        >
          <span className="text-white font-bold">GET TICKETS</span>
          <img src={TicketIcon} alt="ticket" className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
};

export default BannerInformation;

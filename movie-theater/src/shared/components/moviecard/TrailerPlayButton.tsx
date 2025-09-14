import React from "react";

interface TrailerPlayButtonProps {
  onClick?: () => void;
  className?: string;
}

const TrailerPlayButton: React.FC<TrailerPlayButtonProps> = ({
  onClick,
  className = "",
}) => (
  <button
    type="button"
    aria-label="Play trailer"
    className={`w-12 h-12 bg-[#0077C8] rounded-[8px] flex items-center justify-center hover:bg-[#005fa3] transition ${className}`}
    onClick={onClick}
  >
    <span className="flex items-center justify-center w-6 h-6">
      {/* SVG icon play (11x14) */}
      <svg width="11" height="14" viewBox="0 0 11 14" fill="none">
        <polygon points="0,0 11,7 0,14" fill="white" />
      </svg>
    </span>
  </button>
);

export default TrailerPlayButton;

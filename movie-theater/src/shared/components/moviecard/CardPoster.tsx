import React from "react";

interface CardPosterProps {
  src: string;
  alt?: string;
  children?: React.ReactNode;
  className?: string;
}

const CardPoster: React.FC<CardPosterProps> = ({
  src,
  alt = "",
  children,
  className = "",
}) => {
  return (
    <div
      className={`relative w-[256px] h-[425.25px] rounded-[8px] overflow-hidden shadow-[0_0_16px_-3px_rgba(0,0,0,0.78)] bg-white ${className}`}
    >
      <img
        src={src}
        alt={alt}
        className="w-full h-full object-cover select-none pointer-events-none"
        draggable={false}
      />
      {children}
    </div>
  );
};

export default CardPoster;

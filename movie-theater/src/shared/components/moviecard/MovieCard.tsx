import React from "react";
import CardPoster from "./CardPoster";
import TrailerPlayButton from "./TrailerPlayButton";


interface MovieCardProps {
  poster: string;
  title: string;
  onPlay?: () => void;
}

const MovieCard: React.FC<MovieCardProps> = ({ poster, title, onPlay }) => (
  <div className="w-[256px] flex flex-col items-center">
    <CardPoster src={poster} alt={title}>
      <div className="absolute top-2 right-2">
        <TrailerPlayButton onClick={onPlay} />
      </div>
    </CardPoster>
    <div className="mt-4 text-base font-semibold text-center">{title}</div>
  </div>
);





export default MovieCard;

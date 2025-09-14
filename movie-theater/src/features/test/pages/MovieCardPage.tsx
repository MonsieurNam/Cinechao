import React from "react";
import MovieCard from "@/shared/components/moviecard/MovieCard";
import { mockMovieCards } from "@/shared/components/data/mockMovieCardData";

const MovieCardPage: React.FC = () => {
  return (
    <div className="w-[1200px] mx-auto py-10">
      <h1 className="text-2xl font-bold text-center mb-8">Movie List</h1>
      
      <div className="grid grid-cols-4 gap-x-8 gap-y-16">
        {mockMovieCards.map((movie, index) => (
          <MovieCard
            key={index}
            poster={movie.poster}
            title={movie.title}
            onPlay={movie.onPlay}
          />
        ))}
      </div>
    </div>
  );
};

export default MovieCardPage;

// src/features/selling/components/FilmCard.tsx

import { Button } from "@/components/ui/button";
import React from "react";
import { useNavigate } from "react-router-dom";
import type { Film, Showtime } from "../../../types";

interface FilmCardProps {
  film: Film;
  showtimes: Showtime[];
}

const FilmCard: React.FC<FilmCardProps> = ({ film, showtimes }) => {
  const navigate = useNavigate();

  const handleViewDetails = () => {
    navigate(`/app/employee/movies/${film.id}`);
  };

  return (
    <div
      className="film-card group bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl border border-gray-100 transition-all duration-500 cursor-pointer transform hover:-translate-y-2 dark:bg-gray-800 dark:border-gray-700 dark:hover:shadow-2xl dark:hover:shadow-gray-900/20 h-full flex flex-col"
      onClick={handleViewDetails}
    >
      {/* Poster Section */}
      <div className="relative overflow-hidden flex-shrink-0">
        <div className="aspect-[3/4] w-full">
          <img
            src={film.poster}
            alt={`${film.title} Poster`}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
          />
        </div>

        {/* Gradient overlay for better text readability */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

        {/* Rating Badge */}
        <div className="absolute top-3 right-3 bg-gradient-to-r from-orange-400 to-orange-600 text-white text-sm font-bold px-2.5 py-1.5 rounded-full flex items-center shadow-lg backdrop-blur-sm">
          <i className="fas fa-star mr-1 text-yellow-300 text-xs"></i>
          <span className="text-xs">
            {film.rating !== undefined && film.rating !== null
              ? film.rating.toFixed(1)
              : "0"}
          </span>
        </div>

        {/* Duration Badge */}
        <div className="absolute top-3 left-3 bg-black/70 text-white text-xs font-medium px-2.5 py-1.5 rounded-full backdrop-blur-sm">
          <i className="far fa-clock mr-1"></i>
          {/* Giả sử film.duration luôn tồn tại, nếu không cũng cần kiểm tra */}
          <span className="text-xs">{film.duration} min</span>
        </div>

        {/* PG Rating Badge */}
        <div className="absolute bottom-3 left-3 bg-gray-900/80 text-white text-xs font-bold px-2.5 py-1 rounded-lg backdrop-blur-sm border border-gray-600">
          {film.pg ?? "N/A"}
        </div>
      </div>

      {/* Content Section - Flexible */}
      <div className="p-4 space-y-3 flex-1 flex flex-col">
        <div className="h-14 flex items-start">
          <h3 className="font-bold text-lg text-gray-800 dark:text-gray-100 line-clamp-2 group-hover:text-orange-600 transition-colors duration-300 leading-tight">
            {film.title}
          </h3>
        </div>

        {/* Genres - Fixed Height */}
        <div className="flex flex-wrap gap-1.5 min-h-[2.5rem] items-start">
          {film.genres.slice(0, 3).map((genre, index) => (
            <span
              key={genre}
              className={`text-xs px-2.5 py-1 rounded-full font-medium transition-all duration-300 ${
                index === 0
                  ? "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300"
                  : index === 1
                  ? "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300"
                  : "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300"
              }`}
            >
              {genre}
            </span>
          ))}
          {(film.genres?.length ?? 0) > 3 && ( // Thêm optional chaining
            <span className="text-xs px-2.5 py-1 rounded-full font-medium bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400">
              +{film.genres.length - 3}
            </span>
          )}
        </div>

        <div className="h-10 flex items-start">
          <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2 leading-relaxed">
            {film.title}
          </p>
        </div>

        <div className="flex items-center space-x-2 text-xs text-gray-500 dark:text-gray-400 h-5">
          <i className="far fa-calendar-alt"></i>
          <span>
            Next:{" "}
            {showtimes && showtimes.length > 0
              ? showtimes[0].time ?? "N/A"
              : "N/A"}
          </span>
          <span className="text-gray-300">•</span>
          <span>
            {showtimes ? `${showtimes.length} shows today` : "No shows"}
          </span>
        </div>

        <div className="flex-1"></div>

        <div className="pt-2">
          <Button
            className="w-full bg-gradient-to-r from-orange-400 to-orange-600 hover:from-orange-500 hover:to-orange-700 text-white font-semibold py-2.5 px-4 rounded-xl text-sm transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl focus:ring-4 focus:ring-orange-300 dark:focus:ring-orange-800"
            onClick={handleViewDetails}
          >
            <i className="fas fa-ticket-alt mr-2"></i>
            View Details & Showtimes
          </Button>
        </div>
      </div>

      <div className="absolute inset-0 rounded-2xl border-2 border-orange-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
    </div>
  );
};

export default FilmCard;

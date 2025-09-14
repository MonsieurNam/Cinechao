import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import React from "react";
import * as FaIcons from "react-icons/fa";
import { MOVIE_GENRES } from "../types";

interface GenreSelectorProps {
  value: string[];
  onChange: (value: string[]) => void;
  error?: string;
}

const GenreSelector: React.FC<GenreSelectorProps> = ({
  value,
  onChange,
  error,
}) => {
  const handleGenreChange = (genre: string, checked: boolean) => {
    if (checked) {
      onChange([...value, genre]);
    } else {
      onChange(value.filter((g) => g !== genre));
    }
  };

  return (
    <div className="w-full">
      <Label className="text-sm font-medium text-slate-700 dark:text-slate-300">
        Movie Genres <span className="text-red-500">*</span>
      </Label>
      <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 max-w-full">
        {MOVIE_GENRES.map((genre) => (
          <div key={genre} className="flex items-center space-x-2 min-w-0">
            <Checkbox
              id={genre}
              checked={value.includes(genre)}
              onCheckedChange={(checked) =>
                handleGenreChange(genre, checked as boolean)
              }
              className={`${error ? "border-red-500" : ""} flex-shrink-0`}
            />
            <Label
              htmlFor={genre}
              className="text-sm font-medium cursor-pointer text-slate-700 dark:text-slate-300 truncate"
            >
              {genre}
            </Label>
          </div>
        ))}
      </div>
      {error && (
        <p className="mt-2 text-sm text-red-600 dark:text-red-400 flex items-center gap-1">
          <FaIcons.FaExclamationTriangle className="w-3 h-3 flex-shrink-0" />
          {error}
        </p>
      )}
      <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
        Select one or more genres that describe this movie ({value.length}{" "}
        selected)
      </p>
    </div>
  );
};

export default GenreSelector;

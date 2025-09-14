// file: mockMovieCardData.ts

import { mockMovies } from "@/features/shared/data/movies";

export const mockMovieCards = mockMovies.map((movie) => ({
  poster: movie.poster,
  title: movie.title,
  onPlay: () => {
    window.open(movie.trailerUrl, "_blank");
  },
}));

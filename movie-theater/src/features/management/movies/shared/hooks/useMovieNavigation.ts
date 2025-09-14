import { MOVIE_ROUTES } from "@/constants/routes";
import { useNavigate } from "react-router-dom";

export const useMovieNavigation = () => {
  const navigate = useNavigate();

  return {
    // Navigate to movie list
    toMovieList: () => navigate(MOVIE_ROUTES.MANAGEMENT),

    // Navigate to add movie
    toAddMovie: () => navigate(MOVIE_ROUTES.ADD),

    // Navigate to view movie details
    toViewMovie: (id: string | number) => navigate(MOVIE_ROUTES.VIEW(id)),

    // Navigate to edit movie
    toEditMovie: (id: string | number) => navigate(MOVIE_ROUTES.EDIT(id)),

    // Navigate back with fallback
    goBack: (fallbackRoute: string = MOVIE_ROUTES.MANAGEMENT) => {
      if (window.history.length > 1) {
        navigate(-1);
      } else {
        navigate(fallbackRoute);
      }
    },
  };
};

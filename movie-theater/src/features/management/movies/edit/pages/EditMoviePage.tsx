/* eslint-disable @typescript-eslint/no-explicit-any */
import { useAppDispatch, useAppSelector } from "@/app/hooks/useRedux";
import { fetchMovieById } from "@/app/store/slices/movieSlice";
import LoadingOverlay from "@/components/ui/LoadingOverlay";
import adminMovieService from "@/services/admin/movie";
import adminProductionCompanyService from "@/services/admin/productionCompany";
import React, { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import EditMovieFormWithTabs, {
  type MovieDetailAPI,
} from "../components/EditMovieFormWithTabs";

function convertToMovieDetailAPI(movie: any): MovieDetailAPI {
  return {
    movie_id: movie.movie_id || movie.id || "",
    movie_name_english: movie.movie_name_english || movie.title || "",
    director: movie.director || "",
    actor:
      movie.actor || (Array.isArray(movie.cast) ? movie.cast.join(", ") : ""),
    content: movie.content || movie.description || "",
    from_date: movie.from_date || movie.fromDate || "",
    to_date: movie.to_date || movie.toDate || "",
    trailer_url: movie.trailer_url || movie.trailer || "",
    poster_url: movie.poster_url || movie.poster || "",
    banner_url: movie.banner_url || movie.banner || "",
    rating: movie.rating || 0,
    duration: movie.duration || 0,
    age_rating: movie.age_rating || movie.ageRating || "",
    version_id:
      movie.version_id ||
      (Array.isArray(movie.version) ? Number(movie.version[0]) : 0),
    company_id: movie.company_id || movie.productionCompany || 0,
    version: movie.version,
    genres: movie.genres || [],
  };
}

const EditMoviePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { currentMovie, loading, error } = useAppSelector(
    (state) => state.movie
  );

  const [resolvedData, setResolvedData] = React.useState<MovieDetailAPI | null>(
    null
  );
  const [resolving, setResolving] = React.useState(false);

  useEffect(() => {
    if (id) {
      dispatch(fetchMovieById(id));
    }
  }, [dispatch, id]);

  useEffect(() => {
    const resolveIds = async () => {
      if (!currentMovie) return;
      setResolving(true);
      let genresIds: number[] = [];
      let companyId: number = 0;
      let companyName: string = "";
      // Lấy genresRaw từ currentMovie.data.genres hoặc currentMovie.genres (ép kiểu any)
      let genresRaw: any[] = [];
      const movieAny = currentMovie as any;
      if (movieAny && typeof movieAny === "object") {
        if (
          "data" in movieAny &&
          movieAny.data &&
          typeof movieAny.data === "object" &&
          Array.isArray(movieAny.data.genres)
        ) {
          genresRaw = movieAny.data.genres;
        } else if (Array.isArray(movieAny.genres)) {
          genresRaw = movieAny.genres;
        }
      }
      if (
        Array.isArray(genresRaw) &&
        typeof genresRaw[0] === "object" &&
        genresRaw[0] !== null &&
        "genresId" in genresRaw[0]
      ) {
        genresIds = genresRaw.map((g: any) => g.genresId);
      } else if (Array.isArray(genresRaw) && typeof genresRaw[0] === "string") {
        // Dùng API getGenreByName cho từng name để lấy id
        const promises = genresRaw.map((name: string) =>
          adminMovieService
            .getGenreByName(name)
            .then((res: any) => res.genresId)
            .catch(() => null)
        );
        const ids = await Promise.all(promises);
        genresIds = ids.filter((id) => id !== null);
      } else if (Array.isArray(genresRaw)) {
        genresIds = genresRaw as number[];
      }
      // Resolve production company
      const dataObj =
        "data" in movieAny && movieAny.data && typeof movieAny.data === "object"
          ? movieAny.data
          : movieAny;
      const productCompanyName = dataObj.product_company_name || "";
      const companyIdRaw = dataObj.company_id || 0;
      const companyNameRaw = dataObj.company_name || "";
      if (productCompanyName) {
        const company = await adminProductionCompanyService.getByName(
          productCompanyName
        );
        if (company && company.company_id) {
          companyId = company.company_id;
          companyName = company.company_name;
        }
      } else if (companyIdRaw) {
        companyId = companyIdRaw;
        companyName = companyNameRaw;
      }
      setResolvedData({
        ...convertToMovieDetailAPI(dataObj),
        genres: genresIds,
        company_id: companyId,
        company_name: companyName || productCompanyName || "",
      });
      setResolving(false);
    };
    resolveIds();
  }, [currentMovie]);

  const handleCancel = () => {
    navigate("/app/admin/movie-management");
  };

  if (loading || resolving || !resolvedData) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingOverlay show={true} />
      </div>
    );
  }

  if (error || !currentMovie) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-red-600 mb-4">
            Movie Not Found
          </h2>
          <p className="text-gray-600 mb-4">
            {error || "Movie does not exist or has been deleted."}
          </p>
          <button
            onClick={handleCancel}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            Back to Movie Management
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Edit Movie</h1>
        <p className="text-gray-600 mt-2">
          Update movie information and details
        </p>
      </div>
      <EditMovieFormWithTabs
        initialData={resolvedData}
        onCancel={handleCancel}
        movieId={id!}
        isLoading={loading || resolving}
      />
    </div>
  );
};

export default EditMoviePage;

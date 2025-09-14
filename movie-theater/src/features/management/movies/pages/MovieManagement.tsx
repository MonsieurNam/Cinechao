import { ROUTE_PATHS } from "@/app/routes/config/routePaths";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import LoadingOverlay from "@/components/ui/LoadingOverlay";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { Movie } from "@/features/shared/data/movies/movie.types";
import adminMovieService, {
  type AdminMovie,
  type Genre,
} from "@/services/admin/movie";
import { format } from "date-fns";
import { enUS } from "date-fns/locale";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import * as FaIcons from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import DeleteMovieModal from "../components/DeleteMovieModal";

// Extended type for movie with genres and status
interface AdminMovieWithGenres extends AdminMovie {
  genres: number[];
  isActive?: boolean; // true = status = 1, false = status = 0
}

// Convert AdminMovieWithGenres to Movie (only fields needed for DeleteMovieModal)
function convertAdminMovieToMovie(movie: AdminMovieWithGenres): Movie {
  return {
    id: movie.movie_id,
    title: movie.movie_name_english,
    poster: movie.poster_url || "",
    content: "",
    director: "",
    genres: [],
    duration: movie.duration,
    status: movie.status as Movie["status"],
    showtimeDetails: [],
    cinemaRooms: [],
    productionCompany: "",
    version: [],
    trailerUrl: "",
    fromDate: movie.from_date || "",
    toDate: movie.to_date || "",
    cast: [],
  };
}

// Genre color mapping
const GENRE_COLORS: Record<string, string> = {
  Adventure:
    "bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/20 dark:text-blue-300 dark:border-blue-800",
  Animation:
    "bg-purple-100 text-purple-800 border-purple-200 dark:bg-purple-900/20 dark:text-purple-300 dark:border-purple-800",
  Fantasy:
    "bg-pink-100 text-pink-800 border-pink-200 dark:bg-pink-900/20 dark:text-pink-300 dark:border-pink-800",
  Action:
    "bg-red-100 text-red-800 border-red-200 dark:bg-red-900/20 dark:text-red-300 dark:border-red-800",
  Thriller:
    "bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/20 dark:text-yellow-300 dark:border-yellow-800",
  Crime:
    "bg-gray-200 text-gray-800 border-gray-300 dark:bg-gray-900/20 dark:text-gray-300 dark:border-gray-800",
  SciFi:
    "bg-green-100 text-green-800 border-green-200 dark:bg-green-900/20 dark:text-green-300 dark:border-green-800",
  Drama:
    "bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-900/20 dark:text-orange-300 dark:border-orange-800",
  Horror:
    "bg-black text-white border-gray-700 dark:bg-gray-800 dark:text-red-400 dark:border-gray-900",
  Mystery:
    "bg-indigo-100 text-indigo-800 border-indigo-200 dark:bg-indigo-900/20 dark:text-indigo-300 dark:border-indigo-800",
  // Add more as needed
};

const MovieManagement: React.FC = () => {
  const navigate = useNavigate();

  // State management
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [movieToDelete, setMovieToDelete] =
    useState<AdminMovieWithGenres | null>(null);
  const [genres, setGenres] = useState<Genre[]>([]);
  const [deleting, setDeleting] = useState(false);

  // Data state
  const [allMovies, setAllMovies] = useState<AdminMovieWithGenres[]>([]);
  const [loading, setLoading] = useState(true);

  const itemsPerPage = 10;

  // Load all movies
  const loadAllMovies = useCallback(async () => {
    setLoading(true);

    try {
      const response = await adminMovieService.getAllMovies();
      if (response.success) {
        // Ensure each movie has genres: number[]
        const moviesWithGenres = response.data.map((m: unknown) => {
          const movie = m as Partial<AdminMovieWithGenres>;
          return {
            ...movie,
            genres: Array.isArray(movie.genres) ? movie.genres : [],
          } as AdminMovieWithGenres;
        });
        setAllMovies(moviesWithGenres);
      } else {
        console.error("Failed to load movies");
      }
    } catch (err) {
      console.error(
        err instanceof Error ? err.message : "Failed to load movies"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Load genres when component mounts
  useEffect(() => {
    adminMovieService.getAllGenres().then((res) => {
      if (res.success) setGenres(res.data);
    });
  }, []);

  // Load movies on component mount
  useEffect(() => {
    loadAllMovies();
  }, [loadAllMovies]);

  // Filter and sort movies
  const filteredMovies = useMemo(() => {
    const trimmedSearch = searchTerm.trim();
    const filtered = allMovies.filter((movie) => {
      const matchesSearch = movie.movie_name_english
        .toLowerCase()
        .includes(trimmedSearch.toLowerCase());

      const matchesStatus =
        selectedStatus === "all" || movie.status === selectedStatus;

      return matchesSearch && matchesStatus;
    });

    // Custom sort order for status
    const statusOrder: Record<string, number> = {
      draft: 0,
      scheduled: 1,
      "coming soon": 2,
      ended: 3,
    };
    filtered.sort((a, b) => {
      const statusA = statusOrder[a.status] ?? 99;
      const statusB = statusOrder[b.status] ?? 99;
      if (statusA !== statusB) return statusA - statusB;
      return a.movie_name_english.localeCompare(b.movie_name_english);
    });

    return filtered;
  }, [allMovies, searchTerm, selectedStatus]);

  // Reset currentPage when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, selectedStatus]);

  // Pagination
  const totalPages = Math.ceil(filteredMovies.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentMovies = filteredMovies.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  // Status badge component
  const getStatusBadge = (status: AdminMovieWithGenres["status"]) => {
    const statusConfig = {
      "coming soon": {
        label: "Coming Soon",
        className:
          "bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400",
        icon: FaIcons.FaClock,
      },
      scheduled: {
        label: "Scheduled",
        className:
          "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400",
        icon: FaIcons.FaCalendar,
      },
      ended: {
        label: "Ended",
        className:
          "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400",
        icon: FaIcons.FaStop,
      },
      draft: {
        label: "Draft",
        className:
          "bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400",
        icon: FaIcons.FaEdit,
      },
    };

    const config = statusConfig[status];
    if (!config)
      return (
        <Badge variant="secondary" className="min-w-[80px] justify-center">
          Unknown
        </Badge>
      );

    const IconComponent = config.icon;
    return (
      <Badge
        className={`${config.className} flex items-center gap-1 px-3 py-1 min-w-[100px] justify-center text-xs font-medium`}
      >
        <IconComponent className="w-3 h-3" />
        {config.label}
      </Badge>
    );
  };

  // Showtime indicator
  const getShowtimeIndicator = (movie: AdminMovieWithGenres) => {
    if (!movie.hasShowtime) {
      return (
        <Badge
          variant="outline"
          className="bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-900/20 dark:text-orange-400 dark:border-orange-800"
        >
          <FaIcons.FaExclamationTriangle className="w-3 h-3 mr-1" />
          No Showtimes
        </Badge>
      );
    }
    return (
      <Badge
        variant="outline"
        className="bg-green-50 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800"
      >
        <FaIcons.FaCheck className="w-3 h-3 mr-1" />
        Has Showtimes
      </Badge>
    );
  };

  const handleViewMovie = (movieId: string) => {
    navigate(`/app/admin/movie-management/view/${movieId}`);
  };

  const handleDeleteClick = (movie: AdminMovieWithGenres) => {
    setMovieToDelete(movie);
    setShowDeleteModal(true);
  };

  const handleDeleteConfirm = async () => {
    if (!movieToDelete) return;
    setDeleting(true);
    try {
      await adminMovieService.deleteMovie(movieToDelete.movie_id);
      toast.success("Movie has been hidden successfully");
      await loadAllMovies();
    } catch {
      toast.error("Failed to hide movie");
    } finally {
      setShowDeleteModal(false);
      setMovieToDelete(null);
      setDeleting(false);
    }
  };

  const handleDeleteCancel = () => {
    setShowDeleteModal(false);
    setMovieToDelete(null);
  };
  const handleAddMovie = () => {
    navigate(ROUTE_PATHS.ADMIN.MOVIE_MANAGEMENT_ADD);
  };

  const handleManageShowtimes = (movie: AdminMovieWithGenres) => {
    navigate(`/app/admin/movie-management/${movie.movie_id}/showtimes`);
  };

  const handleEditMovie = (movieId: string) => {
    navigate(`/app/admin/movie-management/edit/${movieId}`);
  };

  const formatDuration = (duration: number) => {
    const hours = Math.floor(duration / 60);
    const minutes = duration % 60;
    return `${hours}h ${minutes}m`;
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return format(date, "MMM do, yyyy", { locale: enUS });
  };

  return (
    <>
      <LoadingOverlay
        show={loading || deleting}
        text={deleting ? "Processing..." : "Loading movie list..."}
      />
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              Movie Management
            </h1>
            <p className="text-muted-foreground">
              Manage all movies and their showtimes
            </p>
          </div>
          <Button onClick={handleAddMovie} className="shrink-0">
            <FaIcons.FaPlus className="mr-2 h-4 w-4" />
            Add Movie
          </Button>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <Input
              placeholder="Search movies..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="max-w-sm"
            />
          </div>
          <Select value={selectedStatus} onValueChange={setSelectedStatus}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="draft">Draft</SelectItem>
              <SelectItem value="coming soon">Coming Soon</SelectItem>
              <SelectItem value="scheduled">Scheduled</SelectItem>
              <SelectItem value="ended">Ended</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Movies Table */}
        <div className="border rounded-lg">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-left">Movie</TableHead>
                <TableHead className="text-center">Duration</TableHead>
                <TableHead className="text-center">Age Rating</TableHead>
                <TableHead className="text-center">Release Period</TableHead>
                <TableHead className="text-center">Status</TableHead>
                <TableHead className="text-center">Showtimes</TableHead>
                <TableHead className="text-center">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {currentMovies.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8">
                    <div className="text-muted-foreground">
                      <FaIcons.FaFilm className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p>No movies found</p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                currentMovies.map((movie) => (
                  <TableRow key={movie.movie_id}>
                    <TableCell>
                      <div className="flex items-center space-x-3">
                        {movie.poster_url && (
                          <img
                            src={movie.poster_url}
                            alt={movie.movie_name_english}
                            className="w-12 h-16 object-cover rounded"
                          />
                        )}
                        <div className="text-left">
                          <p className="font-medium text-base">
                            {movie.movie_name_english}
                          </p>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {movie.genres && movie.genres.length > 0 ? (
                              movie.genres
                                .map(
                                  (genreId: number) =>
                                    genres.find((g) => g.genresId === genreId)
                                      ?.genresName
                                )
                                .filter((name): name is string => !!name)
                                .sort((a, b) => a.localeCompare(b))
                                .map((genreName) => (
                                  <Badge
                                    key={genreName}
                                    variant="secondary"
                                    className={`text-xs px-2 py-0.5 border ${
                                      GENRE_COLORS[genreName] ||
                                      "bg-gray-100 text-gray-700 border-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-700"
                                    }`}
                                  >
                                    {genreName}
                                  </Badge>
                                ))
                            ) : (
                              <span className="text-xs text-muted-foreground">
                                No genres
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{formatDuration(movie.duration)}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{movie.age_rating}</Badge>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        <p>From: {formatDate(movie.from_date)}</p>
                        <p>To: {formatDate(movie.to_date)}</p>
                      </div>
                    </TableCell>
                    <TableCell>{getStatusBadge(movie.status)}</TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-2">
                        {getShowtimeIndicator(movie)}
                        {!movie.hasShowtime && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleManageShowtimes(movie)}
                            className="text-xs"
                          >
                            <FaIcons.FaClock className="w-3 h-3 mr-1" />
                            Add Showtimes
                          </Button>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end space-x-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleViewMovie(movie.movie_id)}
                        >
                          <FaIcons.FaEye className="w-3 h-3 text-blue-500" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleEditMovie(movie.movie_id)}
                        >
                          <FaIcons.FaEdit className="w-3 h-3 text-green-500" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleManageShowtimes(movie)}
                        >
                          <FaIcons.FaClock className="w-3 h-3 text-orange-500" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleDeleteClick(movie)}
                        >
                          <FaIcons.FaTrash className="w-3 h-3 text-red-500" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              Showing {startIndex + 1} to{" "}
              {Math.min(startIndex + itemsPerPage, filteredMovies.length)} of{" "}
              {filteredMovies.length} movies
            </p>
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(currentPage - 1)}
                disabled={currentPage === 1}
              >
                Previous
              </Button>
              <span className="text-sm">
                Page {currentPage} of {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(currentPage + 1)}
                disabled={currentPage === totalPages}
              >
                Next
              </Button>
            </div>
          </div>
        )}

        {/* Delete Modal */}
        <DeleteMovieModal
          isOpen={showDeleteModal}
          onClose={handleDeleteCancel}
          onConfirm={handleDeleteConfirm}
          movie={movieToDelete ? convertAdminMovieToMovie(movieToDelete) : null}
        />
      </div>
    </>
  );
};

export default MovieManagement;

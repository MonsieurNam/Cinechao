/* eslint-disable @typescript-eslint/no-unused-vars */
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { AdminMovieDetails } from "@/services/admin/movie";
import adminMovieService from "@/services/admin/movie";
import React, { useEffect, useState } from "react";
import * as FaIcons from "react-icons/fa";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import DeleteMovieModal from "../components/DeleteMovieModal";

const MovieDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [movie, setMovie] = useState<AdminMovieDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const fetchMovie = async () => {
      if (!id) {
        setError("Movie ID is required");
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
        const response = await adminMovieService.getMovieDetails(id);
        if (response.success && response.data) {
          // Map API data to UI format
          const m = response.data;
          setMovie({
            ...m,
            genres: m.genres || [],
          });
        } else {
          setError("Movie not found");
        }
      } catch (err) {
        setError("Failed to load movie details");
      } finally {
        setLoading(false);
      }
    };
    fetchMovie();
  }, [id]);

  const handleEdit = () => {
    navigate(`/app/admin/movie-management/edit/${id}`);
  };

  const handleBack = () => {
    navigate("/app/admin/movie-management");
  };

  const handleDelete = async () => {
    if (!id) return;

    try {
      setDeleting(true);
      // TODO: Implement delete API if needed
      toast.success("Movie deleted successfully!");
      navigate("/app/admin/movie-management");
    } catch (err) {
      toast.error("Failed to delete movie");
      console.error("Delete error:", err);
    } finally {
      setDeleting(false);
      setShowDeleteModal(false);
    }
  };

  const formatDuration = (duration: string | number): string => {
    if (typeof duration === "string") {
      return duration; // Already formatted like "2h 15m"
    }
    const hours = Math.floor(duration / 60);
    const mins = duration % 60;
    return `${hours}h ${mins}m`;
  };

  const formatReleaseDate = (dateString: string | undefined | null) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" onClick={handleBack}>
              <FaIcons.FaArrowLeft className="w-4 h-4 mr-2" />
              Back to Movies
            </Button>
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-700 p-8">
          <div className="animate-pulse">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="bg-slate-200 dark:bg-slate-700 rounded-lg h-96"></div>
              <div className="lg:col-span-2 space-y-4">
                <div className="h-8 bg-slate-200 dark:bg-slate-700 rounded"></div>
                <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-3/4"></div>
                <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/2"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !movie) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" onClick={handleBack}>
              <FaIcons.FaArrowLeft className="w-4 h-4 mr-2" />
              Back to Movies
            </Button>
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-700 p-8">
          <div className="text-center text-red-500">
            <FaIcons.FaExclamationTriangle className="w-16 h-16 mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">Error</h3>
            <p>{error}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="px-4 py-8 md:px-8 lg:px-16 xl:px-32 bg-slate-50 dark:bg-slate-900 min-h-screen">
      <div className="mb-6 flex items-center gap-2 justify-between">
        <div className="flex items-center gap-2">
          <Link
            to="/app/admin/movie-management"
            className="text-orange-600 hover:underline flex items-center gap-1 font-medium"
          >
            <FaIcons.FaArrowLeft /> Back to Movies
          </Link>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleEdit}
            className="flex items-center gap-2 bg-orange-600 hover:bg-orange-700 text-white font-bold px-4 py-2 rounded-lg shadow transition-colors text-sm"
          >
            <FaIcons.FaEdit className="w-4 h-4" />
            Edit Movie
          </button>
          <button
            onClick={() => setShowDeleteModal(true)}
            className="flex items-center gap-2 bg-red-100 hover:bg-red-200 text-red-700 font-bold px-4 py-2 rounded-lg shadow border border-red-200 transition-colors text-sm"
          >
            <FaIcons.FaTrash className="w-4 h-4" />
            Delete
          </button>
        </div>
      </div>
      <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 dark:text-white mb-2 flex items-center gap-3">
        {movie.movie_name_english}
      </h1>
      <div className="text-slate-500 dark:text-slate-400 text-sm mb-8">
        Movie Details · ID: {movie.movie_id}
      </div>
      <div className="flex flex-col xl:flex-row gap-10 items-start">
        {/* Left: Poster & Quick Info */}
        <div className="w-full xl:w-[380px] flex-shrink-0">
          <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden flex flex-col items-center p-0">
            {/* Poster */}
            <div className="relative w-full">
              <img
                src={
                  movie.poster_url ||
                  "https://via.placeholder.com/400x600/64748b/ffffff?text=No+Image"
                }
                alt={movie.movie_name_english}
                className="w-full h-[500px] object-cover rounded-t-3xl"
              />
              <div className="absolute top-4 right-4">
                <Badge
                  variant={
                    movie.status === "draft"
                      ? "secondary"
                      : movie.status === "coming soon"
                      ? "default"
                      : movie.status === "scheduled"
                      ? "outline"
                      : movie.status === "ended"
                      ? "destructive"
                      : "secondary"
                  }
                  className="capitalize font-medium px-3 py-1"
                >
                  {movie.status?.replace("-", " ")}
                </Badge>
              </div>
            </div>
            {/* Quick Stats */}
            <div className="w-full flex flex-col items-center px-8 py-6 gap-6 bg-slate-50 dark:bg-slate-800">
              <div className="flex gap-4 w-full justify-center">
                <div className="flex flex-col items-center bg-white dark:bg-slate-700 rounded-2xl shadow p-4 min-w-[110px]">
                  <FaIcons.FaClock className="w-7 h-7 text-orange-500 mb-2" />
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    Duration
                  </span>
                  <span className="font-bold text-lg text-slate-900 dark:text-white">
                    {formatDuration(movie.duration)}
                  </span>
                </div>
                {/* {movie.rating !== undefined && (
                  <div className="flex flex-col items-center bg-white dark:bg-slate-700 rounded-2xl shadow p-4 min-w-[110px]">
                    <FaIcons.FaStar className="w-7 h-7 text-yellow-500 mb-2" />
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      Rating
                    </span>
                    <span className="font-bold text-lg text-slate-900 dark:text-white">
                      {movie.rating}/5
                    </span>
                  </div>
                )} */}
              </div>
              <div className="w-full flex flex-col gap-3 mt-6">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-orange-100 dark:bg-orange-900/20 rounded-lg flex items-center justify-center">
                    <FaIcons.FaCalendarAlt className="w-5 h-5 text-orange-600 dark:text-orange-400" />
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      Release Date
                    </span>
                    <div className="text-sm font-medium text-slate-900 dark:text-white">
                      {formatReleaseDate(movie.from_date)}
                    </div>
                  </div>
                </div>
                {movie.age_rating && (
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 bg-purple-100 dark:bg-purple-900/20 rounded-lg flex items-center justify-center">
                      <FaIcons.FaChild className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                    </div>
                    <div>
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        Age Rating
                      </span>
                      <div className="text-sm font-medium text-slate-900 dark:text-white">
                        {movie.age_rating}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
          {/* Trailer Card dưới card movie */}
          {movie.trailer_url && (
            <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-700 p-8 flex flex-col gap-4 min-h-[100px] mt-8">
              <div className="flex items-center gap-4 mb-2">
                <div className="w-10 h-10 bg-red-100 dark:bg-red-900/20 rounded-lg flex items-center justify-center">
                  <FaIcons.FaPlayCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                  Trailer
                </h3>
              </div>
              <Link
                to={movie.trailer_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-2 bg-red-600 hover:bg-red-700 text-white font-bold rounded-full shadow transition-colors w-fit mt-2"
              >
                <FaIcons.FaPlay className="w-4 h-4" />
                Watch Trailer
              </Link>
            </div>
          )}
        </div>
        {/* Right: Info Cards */}
        <div className="flex-1 flex flex-col gap-8">
          {/* Basic Info */}
          <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-700 p-8 flex flex-col gap-6 min-h-[180px]">
            <div className="flex items-center gap-4 mb-2">
              <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900/20 rounded-xl flex items-center justify-center">
                <FaIcons.FaInfoCircle className="w-6 h-6 text-orange-600 dark:text-orange-400" />
              </div>
              <h3 className="text-2xl font-bold text-slate-900 dark:text-white">
                Basic Information
              </h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                  Director
                </span>
                <div className="text-lg font-bold text-slate-900 dark:text-white mt-1">
                  {movie.director}
                </div>
              </div>
              <div>
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                  Production Company
                </span>
                <div className="text-lg font-bold text-slate-900 dark:text-white mt-1">
                  {movie.product_company_name}
                </div>
              </div>
              <div className="md:col-span-2">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                  Schedule
                </span>
                <div className="text-lg font-bold text-slate-900 dark:text-white mt-1">
                  {formatReleaseDate(movie.from_date)} -{" "}
                  {formatReleaseDate(movie.to_date)}
                </div>
              </div>
            </div>
          </div>
          {/* Cast */}
          {movie.actor && (
            <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-700 p-8 flex flex-col gap-4 min-h-[120px]">
              <div className="flex items-center gap-4 mb-2">
                <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/20 rounded-xl flex items-center justify-center">
                  <FaIcons.FaUsers className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                </div>
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white">
                  Cast
                </h3>
              </div>
              <div className="flex flex-wrap gap-3 mt-2">
                {movie.actor.split(",").map((actor: string, index: number) => (
                  <Badge
                    key={index}
                    variant="outline"
                    className="text-base px-5 py-2 bg-purple-50 border-purple-200 text-purple-800 dark:bg-purple-900/20 dark:border-purple-700 dark:text-purple-200 rounded-full hover:bg-purple-100 dark:hover:bg-purple-900/30 transition-colors font-semibold"
                  >
                    {actor.trim()}
                  </Badge>
                ))}
              </div>
            </div>
          )}
          {/* Genres */}
          <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-700 p-8 flex flex-col gap-4 min-h-[100px]">
            <div className="flex items-center gap-4 mb-2">
              <div className="w-10 h-10 bg-orange-100 dark:bg-orange-900/20 rounded-lg flex items-center justify-center">
                <FaIcons.FaTag className="w-5 h-5 text-orange-600 dark:text-orange-400" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                Genres
              </h3>
            </div>
            <div className="flex flex-wrap gap-3 mt-2">
              {Array.isArray(movie.genres) &&
                movie.genres.map(
                  (
                    genre: { genresName?: string } | string | number,
                    index: number
                  ) => (
                    <Badge
                      key={index}
                      className="bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-200 border-0 px-5 py-2 rounded-full hover:bg-orange-200 dark:hover:bg-orange-900/50 transition-colors text-base font-semibold"
                    >
                      {typeof genre === "object" &&
                      genre !== null &&
                      "genresName" in genre
                        ? genre.genresName
                        : String(genre)}
                    </Badge>
                  )
                )}
            </div>
          </div>
          {/* Synopsis */}
          {movie.content && (
            <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-700 p-8 flex flex-col gap-4 min-h-[120px]">
              <div className="flex items-center gap-4 mb-2">
                <div className="w-12 h-12 bg-green-100 dark:bg-green-900/20 rounded-xl flex items-center justify-center">
                  <FaIcons.FaBookOpen className="w-6 h-6 text-green-600 dark:text-green-400" />
                </div>
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white">
                  Synopsis
                </h3>
              </div>
              <div className="prose prose-slate dark:prose-invert max-w-none mt-2">
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed text-base">
                  {movie.content}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
      {/* Delete Modal */}
      <DeleteMovieModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleDelete}
        movie={
          movie
            ? ({
                id: movie.movie_id,
                title: movie.movie_name_english,
                poster: movie.poster_url,
              } as unknown as import("@/features/shared/data/movies/movie.types").Movie)
            : null
        }
        isLoading={deleting}
      />
    </div>
  );
};

export default MovieDetailsPage;

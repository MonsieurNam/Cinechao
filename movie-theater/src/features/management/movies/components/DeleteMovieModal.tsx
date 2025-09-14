import { Button } from "@/components/ui/button";
import type { Movie } from "@/features/shared/data/movies/movie.types";
import React from "react";
import * as FaIcons from "react-icons/fa";

interface DeleteMovieModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  movie: Movie | null;
  isLoading?: boolean;
}

const DeleteMovieModal: React.FC<DeleteMovieModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  movie,
  isLoading = false,
}) => {
  if (!isOpen || !movie) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 max-w-md w-full mx-4 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-red-500 to-red-600 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-100 dark:bg-red-900/30 rounded-xl flex items-center justify-center">
              <FaIcons.FaTrash className="w-5 h-5 text-red-600 dark:text-red-400" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">Delete Movie</h2>
              <p className="text-red-100 text-sm">
                Movie will be hidden from users
              </p>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Movie Info */}
          <div className="flex items-center gap-4 mb-6 p-4 bg-slate-50 dark:bg-slate-700 rounded-xl border border-slate-200 dark:border-slate-600">
            <img
              src={movie.poster}
              alt={movie.title}
              className="w-16 h-24 object-cover rounded-lg shadow-md border border-slate-200 dark:border-slate-600"
              onError={(e) => {
                e.currentTarget.src =
                  "https://via.placeholder.com/400x600/64748b/ffffff?text=No+Image";
              }}
            />
            <div className="flex-1">
              <h3 className="font-bold text-slate-900 dark:text-white text-lg mb-1">
                {movie.title}
              </h3>
              <p className="text-slate-600 dark:text-slate-400 text-sm mb-2">
                Directed by {movie.director}
              </p>
              <div className="flex items-center gap-2">
                <span className="text-xs bg-slate-200 dark:bg-slate-600 text-slate-700 dark:text-slate-300 px-2 py-1 rounded">
                  ID: {movie.id}
                </span>
                <span
                  className={`text-xs px-2 py-1 rounded capitalize ${
                    movie.status === "now-showing"
                      ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-200"
                      : movie.status === "coming-soon"
                      ? "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-200"
                      : "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-200"
                  }`}
                >
                  {movie.status?.replace("-", " ")}
                </span>
              </div>
            </div>
          </div>

          {/* Warning Message */}
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4 mb-6">
            <div className="flex items-start gap-3">
              <FaIcons.FaExclamationTriangle className="w-5 h-5 text-red-600 dark:text-red-400 mt-0.5 flex-shrink-0" />
              <div>
                <h4 className="font-semibold text-red-800 dark:text-red-200 mb-2">
                  Are you sure you want to delete this movie?
                </h4>
                <ul className="text-sm text-red-700 dark:text-red-300 space-y-1">
                  <li>• Movie will be hidden from users</li>
                  <li>• All movie data will be preserved</li>
                  <li>• Movie can be restored at any time</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isLoading}
              className="flex-1 order-2 sm:order-1"
            >
              <FaIcons.FaTimes className="w-4 h-4 mr-2" />
              Cancel
            </Button>
            <Button
              type="button"
              onClick={onConfirm}
              disabled={isLoading}
              className="flex-1 bg-red-600 hover:bg-red-700 text-white order-1 sm:order-2"
            >
              {isLoading ? (
                <>
                  <FaIcons.FaSpinner className="w-4 h-4 mr-2 animate-spin" />
                  Deleting...
                </>
              ) : (
                <>
                  <FaIcons.FaTrash className="w-4 h-4 mr-2" />
                  Delete Movie
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DeleteMovieModal;

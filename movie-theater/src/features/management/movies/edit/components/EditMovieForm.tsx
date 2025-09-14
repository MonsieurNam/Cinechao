/* eslint-disable @typescript-eslint/no-explicit-any */
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { Movie } from "@/types/movie";
import React, { useEffect, useState } from "react";
import * as FaIcons from "react-icons/fa";

interface EditMovieFormData {
  title: string;
  content: string;
  runningTime: number;
  poster: File | string | null;
  director: string;
  actor: string;
  productionCompany: string;
  genres: string[];
  version: string[];
  trailer: string;
  fromDate: string;
  toDate: string;
}

interface EditMovieFormProps {
  initialData: Movie;
  onSubmit: (data: EditMovieFormData) => Promise<void>;
  onCancel: () => void;
  loading?: boolean;
}

const EditMovieForm: React.FC<EditMovieFormProps> = ({
  initialData,
  onSubmit,
  onCancel,
  loading = false,
}) => {
  const [formData, setFormData] = useState<EditMovieFormData>({
    title: "",
    content: "",
    runningTime: 0,
    poster: null,
    director: "",
    actor: "",
    productionCompany: "",
    genres: [],
    version: [],
    trailer: "",
    fromDate: "",
    toDate: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  // Pre-fill form with initial data
  useEffect(() => {
    if (initialData) {
      setFormData({
        title: initialData.title || "",
        content: initialData.content || "",
        runningTime:
          typeof initialData.duration === "string"
            ? parseInt(initialData.duration.replace(/\D/g, "")) || 0
            : initialData.duration || 0,
        poster: initialData.poster || null,
        director: initialData.director || "",
        actor: Array.isArray(initialData.cast)
          ? initialData.cast.join(", ")
          : initialData.cast || "",
        productionCompany: initialData.productionCompany || "",
        genres: initialData.genres || [],
        version: initialData.version || [],
        trailer: initialData.trailerUrl || "",
        fromDate: initialData.fromDate || "",
        toDate: initialData.toDate || "",
      });
    }
  }, [initialData]);

  const handleInputChange = (field: keyof EditMovieFormData, value: any) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));

    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({
        ...prev,
        [field]: "",
      }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.title.trim()) {
      newErrors.title = "Movie title is required";
    }

    if (!formData.content.trim()) {
      newErrors.content = "Movie description is required";
    }

    if (formData.runningTime <= 0) {
      newErrors.runningTime = "Running time must be greater than 0";
    }

    if (!formData.director.trim()) {
      newErrors.director = "Director is required";
    }

    if (!formData.actor.trim()) {
      newErrors.actor = "Cast information is required";
    }

    if (!formData.fromDate) {
      newErrors.fromDate = "Release date is required";
    }

    if (!formData.toDate) {
      newErrors.toDate = "End date is required";
    }

    if (
      formData.fromDate &&
      formData.toDate &&
      formData.fromDate > formData.toDate
    ) {
      newErrors.toDate = "End date must be after release date";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      await onSubmit(formData);
    } catch (error) {
      console.error("Error updating movie:", error);
    }
  };

  // Add genre and version options
  const genreOptions = [
    "Action",
    "Adventure",
    "Animation",
    "Comedy",
    "Crime",
    "Documentary",
    "Drama",
    "Family",
    "Fantasy",
    "Horror",
    "Mystery",
    "Romance",
    "Sci-Fi",
    "Thriller",
    "War",
  ];

  const versionOptions = ["2D", "3D", "IMAX", "4DX", "ScreenX", "Dolby Atmos"];

  // Add genre selection handlers
  const handleGenreToggle = (genre: string) => {
    const currentGenres = formData.genres;
    const updatedGenres = currentGenres.includes(genre)
      ? currentGenres.filter((g) => g !== genre)
      : [...currentGenres, genre];

    handleInputChange("genres", updatedGenres);
  };

  const handleVersionToggle = (version: string) => {
    const currentVersions = formData.version;
    const updatedVersions = currentVersions.includes(version)
      ? currentVersions.filter((v) => v !== version)
      : [...currentVersions, version];

    handleInputChange("version", updatedVersions);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-orange-100 dark:bg-orange-900/20 rounded-2xl mb-6">
            <FaIcons.FaEdit className="w-8 h-8 text-orange-600 dark:text-orange-400" />
          </div>
          <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-3">
            Edit Movie
          </h1>
          <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
            Update movie information and manage all details in one place
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Basic Information Card */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
            <div className="bg-gradient-to-r from-orange-500 to-orange-600 px-8 py-6">
              <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                <FaIcons.FaFilm className="w-6 h-6" />
                Basic Information
              </h2>
              <p className="text-orange-100 mt-2">
                Essential movie details and metadata
              </p>
            </div>

            <div className="p-8 space-y-8">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Movie Title */}
                <div className="lg:col-span-2">
                  <Label
                    htmlFor="title"
                    className="text-base font-semibold text-slate-700 dark:text-slate-300 mb-4 block"
                  >
                    Movie Title <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="title"
                    type="text"
                    value={formData.title}
                    onChange={(e) => handleInputChange("title", e.target.value)}
                    className={`h-14 text-lg font-medium border-2 rounded-xl transition-all duration-200 ${
                      errors.title
                        ? "border-red-500 focus:border-red-500"
                        : "border-slate-300 focus:border-orange-500 dark:border-slate-600 dark:focus:border-orange-400"
                    }`}
                    placeholder="Enter movie title..."
                  />
                  {errors.title && (
                    <p className="mt-3 text-sm text-red-600 dark:text-red-400 flex items-center gap-2">
                      <FaIcons.FaExclamationCircle className="w-4 h-4" />
                      {errors.title}
                    </p>
                  )}
                </div>

                {/* Director */}
                <div>
                  <Label
                    htmlFor="director"
                    className="text-base font-semibold text-slate-700 dark:text-slate-300 mb-4 block"
                  >
                    Director <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="director"
                    type="text"
                    value={formData.director}
                    onChange={(e) =>
                      handleInputChange("director", e.target.value)
                    }
                    className={`h-14 text-lg font-medium border-2 rounded-xl transition-all duration-200 ${
                      errors.director
                        ? "border-red-500 focus:border-red-500"
                        : "border-slate-300 focus:border-orange-500 dark:border-slate-600 dark:focus:border-orange-400"
                    }`}
                    placeholder="Director name..."
                  />
                  {errors.director && (
                    <p className="mt-3 text-sm text-red-600 dark:text-red-400 flex items-center gap-2">
                      <FaIcons.FaExclamationCircle className="w-4 h-4" />
                      {errors.director}
                    </p>
                  )}
                </div>

                {/* Running Time */}
                <div>
                  <Label
                    htmlFor="runningTime"
                    className="text-base font-semibold text-slate-700 dark:text-slate-300 mb-4 block"
                  >
                    Running Time (minutes){" "}
                    <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="runningTime"
                    type="number"
                    min="1"
                    max="300"
                    value={formData.runningTime}
                    onChange={(e) =>
                      handleInputChange(
                        "runningTime",
                        parseInt(e.target.value) || 0
                      )
                    }
                    className={`h-14 text-lg font-medium border-2 rounded-xl transition-all duration-200 ${
                      errors.runningTime
                        ? "border-red-500 focus:border-red-500"
                        : "border-slate-300 focus:border-orange-500 dark:border-slate-600 dark:focus:border-orange-400"
                    }`}
                    placeholder="120"
                  />
                  {errors.runningTime && (
                    <p className="mt-3 text-sm text-red-600 dark:text-red-400 flex items-center gap-2">
                      <FaIcons.FaExclamationCircle className="w-4 h-4" />
                      {errors.runningTime}
                    </p>
                  )}
                </div>

                {/* Cast */}
                <div className="lg:col-span-2">
                  <Label
                    htmlFor="actor"
                    className="text-base font-semibold text-slate-700 dark:text-slate-300 mb-4 block"
                  >
                    Cast <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="actor"
                    type="text"
                    value={formData.actor}
                    onChange={(e) => handleInputChange("actor", e.target.value)}
                    className={`h-14 text-lg font-medium border-2 rounded-xl transition-all duration-200 ${
                      errors.actor
                        ? "border-red-500 focus:border-red-500"
                        : "border-slate-300 focus:border-orange-500 dark:border-slate-600 dark:focus:border-orange-400"
                    }`}
                    placeholder="Actor 1, Actor 2, Actor 3..."
                  />
                  <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                    Separate multiple actors with commas
                  </p>
                  {errors.actor && (
                    <p className="mt-3 text-sm text-red-600 dark:text-red-400 flex items-center gap-2">
                      <FaIcons.FaExclamationCircle className="w-4 h-4" />
                      {errors.actor}
                    </p>
                  )}
                </div>

                {/* Production Company */}
                <div className="lg:col-span-2">
                  <Label
                    htmlFor="productionCompany"
                    className="text-base font-semibold text-slate-700 dark:text-slate-300 mb-4 block"
                  >
                    Production Company <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="productionCompany"
                    type="text"
                    value={formData.productionCompany}
                    onChange={(e) =>
                      handleInputChange("productionCompany", e.target.value)
                    }
                    className={`h-14 text-lg font-medium border-2 rounded-xl transition-all duration-200 ${
                      errors.productionCompany
                        ? "border-red-500 focus:border-red-500"
                        : "border-slate-300 focus:border-orange-500 dark:border-slate-600 dark:focus:border-orange-400"
                    }`}
                    placeholder="Production company name..."
                  />
                  {errors.productionCompany && (
                    <p className="mt-3 text-sm text-red-600 dark:text-red-400 flex items-center gap-2">
                      <FaIcons.FaExclamationCircle className="w-4 h-4" />
                      {errors.productionCompany}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Genres & Versions Card */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
            <div className="bg-gradient-to-r from-blue-500 to-blue-600 px-8 py-6">
              <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                <FaIcons.FaTags className="w-6 h-6" />
                Categories & Formats
              </h2>
              <p className="text-blue-100 mt-2">
                Select movie genres and available viewing formats
              </p>
            </div>

            <div className="p-8 space-y-8">
              {/* Genres Selection */}
              <div>
                <Label className="text-base font-semibold text-slate-700 dark:text-slate-300 mb-6 block">
                  Genres <span className="text-red-500">*</span>
                </Label>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                  {genreOptions.map((genre) => (
                    <button
                      key={genre}
                      type="button"
                      onClick={() => handleGenreToggle(genre)}
                      className={`px-4 py-3 text-sm font-medium rounded-xl border-2 transition-all duration-200 ${
                        formData.genres.includes(genre)
                          ? "bg-orange-100 border-orange-300 text-orange-800 dark:bg-orange-900/30 dark:border-orange-600 dark:text-orange-200 shadow-lg scale-105"
                          : "bg-white border-slate-300 text-slate-700 hover:bg-slate-50 hover:border-slate-400 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-600"
                      }`}
                    >
                      {genre}
                    </button>
                  ))}
                </div>
                {formData.genres.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    <span className="text-sm text-slate-600 dark:text-slate-400">
                      Selected:
                    </span>
                    {formData.genres.map((genre) => (
                      <Badge
                        key={genre}
                        className="bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-200"
                      >
                        {genre}
                      </Badge>
                    ))}
                  </div>
                )}
                {errors.genres && (
                  <p className="mt-3 text-sm text-red-600 dark:text-red-400 flex items-center gap-2">
                    <FaIcons.FaExclamationCircle className="w-4 h-4" />
                    {errors.genres}
                  </p>
                )}
              </div>

              {/* Version Selection */}
              <div>
                <Label className="text-base font-semibold text-slate-700 dark:text-slate-300 mb-6 block">
                  Available Versions <span className="text-red-500">*</span>
                </Label>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                  {versionOptions.map((version) => (
                    <button
                      key={version}
                      type="button"
                      onClick={() => handleVersionToggle(version)}
                      className={`px-4 py-3 text-sm font-medium rounded-xl border-2 transition-all duration-200 ${
                        formData.version.includes(version)
                          ? "bg-blue-100 border-blue-300 text-blue-800 dark:bg-blue-900/30 dark:border-blue-600 dark:text-blue-200 shadow-lg scale-105"
                          : "bg-white border-slate-300 text-slate-700 hover:bg-slate-50 hover:border-slate-400 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-600"
                      }`}
                    >
                      {version}
                    </button>
                  ))}
                </div>
                {formData.version.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    <span className="text-sm text-slate-600 dark:text-slate-400">
                      Selected:
                    </span>
                    {formData.version.map((version) => (
                      <Badge
                        key={version}
                        className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-200"
                      >
                        {version}
                      </Badge>
                    ))}
                  </div>
                )}
                {errors.version && (
                  <p className="mt-3 text-sm text-red-600 dark:text-red-400 flex items-center gap-2">
                    <FaIcons.FaExclamationCircle className="w-4 h-4" />
                    {errors.version}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Schedule Card */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
            <div className="bg-gradient-to-r from-green-500 to-green-600 px-8 py-6">
              <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                <FaIcons.FaCalendarAlt className="w-6 h-6" />
                Schedule & Dates
              </h2>
              <p className="text-green-100 mt-2">
                Set movie release and end dates
              </p>
            </div>

            <div className="p-8">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* From Date */}
                <div>
                  <Label
                    htmlFor="fromDate"
                    className="text-base font-semibold text-slate-700 dark:text-slate-300 mb-4 block"
                  >
                    Release Date <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="fromDate"
                    type="date"
                    value={formData.fromDate}
                    onChange={(e) =>
                      handleInputChange("fromDate", e.target.value)
                    }
                    className={`h-14 text-lg font-medium border-2 rounded-xl transition-all duration-200 ${
                      errors.fromDate
                        ? "border-red-500 focus:border-red-500"
                        : "border-slate-300 focus:border-green-500 dark:border-slate-600 dark:focus:border-green-400"
                    }`}
                  />
                  {errors.fromDate && (
                    <p className="mt-3 text-sm text-red-600 dark:text-red-400 flex items-center gap-2">
                      <FaIcons.FaExclamationCircle className="w-4 h-4" />
                      {errors.fromDate}
                    </p>
                  )}
                </div>

                {/* To Date */}
                <div>
                  <Label
                    htmlFor="toDate"
                    className="text-base font-semibold text-slate-700 dark:text-slate-300 mb-4 block"
                  >
                    End Date <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="toDate"
                    type="date"
                    value={formData.toDate}
                    onChange={(e) =>
                      handleInputChange("toDate", e.target.value)
                    }
                    className={`h-14 text-lg font-medium border-2 rounded-xl transition-all duration-200 ${
                      errors.toDate
                        ? "border-red-500 focus:border-red-500"
                        : "border-slate-300 focus:border-green-500 dark:border-slate-600 dark:focus:border-green-400"
                    }`}
                  />
                  {errors.toDate && (
                    <p className="mt-3 text-sm text-red-600 dark:text-red-400 flex items-center gap-2">
                      <FaIcons.FaExclamationCircle className="w-4 h-4" />
                      {errors.toDate}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Media & Content Card */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
            <div className="bg-gradient-to-r from-purple-500 to-purple-600 px-8 py-6">
              <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                <FaIcons.FaPlay className="w-6 h-6" />
                Media & Content
              </h2>
              <p className="text-purple-100 mt-2">
                Movie description, trailer, and poster information
              </p>
            </div>

            <div className="p-8 space-y-8">
              {/* Movie Description */}
              <div>
                <Label
                  htmlFor="content"
                  className="text-base font-semibold text-slate-700 dark:text-slate-300 mb-4 block"
                >
                  Movie Description <span className="text-red-500">*</span>
                </Label>
                <Textarea
                  id="content"
                  value={formData.content}
                  onChange={(e) => handleInputChange("content", e.target.value)}
                  className={`min-h-32 text-base font-medium border-2 rounded-xl transition-all duration-200 resize-none ${
                    errors.content
                      ? "border-red-500 focus:border-red-500"
                      : "border-slate-300 focus:border-purple-500 dark:border-slate-600 dark:focus:border-purple-400"
                  }`}
                  placeholder="Describe the movie plot, storyline, and key highlights..."
                  rows={6}
                />
                {errors.content && (
                  <p className="mt-3 text-sm text-red-600 dark:text-red-400 flex items-center gap-2">
                    <FaIcons.FaExclamationCircle className="w-4 h-4" />
                    {errors.content}
                  </p>
                )}
              </div>

              {/* Trailer URL */}
              <div>
                <Label
                  htmlFor="trailer"
                  className="text-base font-semibold text-slate-700 dark:text-slate-300 mb-4 block"
                >
                  Trailer URL
                </Label>
                <Input
                  id="trailer"
                  type="url"
                  value={formData.trailer}
                  onChange={(e) => handleInputChange("trailer", e.target.value)}
                  className="h-14 text-lg font-medium border-2 rounded-xl transition-all duration-200 border-slate-300 focus:border-purple-500 dark:border-slate-600 dark:focus:border-purple-400"
                  placeholder="https://www.youtube.com/watch?v=..."
                />
              </div>

              {/* Current Poster Display */}
              {formData.poster && typeof formData.poster === "string" && (
                <div>
                  <Label className="text-base font-semibold text-slate-700 dark:text-slate-300 mb-4 block">
                    Current Poster
                  </Label>
                  <div className="flex items-center gap-6 p-6 bg-slate-50 dark:bg-slate-700 rounded-xl border-2 border-slate-200 dark:border-slate-600">
                    <img
                      src={formData.poster}
                      alt="Current poster"
                      className="w-24 h-36 object-cover rounded-lg shadow-lg border border-slate-200 dark:border-slate-600"
                    />
                    <div className="text-slate-600 dark:text-slate-400">
                      <p className="font-medium text-lg">
                        Current movie poster
                      </p>
                      <p className="text-sm mt-1">
                        Upload a new image to replace this poster
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex flex-col sm:flex-row gap-4 justify-end pt-8">
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              disabled={loading}
              className="order-2 sm:order-1 h-14 px-8 text-lg font-medium border-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <FaIcons.FaArrowLeft className="w-5 h-5 mr-3" />
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white order-1 sm:order-2 h-14 px-8 text-lg font-medium rounded-xl shadow-lg hover:shadow-xl transition-all duration-200"
            >
              {loading ? (
                <>
                  <FaIcons.FaSpinner className="w-5 h-5 mr-3 animate-spin" />
                  Updating...
                </>
              ) : (
                <>
                  <FaIcons.FaSave className="w-5 h-5 mr-3" />
                  Update Movie
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditMovieForm;

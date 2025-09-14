/* eslint-disable @typescript-eslint/no-explicit-any */
import { useCallback } from "react";
import type { AddMovieFormData } from "../types";
import type { MovieFormStateHook } from "./useMovieFormState";

// API service interface (sẽ implement sau)
interface MovieAPIService {
  createMovie: (
    data: AddMovieFormData
  ) => Promise<{ success: boolean; data?: any; error?: string }>;
}

// Mock API service (thay thế bằng real API sau)
const mockMovieAPI: MovieAPIService = {
  createMovie: async (data: AddMovieFormData) => {
    // Simulate API call
    return new Promise((resolve) => {
      setTimeout(() => {
        // Simulate success/error randomly for demo
        const success = Math.random() > 0.2; // 80% success rate

        if (success) {
          resolve({
            success: true,
            data: { id: Date.now(), ...data },
          });
        } else {
          resolve({
            success: false,
            error: "Failed to create movie. Please try again.",
          });
        }
      }, 2000); // 2 second delay
    });
  },
};

export const useMovieSubmit = (formState: MovieFormStateHook) => {
  const {
    formData,
    validateFormData,
    setSubmitting,
    setSubmitSuccess,
    setSubmitError,
    resetSubmitState,
  } = formState;

  // Convert form data to clean JSON for API
  const convertToSubmitData = (data: AddMovieFormData) => {
    return {
      // Basic Information
      title: data.title,
      description: data.description,
      genre: data.genre,
      duration: data.duration,
      language: data.language,
      rating: data.rating,
      director: data.director,
      cast: data.cast.filter((member) => member.trim() !== ""), // Remove empty cast members

      // Release Schedule
      fromDate: data.fromDate,
      toDate: data.toDate,

      // Movie Images (File info)
      poster: data.poster
        ? {
            name: data.poster.name,
            size: data.poster.size,
            type: data.poster.type,
            lastModified: data.poster.lastModified,
          }
        : null,
      banner: data.banner
        ? {
            name: data.banner.name,
            size: data.banner.size,
            type: data.banner.type,
            lastModified: data.banner.lastModified,
          }
        : null,

      // Movie Trailer
      trailerUrl: data.trailerUrl,

      // Showtimes
      showtimes: data.showtimes,

      // Metadata
      totalShowtimes: data.showtimes.length,
      submittedAt: new Date().toISOString(),
    };
  };

  // Main submit function
  const submitMovie = useCallback(async () => {
    try {
      // Reset previous submit state
      resetSubmitState();

      // Validate form before submit
      const isValid = validateFormData();
      if (!isValid) {
        setSubmitError("Please fix all validation errors before submitting.");
        return { success: false };
      }

      // Set submitting state
      setSubmitting(true);

      // Convert form data to clean JSON
      const submitData = convertToSubmitData(formData);

      // Log complete data to console
      console.group("🎬 MOVIE SUBMIT DATA");
      console.log(
        "📋 Complete Form Data:",
        JSON.stringify(submitData, null, 2)
      );
      console.log("🎯 Raw Form Data:", formData);
      console.log("📊 Data Summary:", {
        title: submitData.title,
        genre: submitData.genre,
        duration: `${submitData.duration} minutes`,
        castCount: submitData.cast.length,
        showtimesCount: submitData.showtimes.length,
        hasImages: {
          poster: !!submitData.poster,
          banner: !!submitData.banner,
        },
        dateRange: `${submitData.fromDate} to ${submitData.toDate}`,
      });
      console.groupEnd();

      // Simulate processing delay
      await new Promise((resolve) => setTimeout(resolve, 1500));

      // Success
      setSubmitSuccess(true);

      // Reset success state after 3 seconds
      setTimeout(() => {
        resetSubmitState();
      }, 3000);

      return {
        success: true,
        data: submitData,
        message: `Movie "${submitData.title}" data logged successfully!`,
      };
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "An unexpected error occurred.";
      setSubmitError(errorMessage);
      console.error("❌ Submit Error:", error);
      return {
        success: false,
        error: errorMessage,
      };
    } finally {
      setSubmitting(false);
    }
  }, [
    formData,
    validateFormData,
    setSubmitting,
    setSubmitSuccess,
    setSubmitError,
    resetSubmitState,
  ]);

  // Form submit handler
  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      submitMovie();
    },
    [submitMovie]
  );

  return {
    submitMovie,
    handleSubmit,
  };
};

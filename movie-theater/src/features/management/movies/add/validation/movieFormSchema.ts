/* eslint-disable @typescript-eslint/no-explicit-any */
import { z } from "zod";

// Custom validation messages
const messages = {
  required: "This field is required",
  string: "Must be a valid string",
  number: "Must be a valid number",
  email: "Must be a valid email address",
  url: "Must be a valid URL",
  file: "Please select a file",
  date: "Please select a valid date",
  array: "At least one item is required",
};

// File validation helper

// Showtime validation
const showtimeSchema = z.object({
  id: z.string(),
  date: z.string().min(1, "Date is required"),
  time: z.string().min(1, "Time is required"),
  cinemaRoom: z.string().min(1, "Cinema room is required"),
});

// Main movie form schema
export const movieFormSchema = z
  .object({
    // Basic Information
    title: z
      .string()
      .min(1, messages.required)
      .min(2, "Title must be at least 2 characters")
      .max(100, "Title must not exceed 100 characters"),

    description: z
      .string()
      .min(1, messages.required)
      .min(10, "Description must be at least 10 characters")
      .max(1000, "Description must not exceed 1000 characters"),

    genre: z.string().min(1, "Please select a genre"),

    duration: z
      .number({ invalid_type_error: "Duration must be a number" })
      .min(1, "Duration must be at least 1 minute")
      .max(600, "Duration must not exceed 600 minutes"),

    language: z.string().min(1, "Please select a language"),

    rating: z.string().min(1, "Please select a rating"),

    director: z
      .string()
      .min(1, messages.required)
      .min(2, "Director name must be at least 2 characters")
      .max(50, "Director name must not exceed 50 characters"),

    cast: z
      .array(z.string().min(1, "Cast member name cannot be empty"))
      .min(1, "At least one cast member is required")
      .max(10, "Maximum 10 cast members allowed"),

    // Release Schedule
    fromDate: z
      .string()
      .min(1, "Start date is required")
      .refine((date) => {
        const selectedDate = new Date(date);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return selectedDate >= today;
      }, "Start date cannot be in the past"),

    toDate: z.string().min(1, "End date is required"),

    // Movie Images
    poster: z
      .instanceof(File, { message: "Please upload a poster image" })
      .refine(
        (file) => file.size <= 2 * 1024 * 1024,
        "Poster size must be less than 2MB"
      )
      .refine(
        (file) => ["image/jpeg", "image/jpg", "image/png"].includes(file.type),
        "Poster must be JPG, JPEG or PNG format"
      ),

    banner: z
      .instanceof(File, { message: "Please upload a banner image" })
      .refine(
        (file) => file.size <= 2 * 1024 * 1024,
        "Banner size must be less than 2MB"
      )
      .refine(
        (file) => ["image/jpeg", "image/jpg", "image/png"].includes(file.type),
        "Banner must be JPG, JPEG or PNG format"
      )
      .optional()
      .nullable(),

    // Movie Trailer
    trailerUrl: z
      .string()
      .url("Please enter a valid URL")
      .refine((url) => {
        // YouTube URL validation
        const youtubeRegex =
          /^(https?:\/\/)?(www\.)?(youtube\.com\/watch\?v=|youtu\.be\/)/;
        return youtubeRegex.test(url);
      }, "Please enter a valid YouTube URL"),

    // Showtimes
    showtimes: z
      .array(showtimeSchema)
      .min(1, "At least one showtime is required")
      .max(50, "Maximum 50 showtimes allowed"),
  })
  .refine(
    (data) => {
      // Cross-field validation: fromDate must be before toDate
      if (data.fromDate && data.toDate) {
        return new Date(data.fromDate) <= new Date(data.toDate);
      }
      return true;
    },
    {
      message: "End date must be after or equal to start date",
      path: ["toDate"], // Error will appear on toDate field
    }
  );

// Type inference from schema
export type MovieFormData = z.infer<typeof movieFormSchema>;

// Validation error type
export interface ValidationErrors {
  [key: string]: string[];
}

// Helper function to format Zod errors
export const formatValidationErrors = (error: z.ZodError): ValidationErrors => {
  const errors: ValidationErrors = {};

  error.errors.forEach((err) => {
    const path = err.path.join(".");
    if (!errors[path]) {
      errors[path] = [];
    }
    errors[path].push(err.message);
  });

  return errors;
};

// Validate single field
export const validateField = (name: string, value: any): string => {
  switch (name) {
    case "title":
    case "director":
    case "content":
    case "trailer":
    case "productionCompany":
      if (typeof value === "string") {
        return !value.trim() ? "This field is required" : "";
      }
      if (typeof value === "number") {
        return !value ? "This field is required" : "";
      }
      return !value ? "This field is required" : "";
    case "ageRating":
      return !value ? "Age rating is required" : "";
    case "duration":
      return !value || value <= 0 ? "Duration must be greater than 0" : "";
    case "cast": {
      const castValue = Array.isArray(value) ? value.join(", ") : value;
      return typeof castValue === "string" && !castValue.trim()
        ? "Cast information is required"
        : "";
    }
    case "fromDate":
      return !value ? "Release date is required" : "";
    case "toDate":
      if (!value) return "End date is required";
      // Note: FormData comparison would need to be passed as parameter or accessed from form context
      // For now, just validate that toDate is provided
      return "";
    case "genres":
      return !value || value.length === 0
        ? "At least one genre must be selected"
        : "";
    case "version":
      return !value || value.length === 0
        ? "At least one version must be selected"
        : "";
    default:
      return "";
  }
};

// Validate entire form
export const validateForm = (data: Partial<MovieFormData>) => {
  try {
    movieFormSchema.parse(data);
    return { success: true, errors: {} };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return {
        success: false,
        errors: formatValidationErrors(error),
      };
    }
    return { success: false, errors: {} };
  }
};

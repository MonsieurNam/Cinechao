/* eslint-disable @typescript-eslint/no-explicit-any */
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import MiniLoadingOverlay from "@/components/ui/MiniLoadingOverlay";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import React from "react";
import * as FaIcons from "react-icons/fa";
import type { ValidationErrors } from "../../add/validation/movieFormSchema";

interface BasicInfoStepProps {
  formData: {
    title: string;
    director: string;
    duration: number;
    ageRating?: string;
  };
  errors: ValidationErrors;
  onInputChange: (field: string, value: any) => void;
  onBlur?: (field: string, value: any) => void;
}

const BasicInfoStep: React.FC<BasicInfoStepProps> = ({
  formData,
  errors,
  onInputChange,
  onBlur,
}) => {
  const loading = false; // TODO: thay bằng state thực tế nếu có

  return (
    <div style={{ position: "relative" }}>
      <MiniLoadingOverlay show={loading} />
      <div className="space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Movie Title */}
          <div className="lg:col-span-2">
            <Label
              htmlFor="title"
              className="text-base font-semibold text-slate-700 dark:text-slate-300 mb-4 block"
            >
              Movie Title <span className="text-red-500">*</span>
            </Label>

            <div className="relative">
              <Input
                id="title"
                type="text"
                value={formData.title}
                onChange={(e) => onInputChange("title", e.target.value)}
                onBlur={(e) => onBlur && onBlur("title", e.target.value)}
                className={`w-full h-14 pl-16 pr-4 text-lg font-medium border-2 rounded-xl transition-all duration-200 
                  ${
                    errors.title
                      ? "border-red-500 focus:border-red-500"
                      : "border-orange-300 bg-orange-50/50 dark:bg-orange-950/20 dark:border-orange-600"
                  }
                  focus:border-orange-500 focus:ring-2 focus:ring-orange-200 dark:focus:ring-orange-800`}
                placeholder="Enter movie title..."
              />

              {/* Movie Icon */}
              <div className="absolute left-2 top-1/2 transform -translate-y-1/2 pointer-events-none">
                <div
                  className={`w-12 h-12 rounded-lg flex items-center justify-center transition-all duration-200
                  ${
                    formData.title
                      ? "bg-orange-100 dark:bg-orange-900/30"
                      : "bg-slate-100 dark:bg-slate-800"
                  }`}
                >
                  <FaIcons.FaFilm
                    className={`w-6 h-6 transition-colors duration-200 ${
                      formData.title
                        ? "text-orange-600 dark:text-orange-400"
                        : "text-slate-500 dark:text-slate-400"
                    }`}
                  />
                </div>
              </div>
            </div>

            {errors.title && (
              <p className="mt-3 text-sm text-red-600 dark:text-red-400 flex items-center gap-2">
                <FaIcons.FaExclamationCircle className="w-4 h-4" />
                {errors.title}
              </p>
            )}
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              The official title of the movie
            </p>
          </div>

          {/* Director */}
          <div>
            <Label
              htmlFor="director"
              className="text-base font-semibold text-slate-700 dark:text-slate-300 mb-4 block"
            >
              Director <span className="text-red-500">*</span>
            </Label>

            <div className="relative">
              <Input
                id="director"
                type="text"
                value={formData.director}
                onChange={(e) => onInputChange("director", e.target.value)}
                onBlur={(e) => onBlur && onBlur("director", e.target.value)}
                className={`w-full h-14 pl-16 pr-4 text-lg font-medium border-2 rounded-xl transition-all duration-200 
                  ${
                    errors.director
                      ? "border-red-500 focus:border-red-500"
                      : "border-orange-300 bg-orange-50/50 dark:bg-orange-950/20 dark:border-orange-600"
                  }
                  focus:border-orange-500 focus:ring-2 focus:ring-orange-200 dark:focus:ring-orange-800`}
                placeholder="Enter director name (e.g., Anthony Russo)"
              />

              {/* Director Icon */}
              <div className="absolute left-2 top-1/2 transform -translate-y-1/2 pointer-events-none">
                <div
                  className={`w-12 h-12 rounded-lg flex items-center justify-center transition-all duration-200
                  ${
                    formData.director
                      ? "bg-orange-100 dark:bg-orange-900/30"
                      : "bg-slate-100 dark:bg-slate-800"
                  }`}
                >
                  <FaIcons.FaVideo
                    className={`w-6 h-6 transition-colors duration-200 ${
                      formData.director
                        ? "text-orange-600 dark:text-orange-400"
                        : "text-slate-500 dark:text-slate-400"
                    }`}
                  />
                </div>
              </div>
            </div>

            {errors.director && (
              <p className="mt-3 text-sm text-red-600 dark:text-red-400 flex items-center gap-2">
                <FaIcons.FaExclamationCircle className="w-4 h-4" />
                {errors.director}
              </p>
            )}
          </div>

          {/* Age Rating */}
          <div>
            <Label
              htmlFor="ageRating"
              className="text-base font-semibold text-slate-700 dark:text-slate-300 mb-4 block"
            >
              Age Rating <span className="text-red-500">*</span>
            </Label>
            <div className="relative">
              <Select
                value={formData.ageRating || ""}
                onValueChange={(value) => onInputChange("ageRating", value)}
              >
                <SelectTrigger
                  className={`w-full h-14 pl-16 pr-4 text-lg font-medium border-2 rounded-xl transition-all duration-200 ${
                    errors.ageRating && errors.ageRating.length > 0
                      ? "border-red-500 focus:border-red-500"
                      : "border-orange-300 bg-orange-50/50 dark:bg-orange-950/20 dark:border-orange-600"
                  } focus:border-orange-500 focus:ring-2 focus:ring-orange-200 dark:focus:ring-orange-800`}
                >
                  <SelectValue placeholder="Select age rating" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="G">G - General Audiences</SelectItem>
                  <SelectItem value="PG">PG - Parental Guidance</SelectItem>
                  <SelectItem value="PG-13">
                    PG-13 - Parents Strongly Cautioned
                  </SelectItem>
                  <SelectItem value="R">R - Restricted</SelectItem>
                  <SelectItem value="NC-17">NC-17 - Adults Only</SelectItem>
                  <SelectItem value="NR">NR - Not Rated</SelectItem>
                </SelectContent>
              </Select>
              {/* Age Rating Icon */}
              <div className="absolute left-2 top-1/2 transform -translate-y-1/2 pointer-events-none">
                <div
                  className={`w-12 h-12 rounded-lg flex items-center justify-center transition-all duration-200
                  ${
                    formData.ageRating
                      ? "bg-orange-100 dark:bg-orange-900/30"
                      : "bg-slate-100 dark:bg-slate-800"
                  }`}
                >
                  <FaIcons.FaIdBadge
                    className={`w-6 h-6 transition-colors duration-200 ${
                      formData.ageRating
                        ? "text-orange-600 dark:text-orange-400"
                        : "text-slate-500 dark:text-slate-400"
                    }`}
                  />
                </div>
              </div>
            </div>
            {errors.ageRating && (
              <p className="mt-3 text-sm text-red-600 dark:text-red-400 flex items-center gap-2">
                <FaIcons.FaExclamationCircle className="w-4 h-4" />
                {errors.ageRating}
              </p>
            )}
          </div>

          {/* Duration */}
          <div className="lg:col-span-2">
            <Label
              htmlFor="duration"
              className="text-base font-semibold text-slate-700 dark:text-slate-300 mb-4 block"
            >
              Duration (minutes) <span className="text-red-500">*</span>
            </Label>

            <div className="relative">
              <Input
                id="duration"
                type="number"
                min="1"
                max="300"
                value={formData.duration}
                onChange={(e) => onInputChange("duration", e.target.value)}
                onBlur={(e) => onBlur && onBlur("duration", e.target.value)}
                className={`w-full h-14 pl-16 pr-4 text-lg font-medium border-2 rounded-xl transition-all duration-200 
                  ${
                    errors.duration
                      ? "border-red-500 focus:border-red-500"
                      : "border-orange-300 bg-orange-50/50 dark:bg-orange-950/20 dark:border-orange-600"
                  }
                  focus:border-orange-500 focus:ring-2 focus:ring-orange-200 dark:focus:ring-orange-800`}
                placeholder="120"
              />

              {/* Clock Icon */}
              <div className="absolute left-2 top-1/2 transform -translate-y-1/2 pointer-events-none">
                <div
                  className={`w-12 h-12 rounded-lg flex items-center justify-center transition-all duration-200
                  ${
                    Number(formData.duration) > 0
                      ? "bg-orange-100 dark:bg-orange-900/30"
                      : "bg-slate-100 dark:bg-slate-800"
                  }`}
                >
                  <FaIcons.FaClock
                    className={`w-6 h-6 transition-colors duration-200 ${
                      Number(formData.duration) > 0
                        ? "text-orange-600 dark:text-orange-400"
                        : "text-slate-500 dark:text-slate-400"
                    }`}
                  />
                </div>
              </div>
            </div>

            {errors.duration && (
              <p className="mt-3 text-sm text-red-600 dark:text-red-400 flex items-center gap-2">
                <FaIcons.FaExclamationCircle className="w-4 h-4" />
                {errors.duration}
              </p>
            )}
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              Movie duration in minutes
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BasicInfoStep;

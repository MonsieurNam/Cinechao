/* eslint-disable @typescript-eslint/no-explicit-any */
import { DatePicker } from "@/components/ui/date-picker";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import MiniLoadingOverlay from "@/components/ui/MiniLoadingOverlay";
import { Textarea } from "@/components/ui/textarea";
import { format, parse } from "date-fns";
import React from "react";
import * as FaIcons from "react-icons/fa";

interface ContentMediaStepProps {
  formData: {
    content: string;
    trailer: string;
    cast: string[] | string;
    fromDate: string;
    toDate: string;
    poster?: File | string | null;
    banner?: File | string | null;
  };
  errors: Record<string, string[]>;
  onInputChange: (field: string, value: any) => void;
  onBlur?: (field: string, value: any) => void;
}

const ContentMediaStep: React.FC<ContentMediaStepProps> = ({
  formData,
  errors,
  onInputChange,
  onBlur,
}) => {
  const handleCastChange = (value: string) => {
    // Convert string to array for consistency
    onInputChange("cast", value);
  };

  const castValue = Array.isArray(formData.cast)
    ? formData.cast.join(", ")
    : formData.cast || "";

  const loading = false; // TODO: thay bằng state thực tế nếu có

  return (
    <div style={{ position: "relative" }}>
      <MiniLoadingOverlay show={loading} />
      <div className="space-y-8">
        {/* Movie Description */}
        <div>
          <Label
            htmlFor="content"
            className="text-base font-semibold text-slate-700 dark:text-slate-300 mb-4 block"
          >
            Movie Description <span className="text-red-500">*</span>
          </Label>

          <div className="relative">
            <Textarea
              id="content"
              value={formData.content}
              onChange={(e) => onInputChange("content", e.target.value)}
              onBlur={(e) => onBlur && onBlur("content", e.target.value)}
              className={`w-full min-h-32 px-4 py-4 text-base font-medium border-2 rounded-xl transition-all duration-200 resize-none
                ${
                  formData.content
                    ? "border-purple-300 bg-purple-50/50 dark:bg-purple-950/20 dark:border-purple-600"
                    : "border-slate-300 dark:border-slate-600 hover:border-purple-400 dark:hover:border-purple-500"
                }
                ${
                  errors.content
                    ? "border-red-500 focus:border-red-500"
                    : "focus:border-purple-500 focus:ring-2 focus:ring-purple-200 dark:focus:ring-purple-800"
                }`}
              placeholder="Describe the movie plot, main content, and highlights..."
              rows={6}
            />
          </div>

          {errors.content && (
            <p className="mt-3 text-sm text-red-600 dark:text-red-400 flex items-center gap-2">
              <FaIcons.FaExclamationCircle className="w-4 h-4" />
              {errors.content}
            </p>
          )}
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            Detailed description of movie content and storyline
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Cast */}
          <div>
            <Label
              htmlFor="cast"
              className="text-base font-semibold text-slate-700 dark:text-slate-300 mb-4 block"
            >
              Cast
            </Label>

            <div className="relative">
              <Input
                id="cast"
                type="text"
                value={castValue}
                onChange={(e) => handleCastChange(e.target.value)}
                onBlur={(e) => onBlur && onBlur("cast", e.target.value)}
                className={`w-full h-14 pl-16 pr-4 text-lg font-medium border-2 rounded-xl transition-all duration-200 
                  ${
                    castValue
                      ? "border-purple-300 bg-purple-50/50 dark:bg-purple-950/20 dark:border-purple-600"
                      : "border-slate-300 dark:border-slate-600 hover:border-purple-400 dark:hover:border-purple-500"
                  }
                  ${
                    errors.cast
                      ? "border-red-500 focus:border-red-500"
                      : "focus:border-purple-500 focus:ring-2 focus:ring-purple-200 dark:focus:ring-purple-800"
                  }`}
                placeholder="Enter actor names, separated by commas"
              />

              {/* Cast Icon */}
              <div className="absolute left-2 top-1/2 transform -translate-y-1/2 pointer-events-none">
                <div
                  className={`w-12 h-12 rounded-lg flex items-center justify-center transition-all duration-200
                  ${
                    castValue
                      ? "bg-purple-100 dark:bg-purple-900/30"
                      : "bg-slate-100 dark:bg-slate-800"
                  }`}
                >
                  <FaIcons.FaUsers
                    className={`w-6 h-6 transition-colors duration-200 ${
                      castValue
                        ? "text-purple-600 dark:text-purple-400"
                        : "text-slate-500 dark:text-slate-400"
                    }`}
                  />
                </div>
              </div>
            </div>

            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              List of main actors and actresses
            </p>
          </div>

          {/* Trailer URL */}
          <div>
            <Label
              htmlFor="trailer"
              className="text-base font-semibold text-slate-700 dark:text-slate-300 mb-4 block"
            >
              Trailer URL <span className="text-red-500">*</span>
            </Label>

            <div className="relative">
              <Input
                id="trailer"
                type="url"
                value={formData.trailer}
                onChange={(e) => onInputChange("trailer", e.target.value)}
                onBlur={(e) => onBlur && onBlur("trailer", e.target.value)}
                className={`w-full h-14 pl-16 pr-4 text-lg font-medium border-2 rounded-xl transition-all duration-200 
                  ${
                    formData.trailer
                      ? "border-purple-300 bg-purple-50/50 dark:bg-purple-950/20 dark:border-purple-600"
                      : "border-slate-300 dark:border-slate-600 hover:border-purple-400 dark:hover:border-purple-500"
                  }
                  ${
                    errors.trailer
                      ? "border-red-500 focus:border-red-500"
                      : "focus:border-purple-500 focus:ring-2 focus:ring-purple-200 dark:focus:ring-purple-800"
                  }`}
                placeholder="https://www.youtube.com/watch?v=..."
              />

              {/* Trailer Icon */}
              <div className="absolute left-2 top-1/2 transform -translate-y-1/2 pointer-events-none">
                <div
                  className={`w-12 h-12 rounded-lg flex items-center justify-center transition-all duration-200
                  ${
                    formData.trailer
                      ? "bg-purple-100 dark:bg-purple-900/30"
                      : "bg-slate-100 dark:bg-slate-800"
                  }`}
                >
                  <FaIcons.FaPlay
                    className={`w-6 h-6 transition-colors duration-200 ${
                      formData.trailer
                        ? "text-purple-600 dark:text-purple-400"
                        : "text-slate-500 dark:text-slate-400"
                    }`}
                  />
                </div>
              </div>
            </div>

            {errors.trailer && (
              <p className="mt-3 text-sm text-red-600 dark:text-red-400 flex items-center gap-2">
                <FaIcons.FaExclamationCircle className="w-4 h-4" />
                {errors.trailer}
              </p>
            )}
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              YouTube link or movie trailer video
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Release Date */}
          <div>
            <Label
              htmlFor="fromDate"
              className="text-base font-semibold text-slate-700 dark:text-slate-300 mb-4 block"
            >
              Release Date <span className="text-red-500">*</span>
            </Label>

            <div className="relative">
              <DatePicker
                date={
                  formData.fromDate
                    ? parse(formData.fromDate, "yyyy-MM-dd", new Date())
                    : undefined
                }
                onDateChange={(date) => {
                  onInputChange(
                    "fromDate",
                    date ? format(date, "yyyy-MM-dd") : ""
                  );
                }}
                placeholder="mm/dd/yyyy"
                className={
                  `w-full` +
                  (errors.fromDate
                    ? " border-red-500 focus:border-red-500"
                    : "")
                }
              />
            </div>

            {errors.fromDate && (
              <p className="mt-3 text-sm text-red-600 dark:text-red-400 flex items-center gap-2">
                <FaIcons.FaExclamationCircle className="w-4 h-4" />
                {errors.fromDate}
              </p>
            )}
          </div>

          {/* End Date */}
          <div>
            <Label
              htmlFor="toDate"
              className="text-base font-semibold text-slate-700 dark:text-slate-300 mb-4 block"
            >
              End Date <span className="text-red-500">*</span>
            </Label>

            <div className="relative">
              <DatePicker
                date={
                  formData.toDate
                    ? parse(formData.toDate, "yyyy-MM-dd", new Date())
                    : undefined
                }
                onDateChange={(date) => {
                  onInputChange(
                    "toDate",
                    date ? format(date, "yyyy-MM-dd") : ""
                  );
                }}
                placeholder="mm/dd/yyyy"
                className={
                  `w-full` +
                  (errors.toDate ? " border-red-500 focus:border-red-500" : "")
                }
              />
            </div>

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
  );
};

export default ContentMediaStep;

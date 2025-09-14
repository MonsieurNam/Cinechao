/* eslint-disable @typescript-eslint/no-explicit-any */
import { Label } from "@/components/ui/label";
import MiniLoadingOverlay from "@/components/ui/MiniLoadingOverlay";
import PosterUploader from "@/features/management/movies/add/components/PosterUploader";
import React from "react";
import * as FaIcons from "react-icons/fa";

interface MediaShowtimeStepProps {
  formData: {
    poster: File | string | null;
    banner: File | string | null;
  };
  errors: Record<string, string[]>;
  onInputChange: (field: string, value: any) => void;
}

const MediaShowtimeStep: React.FC<MediaShowtimeStepProps> = ({
  formData,
  errors,
  onInputChange,
}) => {
  const loading = false; // TODO: thay bằng state thực tế nếu có

  return (
    <div style={{ position: "relative" }}>
      <MiniLoadingOverlay show={loading} />
      <div className="space-y-10">
        {/* Media Upload Section */}
        <div>
          <Label className="text-base font-semibold text-slate-700 dark:text-slate-300 mb-6 block">
            Movie Images
          </Label>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Poster Upload */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                <FaIcons.FaImage className="w-5 h-5 text-purple-600" />
                Movie Poster
              </h3>
              <div className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-950/20 dark:to-purple-900/30 p-6 rounded-xl border border-purple-200 dark:border-purple-800">
                <PosterUploader
                  type="poster"
                  value={
                    formData.poster instanceof File ? formData.poster : null
                  }
                  onChange={(file) => onInputChange("poster", file)}
                  error={errors.poster?.join(", ")}
                />
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Vertical poster image (2:3 ratio). Recommended size: 300x450px
              </p>
            </div>

            {/* Banner Upload */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                <FaIcons.FaImage className="w-5 h-5 text-indigo-600" />
                Movie Banner
              </h3>
              <div className="bg-gradient-to-br from-indigo-50 to-indigo-100 dark:from-indigo-950/20 dark:to-indigo-900/30 p-6 rounded-xl border border-indigo-200 dark:border-indigo-800">
                <PosterUploader
                  type="banner"
                  value={
                    formData.banner instanceof File ? formData.banner : null
                  }
                  onChange={(file) => onInputChange("banner", file)}
                  error={errors.banner?.join(", ")}
                />
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Horizontal banner image (16:9 ratio). Recommended size:
                1920x1080px
              </p>
            </div>
          </div>

          {/* Upload Guidelines */}
          <div className="mt-6 p-4 bg-yellow-50 dark:bg-yellow-950/20 border border-yellow-200 dark:border-yellow-800 rounded-xl">
            <div className="flex items-start gap-3">
              <FaIcons.FaInfoCircle className="w-5 h-5 text-yellow-600 dark:text-yellow-400 mt-0.5" />
              <div>
                <h4 className="text-sm font-semibold text-yellow-800 dark:text-yellow-200">
                  Image Upload Guidelines
                </h4>
                <ul className="text-xs text-yellow-700 dark:text-yellow-300 mt-2 space-y-1">
                  <li>• Only accepts JPG, PNG or WebP files</li>
                  <li>• Maximum file size: 5MB</li>
                  <li>• High quality, clear and sharp images</li>
                  <li>
                    • Poster: 2:3 ratio (vertical), Banner: 16:9 ratio
                    (horizontal)
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Review Section */}
        <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-xl border border-slate-200 dark:border-slate-700">
          <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2 mb-4">
            <FaIcons.FaCheckCircle className="w-5 h-5 text-green-600" />
            Ready to Complete
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
            You have completed all necessary steps. Please review the
            information and click "Complete" to save the movie.
          </p>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div className="flex items-center gap-2">
              <FaIcons.FaFilm className="w-4 h-4 text-orange-500" />
              <span className="text-slate-600 dark:text-slate-400">
                Basic Information
              </span>
            </div>
            <div className="flex items-center gap-2">
              <FaIcons.FaPlay className="w-4 h-4 text-purple-500" />
              <span className="text-slate-600 dark:text-slate-400">
                Content & Media
              </span>
            </div>
            <div className="flex items-center gap-2">
              <FaIcons.FaTags className="w-4 h-4 text-blue-500" />
              <span className="text-slate-600 dark:text-slate-400">
                Genres & Versions
              </span>
            </div>
            <div className="flex items-center gap-2">
              <FaIcons.FaTheaterMasks className="w-4 h-4 text-emerald-500" />
              <span className="text-slate-600 dark:text-slate-400">
                Media & Showtimes
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MediaShowtimeStep;

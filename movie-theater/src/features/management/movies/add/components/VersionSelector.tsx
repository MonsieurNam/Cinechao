import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import React from "react";
import * as FaIcons from "react-icons/fa";
import { MOVIE_VERSIONS, type MovieVersion } from "../types";

interface VersionSelectorProps {
  value: MovieVersion
  onChange: (value: MovieVersion) => void;
  error?: string;
}

const VersionSelector: React.FC<VersionSelectorProps> = ({
  value,
  onChange,
  error,
}) => {
  return (
    <div className="w-full">
      <Label className="text-sm font-medium text-slate-700 dark:text-slate-300">
        Movie Version <span className="text-red-500">*</span>
      </Label>
      <RadioGroup value={value} onValueChange={onChange} className="mt-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 max-w-full">
          {MOVIE_VERSIONS.map((version) => (
            <div
              key={version.value}
              className="flex items-center space-x-2 min-w-0"
            >
              <RadioGroupItem
                value={version.value}
                id={version.value}
                className={`${error ? "border-red-500" : ""} flex-shrink-0`}
              />
              <Label
                htmlFor={version.value}
                className="flex-1 cursor-pointer min-w-0"
              >
                <div className="flex items-center gap-2">
                  {version.value === "2D" && (
                    <FaIcons.FaFilm className="text-blue-500 flex-shrink-0" />
                  )}
                  {version.value === "3D" && (
                    <FaIcons.FaCube className="text-green-500 flex-shrink-0" />
                  )}
                  {version.value === "IMAX" && (
                    <FaIcons.FaExpand className="text-orange-500 flex-shrink-0" />
                  )}
                  <div className="min-w-0">
                    <div className="font-medium text-slate-900 dark:text-white">
                      {version.label}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {version.description}
                    </div>
                  </div>
                </div>
              </Label>
            </div>
          ))}
        </div>
      </RadioGroup>
      {error && (
        <p className="mt-2 text-sm text-red-600 dark:text-red-400 flex items-center gap-1">
          <FaIcons.FaExclamationTriangle className="w-3 h-3 flex-shrink-0" />
          {error}
        </p>
      )}
      <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
        Select the viewing format for this movie
      </p>
    </div>
  );
};

export default VersionSelector;

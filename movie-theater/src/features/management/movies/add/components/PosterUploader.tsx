/* eslint-disable @typescript-eslint/no-explicit-any */
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import React, { useCallback, useMemo, useState } from "react";
import { useDropzone } from "react-dropzone";
import * as FaIcons from "react-icons/fa";

interface PosterUploaderProps {
  type: "poster" | "banner";
  value: File | string | null;
  onChange: (file: File | null) => void;
  error?: string;
}

const PosterUploader: React.FC<PosterUploaderProps> = ({
  type,
  value,
  onChange,
  error,
}) => {
  const [showUploader, setShowUploader] = useState(!value); // Show uploader when no file
  const maxSize = 2 * 1024 * 1024; // 2MB
  const acceptedFileTypes = {
    "image/png": [".png"],
    "image/jpeg": [".jpg", ".jpeg"],
    "image/jpg": [".jpg"],
    "image/webp": [".webp"],
    "image/jfif": [".jfif"],
  };

  const onDrop = useCallback(
    (acceptedFiles: File[], rejectedFiles: any[]) => {
      if (rejectedFiles.length > 0) {
        // Handle rejected files
        onChange(null);
        return;
      }

      if (acceptedFiles.length > 0) {
        const file = acceptedFiles[0];
        onChange(file);
      }
    },
    [onChange]
  );

  const {
    getRootProps,
    getInputProps,
    isDragActive,
    isDragAccept,
    isDragReject,
  } = useDropzone({
    onDrop,
    accept: acceptedFileTypes,
    maxSize,
    multiple: false,
    disabled: false,
  });

  // Create preview URL
  const previewUrl = useMemo(() => {
    if (value instanceof File) {
      return URL.createObjectURL(value);
    }
    if (typeof value === "string" && value.startsWith("http")) {
      return value;
    }
    return null;
  }, [value]);

  // Cleanup preview URL
  React.useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleRemoveFile = useCallback(() => {
    onChange(null);
    setShowUploader(false); // Hide uploader after remove
  }, [onChange]);

  const handleChangeFile = useCallback(() => {
    setShowUploader(true); // Show uploader when user wants to change
  }, []);

  // Hide uploader when file is successfully uploaded
  React.useEffect(() => {
    if (value) {
      setShowUploader(false);
    }
  }, [value]);

  const isPoster = type === "poster";
  const title = isPoster ? "Movie Poster" : "Movie Banner";
  const aspectRatio = isPoster ? "aspect-[2/3]" : "aspect-[16/9]";

  // Dynamic styling based on dropzone state
  const dropzoneStyles = useMemo(() => {
    let baseStyles =
      "relative border-2 border-dashed rounded-xl transition-all duration-200 cursor-pointer";

    if (isDragActive) {
      if (isDragAccept) {
        baseStyles += " border-green-400 bg-green-50/50 dark:bg-green-950/20";
      } else if (isDragReject) {
        baseStyles += " border-red-400 bg-red-50/50 dark:bg-red-950/20";
      } else {
        baseStyles +=
          " border-orange-400 bg-orange-50/50 dark:bg-orange-950/20";
      }
    } else if (value) {
      baseStyles += " border-green-300 bg-green-50/50 dark:bg-green-950/20";
    } else if (error) {
      baseStyles += " border-red-300 bg-red-50/50 dark:bg-red-950/20";
    } else {
      baseStyles +=
        " border-slate-300 dark:border-slate-600 hover:border-orange-400 dark:hover:border-orange-500";
    }

    return baseStyles;
  }, [isDragActive, isDragAccept, isDragReject, value, error]);

  return (
    <div className="w-full">
      <Label className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-3 block">
        {title} {isPoster && <span className="text-red-500">*</span>}
      </Label>

      <div className="space-y-4">
        {/* Dropzone - Only show when no file OR user clicked Change */}
        {(!value || showUploader) && (
          <div {...getRootProps({ className: dropzoneStyles })}>
            <input {...getInputProps()} />

            {!value ? (
              <div className="p-8 text-center">
                <div className="mx-auto w-16 h-16 mb-4 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                  {isDragActive ? (
                    <FaIcons.FaCloudUploadAlt className="w-8 h-8 text-orange-500 animate-bounce" />
                  ) : (
                    <FaIcons.FaImage className="w-8 h-8 text-slate-400" />
                  )}
                </div>

                <h4 className="text-lg font-medium text-slate-900 dark:text-white mb-2">
                  {isDragActive
                    ? isDragReject
                      ? "File not supported"
                      : "Drop your image here"
                    : `Upload ${title}`}
                </h4>

                <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
                  {isDragActive
                    ? isDragReject
                      ? "Only PNG, JPG, JPEG files under 2MB are accepted"
                      : "Release to upload"
                    : "Drag and drop your image here, or click to browse"}
                </p>

                <div className="text-xs text-slate-400 dark:text-slate-500 space-y-1 mb-4">
                  <p>Supported formats: PNG, JPG, JPEG, WEBP, JFIF</p>
                  <p>
                    Maximum size: 2MB{" "}
                    {isPoster
                      ? "(2:3 ratio recommended)"
                      : "(16:9 ratio recommended)"}
                  </p>
                </div>

                {!isDragActive && (
                  <Button
                    type="button"
                    variant="outline"
                    className="border-orange-300 text-orange-600 hover:bg-orange-50 dark:hover:bg-orange-950/20"
                  >
                    <FaIcons.FaUpload className="w-4 h-4 mr-2" />
                    Choose File
                  </Button>
                )}
              </div>
            ) : (
              <div className="p-6">
                {/* Preview Image */}
                <div className="mb-4">
                  <div
                    className={`${aspectRatio} w-full max-w-xs mx-auto bg-gray-200 rounded-lg overflow-hidden shadow-lg`}
                  >
                    {previewUrl ? (
                      <img
                        src={previewUrl}
                        alt={`${title} preview`}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gray-300">
                        <FaIcons.FaSpinner className="w-6 h-6 text-gray-500 animate-spin" />
                      </div>
                    )}
                  </div>
                </div>

                {/* File Info */}
                <div className="bg-slate-50 dark:bg-slate-800/50 rounded-lg p-4">
                  {value instanceof File ? (
                    <>
                      <div className="flex items-center gap-2 mb-2">
                        <FaIcons.FaCheckCircle className="w-5 h-5 text-green-500" />
                        <h4 className="font-medium text-slate-900 dark:text-white truncate">
                          {value.name}
                        </h4>
                      </div>
                      <div className="text-sm text-slate-500 dark:text-slate-400 mb-4">
                        <p>Size: {(value.size / 1024 / 1024).toFixed(2)} MB</p>
                        <p>Type: {value.type.split("/")[1]?.toUpperCase()}</p>
                      </div>
                    </>
                  ) : typeof value === "string" && value.startsWith("http") ? (
                    <div className="flex items-center gap-2 mb-2">
                      <FaIcons.FaCheckCircle className="w-5 h-5 text-green-500" />
                      <h4 className="font-medium text-slate-900 dark:text-white truncate">
                        {value}
                      </h4>
                    </div>
                  ) : null}

                  <div className="flex justify-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="border-orange-300 text-orange-600 hover:bg-orange-50"
                      onClick={handleChangeFile}
                    >
                      <FaIcons.FaExchangeAlt className="w-3 h-3 mr-1" />
                      Change
                    </Button>

                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="border-red-300 text-red-600 hover:bg-red-50"
                      onClick={handleRemoveFile}
                    >
                      <FaIcons.FaTrash className="w-3 h-3 mr-1" />
                      Remove
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* File Preview - Only show when file exists AND uploader is hidden */}
        {value && !showUploader && (
          <div className="p-6">
            {/* Preview Image */}
            <div className="mb-4">
              <div
                className={`${aspectRatio} w-full max-w-xs mx-auto bg-gray-200 rounded-lg overflow-hidden shadow-lg`}
              >
                {previewUrl ? (
                  <img
                    src={previewUrl}
                    alt={`${title} preview`}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gray-300">
                    <FaIcons.FaSpinner className="w-6 h-6 text-gray-500 animate-spin" />
                  </div>
                )}
              </div>
            </div>

            {/* File Info */}
            <div className="bg-slate-50 dark:bg-slate-800/50 rounded-lg p-4">
              {value instanceof File ? (
                <>
                  <div className="flex items-center gap-2 mb-2">
                    <FaIcons.FaCheckCircle className="w-5 h-5 text-green-500" />
                    <h4 className="font-medium text-slate-900 dark:text-white truncate">
                      {value.name}
                    </h4>
                  </div>
                  <div className="text-sm text-slate-500 dark:text-slate-400 mb-4">
                    <p>Size: {(value.size / 1024 / 1024).toFixed(2)} MB</p>
                    <p>Type: {value.type.split("/")[1]?.toUpperCase()}</p>
                  </div>
                </>
              ) : typeof value === "string" && value.startsWith("http") ? (
                <div className="flex items-center gap-2 mb-2">
                  <FaIcons.FaCheckCircle className="w-5 h-5 text-green-500" />
                  <h4 className="font-medium text-slate-900 dark:text-white truncate">
                    {value}
                  </h4>
                </div>
              ) : null}

              <div className="flex justify-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="border-orange-300 text-orange-600 hover:bg-orange-50"
                  onClick={handleChangeFile}
                >
                  <FaIcons.FaExchangeAlt className="w-3 h-3 mr-1" />
                  Change
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="border-red-300 text-red-600 hover:bg-red-50"
                  onClick={handleRemoveFile}
                >
                  <FaIcons.FaTrash className="w-3 h-3 mr-1" />
                  Remove
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <p className="text-sm text-red-600 dark:text-red-400 flex items-center gap-1">
            <FaIcons.FaExclamationTriangle className="w-3 h-3" />
            {error}
          </p>
        )}

        {/* Help Text */}
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {isPoster
            ? "Upload a vertical poster image that will be displayed on movie cards and detail pages (Max: 2MB)"
            : "Upload a horizontal banner image that will be used as the main movie backdrop (Max: 2MB)"}
        </p>
      </div>
    </div>
  );
};

export default PosterUploader;

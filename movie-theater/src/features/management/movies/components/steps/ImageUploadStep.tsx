/* eslint-disable @typescript-eslint/no-explicit-any */
import MiniLoadingOverlay from "@/components/ui/MiniLoadingOverlay";
import React from "react";
import PosterUploader from "../../add/components/PosterUploader";

interface ImageUploadStepProps {
  formData: {
    poster?: File | string | null;
    banner?: File | string | null;
  };
  errors: Record<string, string[]>;
  onInputChange: (field: string, value: any) => void;
}

const ImageUploadStep: React.FC<ImageUploadStepProps> = ({
  formData,
  errors,
  onInputChange,
}) => {
  const loading = false; // TODO: thay bằng state thực tế nếu có

  return (
    <div style={{ position: "relative" }}>
      <MiniLoadingOverlay show={loading} />
      <div className="space-y-10">
        <div>
          <PosterUploader
            type="poster"
            value={formData.poster ?? null}
            onChange={(file) => onInputChange("poster", file)}
            error={errors.poster?.join(", ")}
          />
        </div>
        <div>
          <PosterUploader
            type="banner"
            value={formData.banner ?? null}
            onChange={(file) => onInputChange("banner", file)}
            error={undefined}
          />
        </div>
      </div>
    </div>
  );
};

export default ImageUploadStep;

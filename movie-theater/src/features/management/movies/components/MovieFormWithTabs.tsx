/* eslint-disable @typescript-eslint/no-explicit-any */
import { useAppDispatch, useAppSelector } from "@/app/hooks/useRedux";
import LoadingOverlay from "@/components/ui/LoadingOverlay";
import { addMovieWithUpload } from "@/features/management/movies/add/addMovieThunk";
import { updateMovieWithUpload } from "@/features/management/movies/edit/updateMovieThunk";
import type { Movie } from "@/services/movie";
import React, { useEffect, useState } from "react";
import * as FaIcons from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import MovieFormTabs from "./MovieFormTabs";
import BasicInfoStep from "./steps/BasicInfoStep";
import ContentMediaStep from "./steps/ContentMediaStep";
import GenreVersionStep from "./steps/GenreVersionStep";
import ImageUploadStep from "./steps/ImageUploadStep";

export interface MovieFormData {
  title: string;
  content: string;
  duration: number;
  poster: File | string | null;
  banner: File | string | null;
  director: string;
  cast: string[];
  productionCompany: string;
  genres: string[];
  version: string[];
  trailer: string;
  fromDate: string;
  toDate: string;
  ageRating: string;
}

interface MovieFormWithTabsProps {
  initialData?: Movie | null;
  onCancel: () => void;
  isLoading?: boolean;
  mode?: "add" | "edit";
  movieId?: string;
}

// Helper function để chuyển đổi Movie từ services sang format form
const convertMovieToFormData = (movie: Movie): MovieFormData => {
  return {
    title: movie.title || "",
    content: movie.description || "",
    duration: Number(movie.duration) || 0,
    poster: movie.posterUrl || null,
    banner: movie.posterUrl || null, // Fallback to poster if no banner
    director: movie.director || "",
    cast: Array.isArray(movie.cast)
      ? movie.cast
      : movie.cast
      ? [movie.cast]
      : [],
    productionCompany: "0", // Default value, will need to be fetched separately
    genres: movie.genre || [],
    version: ["1"], // Default to 2D version
    trailer: movie.trailerUrl || "",
    fromDate: movie.releaseDate || "",
    toDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
      .toISOString()
      .split("T")[0], // +30 days
    ageRating: movie.rating?.toString() || "",
  };
};

const MovieFormWithTabs: React.FC<MovieFormWithTabsProps> = ({
  initialData = null,
  onCancel,
  isLoading = false,
  mode = "add",
  movieId,
}) => {
  const [currentStep, setCurrentStep] = useState(0);

  const [formData, setFormData] = useState<MovieFormData>({
    title: "",
    content: "",
    duration: 0,
    poster: null,
    banner: null,
    director: "",
    cast: [],
    productionCompany: "0",
    genres: [],
    version: [],
    trailer: "",
    fromDate: "",
    toDate: "",
    ageRating: "",
  });

  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [validatedSteps, setValidatedSteps] = useState<Set<number>>(new Set());

  const dispatch = useAppDispatch();
  const loading = useAppSelector((state) => state.movie.loading);
  const navigate = useNavigate();

  useEffect(() => {
    if (initialData && mode === "edit") {
      setFormData(convertMovieToFormData(initialData));
    }
  }, [initialData, mode]);

  // === BẮT ĐẦU THAY ĐỔI GIAI ĐOẠN 2 ===

  // 1. Định nghĩa các trường cho mỗi bước
  const stepFieldsMap: Record<number, (keyof MovieFormData)[]> = {
    0: ["title", "director", "ageRating", "duration"], // Basic Info
    1: ["content", "trailer", "cast", "fromDate", "toDate"], // Content & Media
    2: ["genres", "version"], // Genre & Version
  };

  const validateField = (name: string, value: any): string => {
    switch (name) {
      case "title":
      case "director":
      case "content":
      case "trailer":
        return typeof value === "string" && !value.trim()
          ? "This field is required"
          : "";
      case "productionCompany":
        if (typeof value === "string") {
          return !value ? "Production company is required" : "";
        }
        if (typeof value === "number") {
          return !value ? "Production company is required" : "";
        }
        return !value ? "Production company is required" : "";
      case "ageRating":
        return !value ? "Age rating is required" : "";
      case "duration":
        return !value || value <= 0 ? "Duration must be greater than 0" : "";
      case "cast": {
        // Không còn bắt buộc, luôn hợp lệ
        return "";
      }
      case "fromDate":
        return !value ? "Release date is required" : "";
      case "toDate":
        if (!value) return "End date is required";
        if (formData.fromDate && value < formData.fromDate) {
          return "End date must be after release date";
        }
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

  // 2. Xây dựng hàm xác thực cho từng bước
  const validateStep = (stepIndex: number): boolean => {
    const fieldsToValidate = stepFieldsMap[stepIndex];
    if (!fieldsToValidate) return true;

    let isStepValid = true;
    const newErrors: Record<string, string[]> = { ...errors };

    fieldsToValidate.forEach((field) => {
      if (field === "poster" || field === "banner") return;
      const value = formData[field as keyof MovieFormData];
      const error = validateField(field, value);
      if (error) {
        isStepValid = false;
        newErrors[field] = [error];
      } else if (newErrors[field]) {
        delete newErrors[field];
      }
    });

    setErrors(newErrors);
    return isStepValid;
  };

  // === KẾT THÚC THAY ĐỔI GIAI ĐOẠN 2 ===

  const handleInputChange = (field: keyof MovieFormData, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    const error = validateField(field, value);
    setErrors((prev) => {
      const newErrors = { ...prev };
      if (error) {
        newErrors[field] = [error];
      } else {
        delete newErrors[field];
      }
      return newErrors;
    });
  };

  const handleInputChangeWrapper = (field: string, value: any) => {
    handleInputChange(field as keyof MovieFormData, value);
  };

  const handleBlur = (name: string, value: any) => {
    const error = validateField(name, value);
    setErrors((prev) => {
      const newErrors = { ...prev };
      if (error) {
        newErrors[name] = [error];
      } else {
        delete newErrors[name];
      }
      return newErrors;
    });
  };

  const steps = [
    // ... (định nghĩa steps không thay đổi)
    {
      id: "basic-info",
      title: "Basic Information",
      description: "Movie title, director, and main details",
      icon: <FaIcons.FaInfoCircle className="w-6 h-6" />,
      component: (
        <BasicInfoStep
          formData={{
            title: formData.title,
            director: formData.director,
            duration: formData.duration,
            ageRating: formData.ageRating,
          }}
          errors={errors}
          onInputChange={handleInputChangeWrapper}
          onBlur={handleBlur}
        />
      ),
    },
    {
      id: "content-media",
      title: "Content & Media",
      description: "Description, trailer, and cast information",
      icon: <FaIcons.FaPlay className="w-6 h-6" />,
      component: (
        <ContentMediaStep
          formData={{
            content: formData.content,
            trailer: formData.trailer,
            cast: formData.cast,
            fromDate: formData.fromDate,
            toDate: formData.toDate,
            poster: formData.poster,
            banner: formData.banner,
          }}
          errors={{
            ...errors,
            cast: [], // Không truyền lỗi cast xuống để input không hiển thị lỗi
          }}
          onInputChange={handleInputChangeWrapper}
          onBlur={handleBlur}
        />
      ),
    },
    {
      id: "genre-version",
      title: "Genre & Version",
      description: "Select movie genres and versions",
      icon: <FaIcons.FaTags className="w-6 h-6" />,
      component: (
        <GenreVersionStep
          formData={{
            genres: formData.genres.map(Number),
            version: formData.version.map(Number),
            poster: formData.poster as File | null,
            productionCompany: Number(formData.productionCompany),
          }}
          errors={errors}
          onInputChange={handleInputChangeWrapper}
        />
      ),
    },
    {
      id: "image-upload",
      title: "Upload Images",
      description: "Upload movie poster and banner images",
      icon: <FaIcons.FaImage className="w-6 h-6" />,
      component: (
        <ImageUploadStep
          formData={{
            poster: formData.poster,
            banner: formData.banner,
          }}
          errors={errors}
          onInputChange={handleInputChangeWrapper}
        />
      ),
    },
  ].map((step, index) => ({
    ...step,
    // Thêm trạng thái lỗi vào mỗi bước để truyền xuống UI
    hasError: Object.keys(stepFieldsMap[index] || {}).some(
      (field) => errors[field]
    ),
  }));

  const handleNext = () => {
    const isCurrentStepValid = validateStep(currentStep);

    if (isCurrentStepValid) {
      // Đánh dấu bước hiện tại đã hợp lệ
      setValidatedSteps((prev) => new Set(prev).add(currentStep));
      if (currentStep < steps.length - 1) {
        setCurrentStep(currentStep + 1);
      }
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleTabClick = (targetIndex: number) => {
    // Cho phép quay lại bất kỳ bước nào trước bước hiện tại
    if (targetIndex < currentStep) {
      setCurrentStep(targetIndex);
      return;
    }

    // Chỉ cho phép đi tới nếu bước hiện tại đã hợp lệ
    const isCurrentStepValid = validateStep(currentStep);
    if (isCurrentStepValid && targetIndex > currentStep) {
      // Đánh dấu bước hiện tại đã hợp lệ
      setValidatedSteps((prev) => new Set(prev).add(currentStep));
      // Cho phép nhảy tới các bước đã được validate trước đó hoặc bước tiếp theo
      if (validatedSteps.has(targetIndex) || targetIndex === currentStep + 1) {
        setCurrentStep(targetIndex);
      }
    }
  };

  const handleSubmit = async () => {
    // Validate tất cả các bước
    let isValid = true;
    for (let i = 0; i < steps.length; i++) {
      if (!validateStep(i)) {
        isValid = false;
        setCurrentStep(i);
        break;
      }
    }
    if (!isValid) return;
    try {
      const posterFile =
        formData.poster instanceof File ? formData.poster : null;
      const bannerFile =
        formData.banner instanceof File ? formData.banner : null;
      const genres = formData.genres.map(Number);
      const version = formData.version.map(Number);
      const companyId = Number(formData.productionCompany);
      const actor =
        Array.isArray(formData.cast) && formData.cast.length > 0
          ? formData.cast.join(", ")
          : null;
      const safeContent =
        typeof formData.content === "string"
          ? formData.content.replace(/"/g, '\\"')
          : formData.content;
      const payload = {
        movie_name_english: formData.title,
        director: formData.director,
        actor,
        content: safeContent,
        from_date: formData.fromDate,
        to_date: formData.toDate,
        trailer_url: formData.trailer,
        duration: Number(formData.duration),
        age_rating: formData.ageRating,
        version_id: version[0],
        company_id: companyId,
        genres,
      };

      let resultAction;
      if (mode === "edit" && movieId) {
        // Update movie
        resultAction = await dispatch(
          updateMovieWithUpload({
            movieId,
            formData: payload,
            posterFile,
            bannerFile,
            oldPosterUrl: initialData?.posterUrl || "",
            oldBannerUrl: initialData?.posterUrl || "",
          })
        );
      } else {
        // Add movie
        resultAction = await dispatch(
          addMovieWithUpload({ formData: payload, posterFile, bannerFile })
        );
      }

      if (
        (mode === "edit" &&
          updateMovieWithUpload.fulfilled.match(resultAction)) ||
        (mode === "add" && addMovieWithUpload.fulfilled.match(resultAction))
      ) {
        // Nếu update thành công, chuyển về trang chi tiết movie
        if (mode === "edit" && movieId) {
          navigate(`/app/admin/movie-management/view/${movieId}`);
        } else {
          navigate("/app/admin/movie-management");
        }
      }
    } catch {
      // Có thể show toast lỗi nếu muốn
    }
  };

  // Thêm biến kiểm tra hợp lệ form
  const isFormValid = Boolean(
    formData.title &&
      formData.director &&
      formData.duration &&
      formData.poster &&
      formData.version &&
      formData.version.length === 1 &&
      formData.productionCompany &&
      formData.genres &&
      formData.genres.length > 0
  );

  return (
    <>
      {<LoadingOverlay show={loading} />}
      <MovieFormTabs
        steps={steps}
        onSubmit={handleSubmit}
        onCancel={onCancel}
        isLoading={isLoading || loading}
        submitButtonText={mode === "edit" ? "Update Movie" : "Add Movie"}
        mode={mode}
        currentStep={currentStep}
        onNext={handleNext}
        onPrevious={handlePrevious}
        onTabClick={handleTabClick}
        errors={errors}
        validatedSteps={validatedSteps}
        isFormValid={isFormValid}
      />
    </>
  );
};
export default MovieFormWithTabs;

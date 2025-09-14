// CLONE từ MovieFormWithTabs.tsx để làm form Edit Movie riêng biệt
// Sẽ chỉnh sửa logic khởi tạo dữ liệu và submit cho phù hợp với edit

/* eslint-disable @typescript-eslint/no-explicit-any */
import { useAppDispatch, useAppSelector } from "@/app/hooks/useRedux";
import LoadingOverlay from "@/components/ui/LoadingOverlay";
import { updateMovieWithUpload } from "@/features/management/movies/edit/updateMovieThunk";
import React, { useEffect, useState } from "react";
import * as FaIcons from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import MovieFormTabs from "../../components/MovieFormTabs";
import BasicInfoStep from "../../components/steps/BasicInfoStep";
import ContentMediaStep from "../../components/steps/ContentMediaStep";
import GenreVersionStep from "../../components/steps/GenreVersionStep";
import ImageUploadStep from "../../components/steps/ImageUploadStep";

// Định nghĩa type chuẩn cho response API chi tiết movie
export interface MovieDetailAPI {
  movie_id: string;
  movie_name_english: string;
  director: string;
  actor: string;
  content: string;
  from_date: string;
  to_date: string;
  trailer_url: string;
  poster_url: string;
  banner_url: string;
  rating: number;
  duration: number;
  age_rating: string;
  version_id: number;
  company_id: number;
  version?: {
    version_id: number;
    version_name: string;
    price: number;
  };
  genres?: number[];
  company_name?: string;
}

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

interface EditMovieFormWithTabsProps {
  initialData: MovieDetailAPI;
  onCancel: () => void;
  isLoading?: boolean;
  movieId: string;
}

const EditMovieFormWithTabs: React.FC<EditMovieFormWithTabsProps> = ({
  initialData,
  onCancel,
  isLoading = false,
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
  const [companyName, setCompanyName] = useState<string>("");

  // Thêm state để lưu trữ dữ liệu gốc
  const [originalData, setOriginalData] = useState<MovieFormData | null>(null);

  useEffect(() => {
    if (initialData) {
      const newFormData = {
        title: initialData.movie_name_english || "",
        content: initialData.content || "",
        duration: Number(initialData.duration) || 0,
        poster: initialData.poster_url || null,
        banner: initialData.banner_url || null,
        director: initialData.director || "",
        cast: initialData.actor
          ? initialData.actor.split(",").map((s: string) => s.trim())
          : [],
        productionCompany: initialData.company_id
          ? String(initialData.company_id)
          : "0",
        genres: initialData.genres
          ? initialData.genres.map((g: any) => String(g))
          : [],
        version: initialData.version_id ? [String(initialData.version_id)] : [],
        trailer: initialData.trailer_url || "",
        fromDate: initialData.from_date || "",
        toDate: initialData.to_date || "",
        ageRating: initialData.age_rating || "",
      };

      setFormData(newFormData);
      setOriginalData(newFormData); // Lưu dữ liệu gốc
      setCompanyName(initialData.company_name || "");
    }
  }, [initialData]);

  // Hàm kiểm tra xem có thay đổi nào không
  const hasChanges = (): boolean => {
    if (!originalData) return false;

    // So sánh từng trường
    const fieldsToCompare: (keyof MovieFormData)[] = [
      "title",
      "content",
      "duration",
      "director",
      "trailer",
      "fromDate",
      "toDate",
      "ageRating",
      "productionCompany",
    ];

    for (const field of fieldsToCompare) {
      if (formData[field] !== originalData[field]) {
        return true;
      }
    }

    // So sánh arrays
    if (JSON.stringify(formData.cast) !== JSON.stringify(originalData.cast)) {
      return true;
    }

    if (
      JSON.stringify(formData.genres) !== JSON.stringify(originalData.genres)
    ) {
      return true;
    }

    if (
      JSON.stringify(formData.version) !== JSON.stringify(originalData.version)
    ) {
      return true;
    }

    // So sánh poster và banner (chỉ khi có file mới)
    if (formData.poster instanceof File || formData.banner instanceof File) {
      return true;
    }

    return false;
  };

  // Hàm xử lý save changes
  const handleSaveChanges = async () => {
    if (!hasChanges()) return;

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
      // Xử lý poster_url và banner_url
      const poster_url =
        formData.poster instanceof File ? null : formData.poster;
      const banner_url =
        formData.banner instanceof File ? null : formData.banner;

      const payload = {
        movie_name_english: formData.title,
        director: formData.director,
        actor,
        content: safeContent,
        from_date: formData.fromDate,
        to_date: formData.toDate,
        trailer_url: formData.trailer,
        poster_url,
        banner_url,
        duration: Number(formData.duration),
        age_rating: formData.ageRating,
        version_id: version[0],
        company_id: companyId,
        genres,
      };

      const resultAction = await dispatch(
        updateMovieWithUpload({
          movieId,
          formData: payload,
          posterFile,
          bannerFile,
          oldPosterUrl: initialData?.poster_url || "",
          oldBannerUrl: initialData?.banner_url || "",
        })
      );

      if (updateMovieWithUpload.fulfilled.match(resultAction)) {
        // Cập nhật originalData sau khi save thành công
        setOriginalData(formData);
        // Có thể hiển thị thông báo thành công ở đây
      }
    } catch (error) {
      console.error("Error saving changes:", error);
      // Có thể hiển thị thông báo lỗi ở đây
    }
  };

  // Steps config
  const stepFieldsMap: Record<number, (keyof MovieFormData)[]> = {
    0: ["title", "director", "ageRating", "duration"],
    1: ["content", "trailer", "cast", "fromDate", "toDate"],
    2: ["genres", "version"],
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
            cast: [],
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
            companyName: companyName,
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
    hasError: Object.keys(stepFieldsMap[index] || {}).some(
      (field) => errors[field]
    ),
  }));

  const handleNext = () => {
    const isCurrentStepValid = validateStep(currentStep);
    if (isCurrentStepValid) {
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
    if (targetIndex < currentStep) {
      setCurrentStep(targetIndex);
      return;
    }
    const isCurrentStepValid = validateStep(currentStep);
    if (isCurrentStepValid && targetIndex > currentStep) {
      setValidatedSteps((prev) => new Set(prev).add(currentStep));
      if (validatedSteps.has(targetIndex) || targetIndex === currentStep + 1) {
        setCurrentStep(targetIndex);
      }
    }
  };

  const handleSubmit = async () => {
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
      // Xử lý poster_url và banner_url
      const poster_url =
        formData.poster instanceof File ? null : formData.poster;
      const banner_url =
        formData.banner instanceof File ? null : formData.banner;

      const payload = {
        movie_name_english: formData.title,
        director: formData.director,
        actor,
        content: safeContent,
        from_date: formData.fromDate,
        to_date: formData.toDate,
        trailer_url: formData.trailer,
        poster_url,
        banner_url,
        duration: Number(formData.duration),
        age_rating: formData.ageRating,
        version_id: version[0],
        company_id: companyId,
        genres,
      };
      const resultAction = await dispatch(
        updateMovieWithUpload({
          movieId,
          formData: payload,
          posterFile,
          bannerFile,
          oldPosterUrl: initialData?.poster_url || "",
          oldBannerUrl: initialData?.banner_url || "",
        })
      );
      if (updateMovieWithUpload.fulfilled.match(resultAction)) {
        navigate(`/app/admin/movie-management/view/${movieId}`);
      }
    } catch {
      // Có thể show toast lỗi nếu muốn
    }
  };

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

  if (!formData.title) {
    return <LoadingOverlay show={true} />;
  }

  return (
    <>
      {<LoadingOverlay show={loading} />}
      <MovieFormTabs
        steps={steps}
        onSubmit={handleSubmit}
        onCancel={onCancel}
        isLoading={isLoading || loading}
        submitButtonText="Update Movie"
        mode="edit"
        currentStep={currentStep}
        onNext={handleNext}
        onPrevious={handlePrevious}
        onTabClick={handleTabClick}
        errors={errors}
        validatedSteps={validatedSteps}
        isFormValid={isFormValid}
        onSaveChanges={handleSaveChanges}
        hasChanges={hasChanges()}
      />
    </>
  );
};

export default EditMovieFormWithTabs;

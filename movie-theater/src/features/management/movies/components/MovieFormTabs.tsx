import { Button } from "@/components/ui/button";
import React from "react"; // Xóa useState
import * as FaIcons from "react-icons/fa";

interface TabStep {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  component: React.ReactNode;
  isValid?: boolean;
}

// === BẮT ĐẦU THAY ĐỔI GIAI ĐOẠN 1 ===
// 1. Cập nhật interface để nhận props mới
interface MovieFormTabsProps {
  steps: TabStep[];
  onSubmit: () => void;
  onCancel: () => void;
  isLoading?: boolean;
  submitButtonText?: string;
  mode?: "add" | "edit";
  // Props mới để điều khiển từ bên ngoài
  currentStep: number;
  onNext: () => void;
  onPrevious: () => void;
  onTabClick: (index: number) => void;
  // Add the errors prop
  errors?: Record<string, string[]>;
  validatedSteps?: Set<number>;
  isFormValid?: boolean;
  // Props mới cho Save Changes
  onSaveChanges?: () => void;
  hasChanges?: boolean;
}
// === KẾT THÚC THAY ĐỔI GIAI ĐOẠN 1 ===

const MovieFormTabs: React.FC<MovieFormTabsProps> = ({
  steps,
  onSubmit,
  onCancel,

  isLoading = false,
  submitButtonText = "Submit",
  mode = "add",
  // Nhận các props mới
  currentStep,
  onNext,
  onPrevious,
  onTabClick,
  isFormValid = true,
  // Props mới cho Save Changes
  onSaveChanges,
  hasChanges = false,
}) => {
  // Xóa useState quản lý currentStep ở đây
  // const [currentStep, setCurrentStep] = useState(0);

  // Xóa các hàm điều khiển nội bộ
  // const handleNext = () => { ... };
  // const handlePrevious = () => { ... };
  // const handleTabClick = () => { ... };

  const isLastStep = currentStep === steps.length - 1;
  const isFirstStep = currentStep === 0;
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Nút quay lại trang quản lý phim */}
        <div className="mb-6 flex justify-start">
          <button
            type="button"
            onClick={onCancel}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-600 transition font-medium shadow"
          >
            <FaIcons.FaArrowLeft className="w-4 h-4" />
            Back to Movie Management
          </button>
        </div>

        {/* Header (không đổi) */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-orange-100 dark:bg-orange-900/20 rounded-2xl mb-6">
            <FaIcons.FaFilm className="w-8 h-8 text-orange-600 dark:text-orange-400" />
          </div>
          <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-3">
            {mode === "edit" ? "Edit Movie" : "Add New Movie"}
          </h1>
          <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
            {mode === "edit"
              ? "Update movie information and manage all details"
              : "Create a new movie entry with all essential information"}
          </p>
        </div>

        {/* Progress Indicator */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            {steps.map((step, index) => (
              <div key={step.id} className="flex-1 relative">
                {/* Step Button - Sử dụng onTabClick từ props */}
                <button
                  onClick={() => onTabClick(index)} // THAY ĐỔI Ở ĐÂY
                  className={`w-full p-4 rounded-xl transition-all duration-300 group
                    ${
                      index === currentStep
                        ? "bg-orange-500 text-white shadow-lg transform scale-105"
                        : index < currentStep
                        ? "bg-green-500 text-white cursor-pointer hover:bg-green-600"
                        : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700"
                    }`}
                >
                  {/* ... (Nội dung nút không đổi) */}
                  <div className="flex flex-col items-center space-y-2">
                    <div
                      className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300
                        ${
                          index === currentStep
                            ? "bg-white/20"
                            : index < currentStep
                            ? "bg-white/20"
                            : "bg-slate-100 dark:bg-slate-700 group-hover:bg-slate-200 dark:group-hover:bg-slate-600"
                        }`}
                    >
                      {index < currentStep ? (
                        <FaIcons.FaCheck className="w-6 h-6" />
                      ) : (
                        <span
                          className={index === currentStep ? "text-white" : ""}
                        >
                          {step.icon}
                        </span>
                      )}
                    </div>
                    <div className="text-center">
                      <h3 className="text-sm font-semibold">{step.title}</h3>
                      <p className="text-xs opacity-75 hidden sm:block">
                        {step.description}
                      </p>
                    </div>
                  </div>
                </button>

                {/* Connector Line (không đổi) */}
                {/* ĐÃ ẨN ĐƯỜNG GẠCH NGANG */}
                {/*
                {index < steps.length - 1 && (
                  <div
                    className={`absolute top-6 left-full w-full h-1 -translate-x-1/2 z-0 transition-all duration-300
                      ${
                        index < currentStep
                          ? "bg-green-500"
                          : "bg-slate-200 dark:bg-slate-700"
                      }`}
                  />
                )}
                */}
              </div>
            ))}
          </div>
        </div>

        {/* Current Step Content (không đổi) */}
        <div className="mb-8">
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
            <div className="bg-gradient-to-r from-orange-500 to-orange-600 px-8 py-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                    {steps[currentStep].icon}
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-white">
                      {steps[currentStep].title}
                    </h2>
                    <p className="text-orange-100 mt-1">
                      {steps[currentStep].description}
                    </p>
                  </div>
                </div>
                <div className="text-white/80 text-sm font-medium">
                  Step {currentStep + 1} / {steps.length}
                </div>
              </div>
            </div>
            <div className="p-8">{steps[currentStep].component}</div>
          </div>
        </div>

        {/* Navigation */}
        <div className="flex flex-col sm:flex-row gap-4 justify-between">
          <div className="flex gap-4">
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              disabled={isLoading}
              className="flex items-center gap-2"
            >
              <FaIcons.FaTimes className="w-4 h-4" />
              Cancel
            </Button>
          </div>

          <div className="flex gap-4">
            {/* Save Changes button for edit mode */}
            {mode === "edit" && onSaveChanges && (
              <Button
                type="button"
                onClick={onSaveChanges}
                disabled={isLoading || !hasChanges}
                className="bg-blue-500 hover:bg-blue-600 text-white flex items-center gap-2"
              >
                {isLoading ? (
                  <>
                    <FaIcons.FaSpinner className="w-4 h-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <FaIcons.FaSave className="w-4 h-4" />
                    Save Changes
                  </>
                )}
              </Button>
            )}

            {!isFirstStep && (
              <Button
                type="button"
                variant="outline"
                onClick={onPrevious} // THAY ĐỔI Ở ĐÂY
                disabled={isLoading}
                className="flex items-center gap-2"
              >
                <FaIcons.FaArrowLeft className="w-4 h-4" />
                Previous
              </Button>
            )}

            {!isLastStep ? (
              <Button
                type="button"
                onClick={onNext} // THAY ĐỔI Ở ĐÂY
                className="bg-orange-500 hover:bg-orange-600 text-white flex items-center gap-2"
                disabled={isLoading}
              >
                Next
                <FaIcons.FaArrowRight className="w-4 h-4" />
              </Button>
            ) : (
              <Button
                type="button"
                onClick={onSubmit}
                disabled={isLoading || !isFormValid}
                className="bg-green-500 hover:bg-green-600 text-white flex items-center gap-2"
              >
                {isLoading ? (
                  <>
                    <FaIcons.FaSpinner className="w-4 h-4 animate-spin" />
                    {mode === "edit" ? "Updating..." : "Adding..."}
                  </>
                ) : (
                  <>
                    <FaIcons.FaSave className="w-4 h-4" />
                    {submitButtonText}
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MovieFormTabs;

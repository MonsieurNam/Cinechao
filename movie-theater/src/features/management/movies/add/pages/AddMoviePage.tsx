import { ROUTE_PATHS } from "@/app/routes/config/routePaths";
import React from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import MovieFormWithTabs, {
  type MovieFormData,
} from "../../components/MovieFormWithTabs";

const AddMoviePage: React.FC = () => {
  const navigate = useNavigate();

  const handleBack = () => {
    navigate(ROUTE_PATHS.ADMIN.MOVIE_MANAGEMENT);
  };

  const handleSubmit = async (data: MovieFormData) => {
    try {
      console.log("Form submitted:", data);

      // Simulate API call delay
      await new Promise((resolve) => setTimeout(resolve, 1500));

      // Show success notification
      toast.success(`🎬 Movie "${data.title}" added successfully!`, {
        position: "top-right",
        autoClose: 4000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
      });

      // Navigate back to movie management after short delay
      setTimeout(() => {
        navigate(ROUTE_PATHS.ADMIN.MOVIE_MANAGEMENT);
      }, 1000);
    } catch (error) {
      console.error("Error adding movie:", error);
      toast.error("❌ Failed to add movie. Please try again.", {
        position: "top-right",
        autoClose: 5000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
      });
    }
  };

  return (
    <div className="w-full">
      {/* Form Container - Remove max-width constraints that might cause issues */}
      <div className="w-full">
        <MovieFormWithTabs
          onSubmit={handleSubmit}
          onCancel={handleBack}
          mode="add"
        />
      </div>
    </div>
  );
};

export default AddMoviePage;

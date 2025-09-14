/* eslint-disable @typescript-eslint/no-explicit-any */
// hooks/useForgotPassword.ts
import { useState } from "react";
import { toast } from "react-toastify";
import { apiClient } from "@/services/api";

export const useForgotPassword = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);

 const submitForgotPassword = async (email: string) => {
  setIsSubmitting(true);
  try {
    await apiClient.post("/auth/forgot-password", { email });
    toast.success("Password reset email has been sent. Please check your mail.");
    return true;
  } catch (error: any) {
    let errorMessage = "Email sending failed. Please try again.";

    if (error?.response?.status === 404) {
      errorMessage = "Email does not exist in the system. Please check and try again.";
    } else if (error?.response?.data?.error) {
      errorMessage = error.response.data.error;
    }

    toast.error(errorMessage);
    return false;
  } finally {
    setIsSubmitting(false);
  }
};


  return { isSubmitting, submitForgotPassword };
};

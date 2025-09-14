/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from "react";
import { toast } from "react-toastify";
import { apiClient } from "@/services/api";
import { useNavigate } from "react-router-dom";

export const useResetPassword = (email: string) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  const submitResetPassword = async (
    otp: string,
    newPassword: string,
    confirmPassword: string
  ) => {
    if (!otp || !newPassword || !confirmPassword) {
      toast.error("Vui lòng điền đầy đủ thông tin");
      return;
    }

    if (!/^\d{6}$/.test(otp)) {
      toast.error("OTP phải gồm đúng 6 chữ số");
      return;
    }

    if (newPassword.length < 6) {
      toast.error("Mật khẩu phải có ít nhất 6 ký tự");
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error("Mật khẩu xác nhận không khớp");
      return;
    }

    setIsSubmitting(true);

    try {
      await apiClient.post("/auth/reset-password", {
        email,
        otp,
        newPassword,
        confirmPassword,
      });
      toast.success("Password reset successful.");
      navigate("/login");
    } catch (error: any) {
  const errorMessage =
    error?.response?.data?.error?.message ||
    error?.response?.data?.error ||
    "Password reset failed. Please try again.";

  toast.error(errorMessage);
} finally {
      setIsSubmitting(false);
    }
  };

  return { isSubmitting, submitResetPassword };
};

import React, { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { useResetPassword } from "../hooks/useResetPassword";

interface ResetPasswordFormProps {
  email: string;
}

const ResetPasswordForm: React.FC<ResetPasswordFormProps> = ({ email }) => {
  const [otp, setOtp] = useState("");
  const [otpError, setOtpError] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [confirmPasswordError, setConfirmPasswordError] = useState("");
  const { isSubmitting, submitResetPassword } = useResetPassword(email);

  const validateOtp = (value: string) => {
    if (!/^\d*$/.test(value)) {
      setOtpError("OTP can only contain numbers");
    } else if (value.length > 6) {
      setOtpError("OTP cannot exceed 6 digits");
    } else if (value.length > 0 && value.length < 6) {
      setOtpError("OTP must be 6 digits");
    } else {
      setOtpError("");
    }
  };

  const validatePassword = (value: string) => {
    if (value.length > 0 && value.length < 6) {
      setPasswordError("Password must be at least 6 characters");
    } else {
      setPasswordError("");
    }
  };

  const validateConfirmPassword = (value: string) => {
    if (value !== newPassword) {
      setConfirmPasswordError("Confirmation password does not match");
    } else {
      setConfirmPasswordError("");
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (otpError) return;
    submitResetPassword(otp, newPassword, confirmPassword);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* OTP Input */}
      <div>
        <label className="block mb-1 font-semibold text-black dark:text-white">
          Enter OTP <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          value={otp}
          onChange={(e) => {
            const value = e.target.value;
            setOtp(value);
            validateOtp(value);
          }}
          className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-3 bg-white dark:bg-neutral-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-400 transition"
          placeholder="Enter OTP"
          required
          disabled={isSubmitting}
        />
        {otpError && <p className="text-sm text-red-500 mt-1">{otpError}</p>}
      </div>

      {/* New Password */}
      <div className="relative">
        <label className="block mb-1 font-semibold text-black dark:text-white">
          New Password <span className="text-red-500">*</span>
        </label>
        <input
          type={showNewPassword ? "text" : "password"}
          value={newPassword}
          onChange={(e) => {
            const value = e.target.value;
            setNewPassword(value);
            validatePassword(value);
            if (confirmPassword) validateConfirmPassword(confirmPassword);
          }}
          className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-3 bg-white dark:bg-neutral-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-400 transition"
          placeholder="Enter new password"
          required
          disabled={isSubmitting}
        />
        <button
          type="button"
          className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500 mt-[14px]"
          onClick={() => setShowNewPassword((prev) => !prev)}
          tabIndex={-1}
        >
          {showNewPassword ? <Eye size={18} /> : <EyeOff size={18} />}
        </button>
        {passwordError && (
          <p className="text-sm text-red-500 mt-1">{passwordError}</p>
        )}
      </div>

      {/* Confirm Password */}
      <div className="relative">
        <label className="block mb-1 font-semibold text-black dark:text-white">
          Confirm Password <span className="text-red-500">*</span>
        </label>
        <input
          type={showConfirmPassword ? "text" : "password"}
          value={confirmPassword}
          onChange={(e) => {
            const value = e.target.value;
            setConfirmPassword(value);
            validateConfirmPassword(value);
          }}
          className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-3 bg-white dark:bg-neutral-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-400 transition"
          placeholder="Confirm new password"
          required
          disabled={isSubmitting}
        />
        <button
          type="button"
          className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500 mt-[14px]"
          onClick={() => setShowConfirmPassword((prev) => !prev)}
          tabIndex={-1}
        >
          {showConfirmPassword ? <Eye size={18} /> : <EyeOff size={18} />}
        </button>
        {confirmPasswordError && (
          <p className="text-sm text-red-500 mt-1">{confirmPasswordError}</p>
        )}
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        className="w-full bg-gradient-to-r from-orange-400 to-orange-500 text-white font-bold py-3 rounded-lg uppercase tracking-wider shadow-md hover:from-orange-500 hover:to-orange-600 transition-all duration-200 disabled:opacity-70"
        disabled={isSubmitting}
      >
        {isSubmitting ? "Processing..." : "Confirm"}
      </button>
    </form>
  );
};

export default ResetPasswordForm;

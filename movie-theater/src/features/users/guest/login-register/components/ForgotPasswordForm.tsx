// components/ForgotPasswordForm.tsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForgotPassword } from "../hooks/useForgotPassword";

const ForgotPasswordForm = () => {
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const navigate = useNavigate();
  const { isSubmitting, submitForgotPassword } = useForgotPassword();

  const validateEmail = (value: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!value.trim()) {
      setEmailError("Email không được để trống");
    } else if (!emailRegex.test(value)) {
      setEmailError("Email không hợp lệ");
    } else {
      setEmailError("");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      return;
    }

    const success = await submitForgotPassword(email);
    if (success) {
      navigate("/reset-password", { state: { email } });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label
          htmlFor="email"
          className="block mb-1 font-semibold text-black dark:text-white"
        >
          Email <span className="text-red-500">*</span>
        </label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => {
            const value = e.target.value;
            setEmail(value);
            validateEmail(value);
            if (!email.trim() || emailError) {
              return;
            }
          }}
          className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-3 bg-white dark:bg-neutral-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-400 transition"
          placeholder="Enter your email"
          required
          disabled={isSubmitting}
        />
        {emailError && (
          <p className="text-sm text-red-500 mt-1">{emailError}</p>
        )}
      </div>
      <button
        type="submit"
        className="w-full bg-gradient-to-r from-orange-400 to-orange-500 text-white font-bold py-3 rounded-lg uppercase tracking-wider shadow-md hover:from-orange-500 hover:to-orange-600 transition-all duration-200 disabled:opacity-70"
        disabled={isSubmitting}
      >
        {isSubmitting ? "Sending..." : "Send Request"}
      </button>
    </form>
  );
};

export default ForgotPasswordForm;

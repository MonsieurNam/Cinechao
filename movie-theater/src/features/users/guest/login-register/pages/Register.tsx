import { useAppDispatch, useAppSelector } from "@/app/hooks";
import { register } from "@/app/store/slices/authSlice";
import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import Modal from "../components/Modal";
import {
  PrivacyPolicyContent,
  TermsContent,
} from "../components/TermAndPrivacy";

const Register = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { loading } = useAppSelector((state) => state.auth);
  const [activeModal, setActiveModal] = useState<"terms" | "privacy" | null>(
    null
  );
  const [formData, setFormData] = useState({
    username: "",
    firstName: "",
    lastName: "",
    email: "",
    confirmEmail: "",
    phone: "",
    password: "",
    confirmPassword: "",
    agree: false,
    isMember: false,
    dob: "",
  });

  const [errors, setErrors] = useState({
    username: false,
    usernameInvalid: false,
    firstName: false,
    lastName: false,
    firstNameInvalid: false,
    lastNameInvalid: false,
    emailMismatch: false,
    password: false,
    passwordInvalid: false,
    confirmPassword: false,
    agree: false,
  });

  const [showPasswords, setShowPasswords] = useState(false);
  const nameRegex = /^[A-Za-z\s]*$/;
  const usernamePasswordRegex = /^[a-zA-Z0-9_]+$/;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
      ...(name === "email" ? { confirmEmail: value } : {}),
    }));

    if (name === "firstName") {
      setErrors((prev) => ({
        ...prev,
        firstNameInvalid: !nameRegex.test(value),
        firstName: value.trim() === "",
      }));
    }

    if (name === "lastName") {
      setErrors((prev) => ({
        ...prev,
        lastNameInvalid: !nameRegex.test(value),
        lastName: value.trim() === "",
      }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.agree) {
      toast.error("You must agree to the Terms of Use and Privacy Policy.");
      return;
    }

    const newErrors = {
      username: formData.username.trim() === "",
      usernameInvalid:
        formData.username.trim() !== "" &&
        !usernamePasswordRegex.test(formData.username),
      firstName: formData.firstName.trim() === "",
      lastName: formData.lastName.trim() === "",
      firstNameInvalid: !nameRegex.test(formData.firstName),
      lastNameInvalid: !nameRegex.test(formData.lastName),
      emailMismatch: formData.email !== formData.confirmEmail,
      password: formData.password === "" || formData.password.length < 6,
      passwordInvalid:
        formData.password.trim() !== "" &&
        !usernamePasswordRegex.test(formData.password),
      confirmPassword:
        formData.confirmPassword === "" ||
        formData.password !== formData.confirmPassword,
      agree: !formData.agree,
    };

    setErrors(newErrors);

    const hasError = Object.values(newErrors).some((error) => error);
    if (!hasError) {
      const registerData = {
        username: formData.username,
        password: formData.password,
        confirmPassword: formData.confirmPassword,
        fullName: `${formData.firstName} ${formData.lastName}`,
        email: formData.email,
        phoneNumber: formData.phone,
      };

      dispatch(register(registerData))
        .unwrap()
        .then(() => {
          toast.success("Registration successful! Please login.");
          navigate("/login");
        })
        .catch((error) => {
          // Hiển thị message lỗi chính xác từ backend
          const errorMessage =
            error?.message ||
            error?.response?.data?.message ||
            "Registration failed. Please check your information.";
          toast.error(errorMessage);
        });
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-neutral-900 flex flex-col relative">
      <main className="flex-grow flex justify-center items-start py-6 sm:py-8 md:py-12 px-3 sm:px-4">
        <form
          className="w-full max-w-lg sm:max-w-xl md:max-w-2xl space-y-4 sm:space-y-5 md:space-y-6 p-4 sm:p-6 md:p-8 border rounded-xl shadow-lg bg-white dark:bg-gray-800"
          onSubmit={handleSubmit}
        >
          <h1 className="text-2xl sm:text-3xl font-bold text-center">
            Join CineChao Membership
          </h1>
          <p className="text-xs sm:text-sm md:text-base text-gray-600 dark:text-gray-300 text-center">
            It's free and easy to join. Members receive a 10% reward on every
            purchase...
          </p>

          <hr className="border-t border-gray-200 dark:border-gray-600" />

          <div className="space-y-2">
            <label className="block text-sm font-semibold">
              Username<span className="text-red-500 ml-1">*</span>
            </label>
            <input
              name="username"
              value={formData.username}
              onChange={handleChange}
              className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 sm:px-4 py-2.5 sm:py-3 bg-white dark:bg-neutral-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-400 transition text-sm sm:text-base"
              placeholder="Username"
            />
            {errors.username && (
              <p className="text-red-500 text-xs">Username is required</p>
            )}
            {errors.usernameInvalid && (
              <p className="text-red-500 text-xs">
                Username must not contain special characters
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            <div className="space-y-2">
              <label className="block text-sm font-semibold">
                First Name<span className="text-red-500 ml-1">*</span>
              </label>
              <input
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 sm:px-4 py-2.5 sm:py-3 bg-white dark:bg-neutral-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-400 transition text-sm sm:text-base"
                placeholder="First Name"
              />
              {errors.firstName && (
                <p className="text-red-500 text-xs">This field is required</p>
              )}
              {errors.firstNameInvalid && (
                <p className="text-red-500 text-xs">Only letters allowed</p>
              )}
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-semibold">
                Last Name<span className="text-red-500 ml-1">*</span>
              </label>
              <input
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 sm:px-4 py-2.5 sm:py-3 bg-white dark:bg-neutral-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-400 transition text-sm sm:text-base"
                placeholder="Last Name"
              />
              {errors.lastName && (
                <p className="text-red-500 text-xs">This field is required</p>
              )}
              {errors.lastNameInvalid && (
                <p className="text-red-500 text-xs">Only letters allowed</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            <div className="space-y-2">
              <label className="block text-sm font-semibold">
                Email<span className="text-red-500 ml-1">*</span>
              </label>
              <input
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 sm:px-4 py-2.5 sm:py-3 bg-white dark:bg-neutral-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-400 transition text-sm sm:text-base"
                placeholder="Email"
              />
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-semibold">
                Confirm Email<span className="text-red-500 ml-1">*</span>
              </label>
              <input
                name="confirmEmail"
                value={formData.confirmEmail}
                onChange={handleChange}
                className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 sm:px-4 py-2.5 sm:py-3 bg-white dark:bg-neutral-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-400 transition text-sm sm:text-base"
                placeholder="Confirm Email"
              />
              {errors.emailMismatch && (
                <p className="text-red-500 text-xs">Emails do not match</p>
              )}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
            <input
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="Phone Number"
              className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 sm:px-4 py-2.5 sm:py-3 bg-white dark:bg-neutral-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-400 transition text-sm sm:text-base"
            />
          </div>

          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
            <div className="relative w-full">
              <input
                type={showPasswords ? "text" : "password"}
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Password"
                className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 sm:px-4 py-2.5 sm:py-3 pr-10 bg-white dark:bg-neutral-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-400 transition text-sm sm:text-base"
              />
              <button
                type="button"
                className="absolute right-2 top-2.5 sm:top-3 text-gray-500"
                onClick={() => setShowPasswords((prev) => !prev)}
                tabIndex={-1}
              >
                {showPasswords ? (
                  <Eye size={16} className="sm:hidden" />
                ) : (
                  <EyeOff size={16} className="sm:hidden" />
                )}
                {showPasswords ? (
                  <Eye size={18} className="hidden sm:block" />
                ) : (
                  <EyeOff size={18} className="hidden sm:block" />
                )}
              </button>
              {errors.password && (
                <span className="text-red-600 text-xs">Min 6 characters</span>
              )}
              {errors.passwordInvalid && (
                <span className="text-red-600 text-xs">
                  No special characters allowed
                </span>
              )}
            </div>

            <div className="relative w-full">
              <input
                type={showPasswords ? "text" : "password"}
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Confirm Password"
                className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 sm:px-4 py-2.5 sm:py-3 pr-10 bg-white dark:bg-neutral-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-400 transition text-sm sm:text-base"
              />
              <button
                type="button"
                className="absolute right-2 top-2.5 sm:top-3 text-gray-500"
                onClick={() => setShowPasswords((prev) => !prev)}
                tabIndex={-1}
              >
                {showPasswords ? (
                  <Eye size={16} className="sm:hidden" />
                ) : (
                  <EyeOff size={16} className="sm:hidden" />
                )}
                {showPasswords ? (
                  <Eye size={18} className="hidden sm:block" />
                ) : (
                  <EyeOff size={18} className="hidden sm:block" />
                )}
              </button>
              {errors.confirmPassword && (
                <span className="text-red-600 text-xs">
                  Passwords must match
                </span>
              )}
            </div>
          </div>

          {/* --- Cập nhật phần đồng ý điều khoản --- */}
          <div className="flex items-start gap-2 sm:gap-3">
            <input
              type="checkbox"
              name="agree"
              checked={formData.agree}
              onChange={handleChange}
              className="mt-0.5 accent-orange-500"
            />
            <span className="text-xs sm:text-sm leading-relaxed dark:text-gray-300">
              I agree with{" "}
              <span
                className="text-orange-500 underline cursor-pointer hover:text-orange-600"
                onClick={() => setActiveModal("terms")}
              >
                Terms of Service
              </span>{" "}
              and{" "}
              <span
                className="text-orange-500 underline cursor-pointer hover:text-orange-600"
                onClick={() => setActiveModal("privacy")}
              >
                Privacy Policy
              </span>
              <span className="text-red-500 ml-1">*</span>
            </span>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-orange-400 to-orange-500 text-white font-bold py-2.5 sm:py-3 rounded-lg uppercase tracking-wider shadow-md hover:from-orange-500 hover:to-orange-600 transition-all duration-200 disabled:opacity-70 text-sm sm:text-base"
          >
            {loading ? "Processing..." : "Create Account"}
          </button>
        </form>
      </main>
      <Modal
        isOpen={activeModal !== null}
        onClose={() => setActiveModal(null)}
        title={activeModal === "terms" ? "Terms of Service" : "Privacy Policy"}
      >
        {activeModal === "terms" && <TermsContent />}
        {activeModal === "privacy" && <PrivacyPolicyContent />}
      </Modal>
    </div>
  );
};

export default Register;

// pages/ForgotPassword.tsx
import { Link } from "react-router-dom";
import ForgotPasswordForm from "../components/ForgotPasswordForm";

const ForgotPassword = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-neutral-900 relative overflow-hidden">
      <div className="absolute inset-0 backdrop-blur-md bg-white/30 dark:bg-neutral-800/30 z-0"></div>
      <div className="relative z-10 bg-white dark:bg-neutral-800 rounded-3xl shadow-2xl w-full max-w-lg p-10 border border-gray-100 dark:border-neutral-700 transition-all duration-300">
        <h2 className="text-2xl font-bold mb-6 text-center text-black dark:text-white uppercase">
          Forgot Password
        </h2>
        <ForgotPasswordForm />
        <div className="mt-4 text-center">
          <Link to="/login" className="text-sm text-orange-500 hover:underline">
            Back to login
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;

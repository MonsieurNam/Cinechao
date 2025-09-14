// pages/ResetPassword.tsx
import { useLocation, useNavigate } from "react-router-dom";
import ResetPasswordForm from "../components/ResetPasswordForm";

const ResetPassword = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { email } = location.state || {};

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-neutral-900 relative overflow-hidden">
      <div className="absolute inset-0 backdrop-blur-md bg-white/30 dark:bg-neutral-800/30 z-0"></div>
      <div className="relative z-10 bg-white dark:bg-neutral-800 rounded-3xl shadow-2xl w-full max-w-lg p-10 border border-gray-100 dark:border-neutral-700 transition-all duration-300">
        <h2 className="text-2xl font-bold mb-6 text-center text-black dark:text-white uppercase">
          Reset password
        </h2>
        <ResetPasswordForm email={email} />
        <div className="mt-4 text-center">
          <button
            type="button"
            onClick={() => navigate("/forgot-password")}
            className="text-sm text-orange-500 hover:underline"
          >
            Resend Email
          </button>
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;

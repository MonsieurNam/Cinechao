import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";

const ForgotPasswordPage: React.FC = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Simple test - show success message
    setIsSubmitted(true);
  };

  const handleBackToLogin = () => {
    navigate("/login");
  };

  const handleBackToHome = () => {
    navigate("/");
  };

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="max-w-md w-full bg-white rounded-lg shadow-md p-8 text-center">
          {/* Success Message */}
          <div className="mb-6">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl">✅</span>
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              Email đã được gửi!
            </h1>
            <p className="text-gray-600">
              Chúng tôi đã gửi hướng dẫn đặt lại mật khẩu đến email: <br />
              <strong>{email}</strong>
            </p>
          </div>

          <div className="space-y-4">
            <Button
              onClick={handleBackToLogin}
              className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition-colors"
            >
              Quay lại đăng nhập
            </Button>

            <Button
              onClick={() => setIsSubmitted(false)}
              className="w-full text-gray-600 hover:text-gray-800 text-sm"
            >
              Gửi lại email
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center">
      <div className="max-w-md w-full bg-white rounded-lg shadow-md p-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Quên mật khẩu</h1>
          <p className="text-gray-600 mt-2">Nhập email để đặt lại mật khẩu</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Nhập email của bạn"
              required
            />
          </div>

          <Button
            type="submit"
            className="w-full bg-orange-600 text-white py-2 px-4 rounded-md hover:bg-orange-700 transition-colors"
          >
            Gửi email đặt lại
          </Button>
        </form>

        {/* Back Links */}
        <div className="mt-6 text-center space-y-2">
          <Button
            onClick={handleBackToLogin}
            className="block w-full text-blue-600 hover:text-blue-800 text-sm"
          >
            ← Quay lại đăng nhập
          </Button>

          <Button
            onClick={handleBackToHome}
            className="text-gray-500 hover:text-gray-700 text-sm"
          >
            Quay về trang chủ
          </Button>
        </div>

        {/* Demo info */}
        <div className="mt-4 p-3 bg-gray-50 rounded text-sm text-gray-600">
          <p>
            <strong>Demo:</strong> Nhập email bất kỳ để test
          </p>
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;

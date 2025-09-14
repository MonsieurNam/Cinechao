/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { bookingService } from "@/services/booking";
import { jwtDecode } from "jwt-decode";
import React, { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Id, toast } from "react-toastify";

// Custom CSS animations
const customStyles = `
  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(20px); }
    to { opacity: 1; transform: translateY(0); }
  }
  
  @keyframes slideIn {
    from { transform: translateX(-100%); }
    to { transform: translateX(0); }
  }
  
  @keyframes shake {
    0%, 100% { transform: translateX(0); }
    10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
    20%, 40%, 60%, 80% { transform: translateX(5px); }
  }
  
  @keyframes pulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.5; }
  }
  
  @keyframes bounce {
    0%, 20%, 53%, 80%, 100% { transform: translate3d(0,0,0); }
    40%, 43% { transform: translate3d(0,-30px,0); }
    70% { transform: translate3d(0,-15px,0); }
    90% { transform: translate3d(0,-4px,0); }
  }
  
  .animate-fade-in {
    animation: fadeIn 0.6s ease-out;
  }
  
  .animate-fade-in-delay {
    animation: fadeIn 0.6s ease-out 0.2s both;
  }
  
  .animate-slide-in {
    animation: slideIn 0.5s ease-out;
  }
  
  .animate-shake {
    animation: shake 0.5s ease-in-out;
  }
  
  .animate-pulse-custom {
    animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
  }
  
  .animate-bounce-custom {
    animation: bounce 1s infinite;
  }
  
  .skeleton {
    background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
    background-size: 200% 100%;
    animation: loading 1.5s infinite;
  }
  
  @keyframes loading {
    0% { background-position: 200% 0; }
    100% { background-position: -200% 0; }
  }
`;

const PaymentResultPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [processing, setProcessing] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [isSuccess, setIsSuccess] = useState<boolean | null>(null);
  const [stepProgress, setStepProgress] = useState(0);
  const toastId = useRef<Id | null>(null);

  const params = new URLSearchParams(location.search);
  const success = params.get("success");
  const message = params.get("message");
  let invoiceId = params.get("invoice_id");
  if (!invoiceId) {
    invoiceId = params.get("orderId");
  }
  const hasSnack = Boolean(localStorage.getItem("bookingHasSnack"));
  const role = params.get("role");

  // Lấy seat IDs từ localStorage
  const getSeatIdsFromStorage = (): number[] => {
    try {
      // Thử lấy từ key mới trước
      const seatIdsData = localStorage.getItem("booking_seat_ids");
      if (seatIdsData) {
        return JSON.parse(seatIdsData);
      }
      
      // Fallback: lấy từ booking data cũ
      const bookingData = localStorage.getItem("cinechao_booking_data");
      if (bookingData) {
        const parsed = JSON.parse(bookingData);
        return parsed.selectedSeats?.map((seat: any) => Number(seat.id)) || [];
      }
    } catch (error) {
      console.error("Error getting seat IDs from localStorage:", error);
    }
    return [];
  };

  // Lấy token từ localStorage
  const token = localStorage.getItem("accessToken");
  let userRole = "member";
  if (token) {
    try {
      const decoded: any = jwtDecode(token);
      if (decoded && decoded.role) {
        userRole = decoded.role;
      }
    } catch (error) {
      // Nếu decode lỗi, giữ mặc định là member
      userRole = "member";
    }
  } else if (role) {
    userRole = role;
  }

  const steps = [
    { id: 0, title: "Processing payment...", icon: "💳" },
    { id: 1, title: "Updating seat status...", icon: "🎬" },
    ...(hasSnack
      ? [{ id: 2, title: "Updating food inventory...", icon: "🍿" }]
      : []),
    { id: hasSnack ? 3 : 2, title: "Completing order...", icon: "✅" },
  ];

  // Progress animation effect
  useEffect(() => {
    if (processing) {
      const interval = setInterval(() => {
        setStepProgress((prev) => {
          if (prev >= 100) return 100;
          return prev + Math.random() * 15;
        });
      }, 200);
      return () => clearInterval(interval);
    }
  }, [processing]);

  const hasHandled = useRef<boolean>(false);

  useEffect(() => {
    if (hasHandled.current) return;
    const handleResult = async () => {
      if (!invoiceId) return;
      setProcessing(true);
      setCurrentStep(0);
      setStepProgress(0);

      try {
        if (success === "true") {
          // Step 1: Update seats
          setCurrentStep(1);
          await new Promise((resolve) => setTimeout(resolve, 800)); // Simulate processing
          console.log("🔧 Updating seats to booked for invoice:", invoiceId);
          await bookingService.setSeatsBooked(invoiceId);

          // Step 2: Update inventory (if has snack)
          if (hasSnack) {
            setCurrentStep(2);
            await new Promise((resolve) => setTimeout(resolve, 600));
            await bookingService.updateInventory(invoiceId);
          }

          // Step 3: Update invoice status
          setCurrentStep(hasSnack ? 3 : 2);
          await new Promise((resolve) => setTimeout(resolve, 500));
          await bookingService.updateInvoiceStatus(invoiceId,  { status: "paid" });

          setStepProgress(100);
          setIsSuccess(true);

          if (!toast.isActive(toastId.current as Id)) {
            toastId.current = toast.success(
              "Payment success! Redirecting to your ticket..."
            );
          }

          // Delay before redirect for better UX
          // Ưu tiên lấy role từ localStorage, fallback param, mặc định 'member'
          setTimeout(() => {
            if (userRole === "employee") {
              navigate(`/app/employee/confirmation?invoiceId=${invoiceId}`, {
                replace: true,
              });
            } else {
              navigate(`/booking-success/${invoiceId}`, { replace: true });
            }
          }, 2500);
        } else if (success === "false") {
          setCurrentStep(1);
          await bookingService.updateInvoiceStatus(invoiceId, { status: "failed" });
          
          // Sử dụng API mới để release seats
          const seatIds = getSeatIdsFromStorage();
          if (seatIds.length > 0) {
            try {
              await bookingService.releaseSeats(seatIds);
              console.log("✅ Released seats:", seatIds);
            } catch (error) {
              console.error("❌ Error releasing seats:", error);
              // Fallback to old API if new API fails
              try {
                await bookingService.setSeatsAvailable(invoiceId);
              } catch (fallbackError) {
                console.error("❌ Fallback API also failed:", fallbackError);
              }
            }
          } else {
            // Fallback to old API if no seat IDs found
            await bookingService.setSeatsAvailable(invoiceId);
          }
          
          setIsSuccess(false);
          toast.error(
            message ? decodeURIComponent(message) : "Payment failed!"
          );
        }
      } catch {
        setIsSuccess(false);
        toast.error(
          `Error updating booking status (invoiceId: ${invoiceId}). Please contact support.`
        );
      } finally {
        setProcessing(false);
        localStorage.removeItem("bookingHasSnack");
        localStorage.removeItem("booking_seat_ids"); // Cleanup seat IDs
      }
    };

    if (invoiceId && (success === "true" || success === "false")) {
      hasHandled.current = true;
      handleResult();
    }
  }, [success, message, invoiceId, navigate, hasSnack, role]);

  const handleReturnAfterFailure = () => {
    if (userRole === 'employee') {
      // Nếu là nhân viên, quay về trang dashboard
      navigate('/app/employee/dashboard', { replace: true });
    } else {
      // Nếu là khách hàng, quay về trang chủ
      navigate('/', { replace: true });
    }
  };

  // Loading Component with Enhanced Skeleton
  if (processing) {
    return (
      <>
        <style>{customStyles}</style>
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex flex-col items-center justify-center p-4">
          <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-2xl p-8 max-w-lg w-full animate-fade-in">
            {/* Animated Logo/Icon */}
            <div className="flex justify-center mb-8">
              <div className="relative">
                <div className="w-20 h-20 bg-gradient-to-r from-blue-500 via-indigo-600 to-purple-600 rounded-full flex items-center justify-center animate-pulse-custom shadow-lg">
                  <svg
                    className="w-10 h-10 text-white animate-spin"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                </div>
                {/* Ripple Effect */}
                <div className="absolute inset-0 w-20 h-20 bg-blue-500 rounded-full animate-ping opacity-20"></div>
              </div>
            </div>

            {/* Progress Steps */}
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-gray-800 text-center mb-6 animate-fade-in">
                Processing Payment
              </h2>

              {/* Enhanced Progress Bar */}
              <div className="w-full bg-gray-200 rounded-full h-3 mb-6 overflow-hidden">
                <div
                  className="bg-gradient-to-r from-blue-500 via-indigo-600 to-purple-600 h-3 rounded-full transition-all duration-700 ease-out shadow-lg"
                  style={{ width: `${Math.min(stepProgress, 100)}%` }}
                ></div>
              </div>

              {/* Step Indicators */}
              <div className="space-y-4">
                {steps.map((step, index) => (
                  <div key={step.id} className="flex items-center space-x-4">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold transition-all duration-300 ${
                        index <= currentStep
                          ? "bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-lg"
                          : "bg-gray-200 text-gray-500"
                      }`}
                    >
                      {index < currentStep ? "✓" : step.icon}
                    </div>
                    <div className="flex-1">
                      <p
                        className={`text-sm font-medium transition-all duration-300 ${
                          index <= currentStep
                            ? "text-gray-800"
                            : "text-gray-500"
                        }`}
                      >
                        {step.title}
                      </p>
                      {index === currentStep && (
                        <div className="flex space-x-1 mt-1">
                          {[0, 1, 2].map((i) => (
                            <div
                              key={i}
                              className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce-custom"
                              style={{ animationDelay: `${i * 0.1}s` }}
                            ></div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Current Step Info */}
            <div className="text-center">
              <p className="text-sm text-gray-600 animate-pulse-custom">
                {steps[currentStep]?.title}
              </p>
              <p className="text-xs text-gray-400 mt-2">
                Step {currentStep + 1} / {steps.length}
              </p>
            </div>
          </div>
        </div>
      </>
    );
  }

  // Success State with Enhanced Animation
  if (isSuccess === true) {
    return (
      <>
        <style>{customStyles}</style>
        <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 flex flex-col items-center justify-center p-4">
          <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-2xl p-8 max-w-lg w-full text-center animate-fade-in">
            {/* Success Animation */}
            <div className="flex justify-center mb-8">
              <div className="relative">
                <div className="w-24 h-24 bg-gradient-to-r from-green-500 via-emerald-600 to-teal-600 rounded-full flex items-center justify-center animate-bounce-custom shadow-xl">
                  <svg
                    className="w-12 h-12 text-white"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="3"
                      d="M5 13l4 4L19 7"
                    ></path>
                  </svg>
                </div>
                {/* Multiple Ripple Effects */}
                <div className="absolute inset-0 w-24 h-24 bg-green-500 rounded-full animate-ping opacity-20"></div>
                <div
                  className="absolute inset-0 w-24 h-24 bg-green-500 rounded-full animate-ping opacity-10"
                  style={{ animationDelay: "0.5s" }}
                ></div>
              </div>
            </div>

            <h1 className="text-4xl font-bold text-gray-800 mb-3 animate-fade-in">
              🎉 Payment Successful!
            </h1>
            <p className="text-gray-600 mb-8 animate-fade-in-delay text-lg">
              Thank you for booking tickets. Below are the details of your
              order.
            </p>

            {/* Success Details */}
            <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-xl p-6 mb-8 animate-slide-in">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="text-left">
                  <p className="text-gray-500">Invoice ID:</p>
                  <p className="font-semibold text-gray-800">
                    {invoiceId?.slice(0, 8)}...
                  </p>
                </div>
                <div className="text-left">
                  <p className="text-gray-500">Status:</p>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    <span className="w-2 h-2 bg-green-400 rounded-full mr-2 animate-pulse-custom"></span>
                    Paid
                  </span>
                </div>
              </div>
            </div>

            {/* Redirect Message */}
            <div className="bg-green-50 border border-green-200 rounded-xl p-4 mb-6">
              <div className="flex items-center justify-center space-x-3">
                <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse-custom"></div>
                <p className="text-sm text-green-700 font-medium">
                  Redirecting to your ticket page...
                </p>
              </div>
            </div>

            {/* Enhanced Loading Bar for Redirect */}
            <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
              <div className="bg-gradient-to-r from-green-500 to-emerald-600 h-2 rounded-full animate-pulse-custom"></div>
            </div>
          </div>
        </div>
      </>
    );
  }

  // Error State with Enhanced Animation
  if (isSuccess === false) {
    return (
      <>
        <style>{customStyles}</style>
        <div className="min-h-screen bg-gradient-to-br from-red-50 via-pink-50 to-rose-50 flex flex-col items-center justify-center p-4">
          <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-2xl p-8 max-w-lg w-full text-center animate-fade-in">
            {/* Error Animation */}
            <div className="flex justify-center mb-8">
              <div className="relative">
                <div className="w-24 h-24 bg-gradient-to-r from-red-500 via-pink-600 to-rose-600 rounded-full flex items-center justify-center animate-shake shadow-xl">
                  <svg
                    className="w-12 h-12 text-white"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="3"
                      d="M6 18L18 6M6 6l12 12"
                    ></path>
                  </svg>
                </div>
              </div>
            </div>

            <h1 className="text-4xl font-bold text-gray-800 mb-3">
              Payment Failed
            </h1>
            <p className="text-gray-600 mb-8 text-lg">
              {message
                ? decodeURIComponent(message)
                : "An error occurred during payment!"}
            </p>

            {/* Error Details */}
            <div className="bg-gradient-to-r from-red-50 to-pink-50 border border-red-200 rounded-xl p-6 mb-8 animate-slide-in">
              <div className="text-center">
                <p className="text-gray-500 mb-2">Invoice ID:</p>
                <p className="font-semibold text-gray-800">
                  {invoiceId?.slice(0, 8)}...
                </p>
                <p className="text-sm text-red-600 mt-2">
                  Please try again or contact support
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-4">
              <button
                className="w-full px-6 py-4 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-xl font-semibold text-lg hover:from-orange-600 hover:to-red-600 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
                onClick={handleReturnAfterFailure} // <-- SỬ DỤNG HÀM MỚI
              >
                {/* Thay đổi text của nút cho phù hợp */}
                {userRole === 'employee' ? '🏠 Back to Dashboard' : '🏠 Go to Homepage'}
              </button>
            </div>
          </div>
        </div>
      </>
    );
  }

  // Initial Loading State
  return (
    <>
      <style>{customStyles}</style>
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-50 flex flex-col items-center justify-center p-4">
        <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-2xl p-8 max-w-lg w-full text-center animate-fade-in">
          <div className="animate-spin w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-6"></div>
          <h2 className="text-2xl font-bold text-gray-800 mb-3">Loading...</h2>
          <p className="text-gray-600 text-lg">Please wait a moment</p>
          <div className="flex justify-center space-x-2 mt-6">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="w-3 h-3 bg-blue-500 rounded-full animate-bounce-custom"
                style={{ animationDelay: `${i * 0.1}s` }}
              ></div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
};

export default PaymentResultPage;

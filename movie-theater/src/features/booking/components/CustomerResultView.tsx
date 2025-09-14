// src/features/booking/components/CustomerResultView.tsx
import React from 'react';
import { useNavigate } from 'react-router-dom';

// Định nghĩa các props mà component này sẽ nhận từ component cha
interface CustomerResultViewProps {
  isSuccess: boolean | null;
  processing: boolean;
  message: string | null;
  invoiceId: string | null;
}

// Custom CSS animations (giữ nguyên từ code gốc)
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
  
  .animate-fade-in { animation: fadeIn 0.6s ease-out; }
  .animate-fade-in-delay { animation: fadeIn 0.6s ease-out 0.2s both; }
  .animate-slide-in { animation: slideIn 0.5s ease-out; }
  .animate-shake { animation: shake 0.5s ease-in-out; }
  .animate-pulse-custom { animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite; }
  .animate-bounce-custom { animation: bounce 1s infinite; }
`;

export const CustomerResultView: React.FC<CustomerResultViewProps> = ({
  isSuccess,
  processing,
  message,
  invoiceId,
}) => {
  const navigate = useNavigate();

  // 1. GIAO DIỆN KHI ĐANG XỬ LÝ (LOADING)
  if (processing) {
    return (
      <>
        <style>{customStyles}</style>
        <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-50 flex flex-col items-center justify-center p-4">
            <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-2xl p-8 max-w-lg w-full text-center animate-fade-in">
                <div className="animate-spin w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-6"></div>
                <h2 className="text-2xl font-bold text-gray-800 mb-3">Finalizing your booking...</h2>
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
  }

  // 2. GIAO DIỆN KHI THÀNH CÔNG
  if (isSuccess === true) {
    return (
      <>
        <style>{customStyles}</style>
        <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 flex flex-col items-center justify-center p-4">
          <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-2xl p-8 max-w-lg w-full text-center animate-fade-in">
            <div className="flex justify-center mb-8">
              <div className="relative">
                <div className="w-24 h-24 bg-gradient-to-r from-green-500 via-emerald-600 to-teal-600 rounded-full flex items-center justify-center animate-bounce-custom shadow-xl">
                  <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path>
                  </svg>
                </div>
                <div className="absolute inset-0 w-24 h-24 bg-green-500 rounded-full animate-ping opacity-20"></div>
              </div>
            </div>

            <h1 className="text-4xl font-bold text-gray-800 mb-3 animate-fade-in">
              🎉 Payment Successful!
            </h1>
            <p className="text-gray-600 mb-8 animate-fade-in-delay text-lg">
              Your tickets are confirmed. We look forward to seeing you!
            </p>

            <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-xl p-6 mb-8 animate-slide-in">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="text-left">
                  <p className="text-gray-500">Invoice ID:</p>
                  <p className="font-semibold text-gray-800">{invoiceId?.slice(0, 8)}...</p>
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

            <button
                // Điều hướng đến trang xem vé của khách hàng
                onClick={() => navigate(`/my-bookings/ticket/${invoiceId}`, { replace: true })}
                className="w-full px-6 py-4 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-xl font-semibold text-lg hover:from-blue-600 hover:to-indigo-700 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
            >
                View Your E-Ticket
            </button>
          </div>
        </div>
      </>
    );
  }

  // 3. GIAO DIỆN KHI THẤT BẠI
  if (isSuccess === false) {
    return (
      <>
        <style>{customStyles}</style>
        <div className="min-h-screen bg-gradient-to-br from-red-50 via-pink-50 to-rose-50 flex flex-col items-center justify-center p-4">
          <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-2xl p-8 max-w-lg w-full text-center animate-fade-in">
            <div className="flex justify-center mb-8">
              <div className="relative">
                <div className="w-24 h-24 bg-gradient-to-r from-red-500 via-pink-600 to-rose-600 rounded-full flex items-center justify-center animate-shake shadow-xl">
                  <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12"></path>
                  </svg>
                </div>
              </div>
            </div>

            <h1 className="text-4xl font-bold text-gray-800 mb-3">
              Payment Failed
            </h1>
            <p className="text-gray-600 mb-8 text-lg">
              {message ? decodeURIComponent(message) : "An error occurred during payment."}
            </p>

            <div className="space-y-4">
              <button
                className="w-full px-6 py-4 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-xl font-semibold text-lg hover:from-orange-600 hover:to-red-600 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
                onClick={() => navigate("/", { replace: true })} // Điều hướng về trang chủ của khách hàng
              >
                🏠 Go to Homepage
              </button>
              <button
                className="w-full px-6 py-3 bg-gray-100 text-gray-700 rounded-xl font-semibold hover:bg-gray-200 transition-all duration-300 transform hover:scale-105"
                onClick={() => window.history.back()}
              >
                🔄 Try Again
              </button>
            </div>
          </div>
        </div>
      </>
    );
  }

  // 4. GIAO DIỆN MẶC ĐỊNH (KHI CHƯA CÓ KẾT QUẢ)
  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <p className="text-gray-500">Waiting for payment result...</p>
    </div>
  );
};
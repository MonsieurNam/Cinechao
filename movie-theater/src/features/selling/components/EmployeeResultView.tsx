// src/features/selling/components/EmployeeResultView.tsx
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
    faCheckCircle, 
    faExclamationTriangle, 
    faSpinner, 
    faTicketAlt, 
    faPlus, 
    faPrint 
} from '@fortawesome/free-solid-svg-icons';
import { Button } from '@/components/ui/button'; // Giả sử bạn có component Button chung

// Định nghĩa các props mà component này sẽ nhận từ cha (PaymentResultPage)
interface EmployeeResultViewProps {
  isSuccess: boolean | null;
  processing: boolean;
  message: string | null;
  invoiceId: string | null;
}

// Custom CSS cho hiệu ứng animation đơn giản
const customStyles = `
  @keyframes fadeIn { 
    from { opacity: 0; transform: scale(0.95) translateY(10px); } 
    to { opacity: 1; transform: scale(1) translateY(0); } 
  }
  .animate-fade-in { animation: fadeIn 0.5s ease-out forwards; }
`;

export const EmployeeResultView: React.FC<EmployeeResultViewProps> = ({
  isSuccess,
  processing,
  message,
  invoiceId,
}) => {
  const navigate = useNavigate();

  // ===================================================================
  // 1. GIAO DIỆN KHI ĐANG XỬ LÝ (LOADING)
  // ===================================================================
  if (processing) {
    return (
      <>
        <style>{customStyles}</style>
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-8 max-w-md w-full text-center animate-fade-in">
            <FontAwesomeIcon icon={faSpinner} spin size="3x" className="text-blue-500 mb-6" />
            <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-3">Processing Payment...</h2>
            <p className="text-gray-600 dark:text-gray-400">Please wait while we confirm the transaction details.</p>
          </div>
        </div>
      </>
    );
  }

  // ===================================================================
  // 2. GIAO DIỆN KHI THANH TOÁN THÀNH CÔNG
  // ===================================================================
  if (isSuccess === true) {
    return (
      <>
        <style>{customStyles}</style>
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-8 max-w-md w-full text-center animate-fade-in">
            <FontAwesomeIcon icon={faCheckCircle} size="4x" className="text-green-500 mb-6" />
            <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100 mb-3">Payment Successful</h1>
            <p className="text-gray-600 dark:text-gray-400 mb-6">The booking has been confirmed and recorded.</p>

            <div className="bg-gray-100 dark:bg-gray-700 border dark:border-gray-600 rounded-lg p-4 mb-8 text-left">
              <p className="text-sm text-gray-500 dark:text-gray-400">Invoice ID</p>
              <p className="font-semibold text-lg text-gray-800 dark:text-gray-200 font-mono tracking-wider">{invoiceId}</p>
            </div>

            <div className="flex flex-col gap-3">
              <Button
                onClick={() => navigate(`/app/employee/confirmation?invoiceId=${invoiceId}`, { replace: true })}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center gap-2 py-3"
              >
                <FontAwesomeIcon icon={faTicketAlt} />
                View Booking Details
              </Button>
              <Button
                onClick={() => navigate('/app/employee/dashboard', { replace: true })}
                className="w-full bg-gray-200 hover:bg-gray-300 text-gray-800 dark:bg-gray-600 dark:text-gray-100 dark:hover:bg-gray-500 flex items-center justify-center gap-2 py-3"
              >
                <FontAwesomeIcon icon={faPlus} />
                New Sale
              </Button>
              <Button
                variant="outline"
                onClick={() => navigate(`/app/employee/ticket?invoiceId=${invoiceId}`)}
                className="w-full flex items-center justify-center gap-2 py-3"
              >
                <FontAwesomeIcon icon={faPrint} />
                Print Ticket
              </Button>
            </div>
          </div>
        </div>
      </>
    );
  }

  // ===================================================================
  // 3. GIAO DIỆN KHI THANH TOÁN THẤT BẠI
  // ===================================================================
  if (isSuccess === false) {
    return (
      <>
        <style>{customStyles}</style>
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-8 max-w-md w-full text-center animate-fade-in">
            <FontAwesomeIcon icon={faExclamationTriangle} size="4x" className="text-red-500 mb-6" />
            <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100 mb-3">Payment Failed</h1>
            <div className="text-red-700 bg-red-50 border border-red-200 dark:bg-red-900/20 dark:text-red-300 dark:border-red-800 rounded-md p-4 mb-8">
              <p className="font-semibold">Reason:</p>
              <p>{message ? decodeURIComponent(message) : "An unknown error occurred during payment."}</p>
            </div>

            <div className="flex flex-col gap-3">
               <Button
                onClick={() => window.history.back()}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center gap-2 py-3"
              >
                🔄 Go Back & Try Again
              </Button>
              <Button
                variant="secondary"
                onClick={() => navigate('/app/employee/dashboard', { replace: true })}
                className="w-full flex items-center justify-center gap-2 py-3"
              >
                🏠 Back to Dashboard
              </Button>
            </div>
          </div>
        </div>
      </>
    );
  }

  // ===================================================================
  // 4. GIAO DIỆN MẶC ĐỊNH (KHI CHƯA CÓ KẾT QUẢ)
  // ===================================================================
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center text-gray-500">
            <FontAwesomeIcon icon={faSpinner} spin className="mb-2" />
            <p>Waiting for payment result from the gateway...</p>
        </div>
    </div>
  );
};
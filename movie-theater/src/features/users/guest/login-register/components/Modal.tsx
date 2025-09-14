// src/components/Modal.tsx

import React from 'react';

// Định nghĩa kiểu dữ liệu cho các props mà component Modal nhận vào
interface ModalProps {
  isOpen: boolean;
  onClose: () => void; // Một hàm không có tham số và không trả về gì
  title: string;
  children: React.ReactNode; // Kiểu chuẩn cho các component con trong React
}

const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) {
    return null;
  }

  return (
    // Lớp nền mờ
    <div
      className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4"
      onClick={onClose} // Đóng modal khi click ra ngoài
    >
      {/* Khung chứa nội dung modal */}
      <div
        className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-2xl max-h-[80vh] flex flex-col"
        onClick={(e) => e.stopPropagation()} // Ngăn việc đóng modal khi click vào nội dung
      >
        {/* Header của Modal */}
        <div className="flex justify-between items-center p-4 border-b dark:border-gray-600">
          <h2 className="text-xl font-bold dark:text-white">{title}</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-white"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Nội dung của Modal */}
        <div className="p-6 overflow-y-auto text-gray-700 dark:text-gray-300">
          {children}
        </div>
      </div>
    </div>
  );
};

export default Modal;
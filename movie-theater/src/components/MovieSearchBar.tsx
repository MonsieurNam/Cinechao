// src/components/MovieSearchBar.tsx

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiSearch } from 'react-icons/fi';

/**
 * Component thanh tìm kiếm, có chức năng chuyển hướng đến trang kết quả
 * khi người dùng submit (nhấn Enter).
 */
export const MovieSearchBar = () => {
  // State để lưu trữ giá trị người dùng nhập vào ô tìm kiếm
  const [searchTerm, setSearchTerm] = useState('');
  
  // Hook từ react-router-dom để thực hiện việc chuyển hướng
  const navigate = useNavigate();

  /**
   * Hàm xử lý sự kiện khi form được submit.
   * @param e - Sự kiện của form.
   */
  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    // Ngăn hành vi mặc định của form là tải lại trang
    e.preventDefault(); 

    // Kiểm tra xem người dùng có nhập gì không (sau khi đã xóa khoảng trắng thừa)
    if (searchTerm.trim()) {
      // Sử dụng navigate để chuyển hướng đến trang /search
      // Đồng thời truyền từ khóa tìm kiếm qua URL query parameter 'q'
      // encodeURIComponent đảm bảo các ký tự đặc biệt (như dấu cách, tiếng Việt) được mã hóa đúng cách trên URL
      navigate(`/search?q=${encodeURIComponent(searchTerm.trim())}`);
    }
  };

  return (
    // Sử dụng thẻ <form> để có thể submit bằng phím Enter một cách tự nhiên
    <form onSubmit={handleSearch} className="relative w-full max-w-lg mx-auto">
      {/* Icon kính lúp để trang trí */}
      <div className="absolute top-1/2 left-4 -translate-y-1/2 text-gray-400 pointer-events-none">
        <FiSearch size={20} />
      </div>

      {/* Ô nhập liệu chính */}
      <input
        type="text"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        placeholder="Tìm kiếm phim, đạo diễn..."
        // Các class CSS từ TailwindCSS để tạo giao diện đẹp, hòa hợp với HomePage của bạn
        className="w-full pl-12 pr-4 py-3 bg-white/10 dark:bg-gray-800/60 text-white placeholder-gray-400 
                   border-2 border-transparent focus:border-orange-500 rounded-full 
                   transition-all duration-300 backdrop-blur-sm focus:outline-none shadow-lg"
      />
    </form>
  );
};
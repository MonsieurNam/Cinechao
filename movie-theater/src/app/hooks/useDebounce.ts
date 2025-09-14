// src/hooks/useDebounce.ts
import { useState, useEffect } from 'react';

/**
 * Một custom hook để "trì hoãn" việc cập nhật một giá trị.
 * Hữu ích cho việc tối ưu hóa các ô input tìm kiếm.
 * @param value Giá trị cần trì hoãn (ví dụ: searchTerm).
 * @param delay Thời gian trì hoãn (miliseconds).
 * @returns Giá trị đã được trì hoãn.
 */
function useDebounce<T>(value: T, delay: number): T {
  // State để lưu trữ giá trị đã được trì hoãn
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    // Thiết lập một timeout để cập nhật giá trị sau khoảng thời gian delay
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    // Dọn dẹp timeout nếu `value` hoặc `delay` thay đổi.
    // Điều này ngăn không cho giá trị cũ được cập nhật sau khi người dùng đã gõ tiếp.
    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]); // Chỉ chạy lại effect này nếu value hoặc delay thay đổi

  return debouncedValue;
}

export default useDebounce;
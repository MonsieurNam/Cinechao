// src/hooks/useTheme.ts
import { useEffect, useState } from "react";

type Theme = "light" | "dark";

export const useTheme = () => {
  const [theme, setTheme] = useState<Theme>("light");

  useEffect(() => {
    const root = window.document.documentElement;

    // Hàm kiểm tra class dark trên <html>
    const checkTheme = () => {
      setTheme(root.classList.contains("dark") ? "dark" : "light");
    };

    checkTheme(); // kiểm tra ngay khi hook mount

    // Tạo observer để lắng nghe thay đổi class trên <html>
    const observer = new MutationObserver(() => {
      checkTheme();
    });

    observer.observe(root, {
      attributes: true,
      attributeFilter: ["class"],
    });

    // Cleanup khi component unmount
    return () => observer.disconnect();
  }, []);

  return { theme };
};

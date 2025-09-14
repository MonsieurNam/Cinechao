import { useGoogleAuth } from "@/hooks/useGoogleAuth";
import React, { useEffect, useState } from "react";

interface GoogleAuthProviderProps {
  children: React.ReactNode;
}

export const GoogleAuthProvider: React.FC<GoogleAuthProviderProps> = ({
  children,
}) => {
  const [, setIsGoogleLoaded] = useState(false);
  const { initializeGoogleAuth } = useGoogleAuth();

  useEffect(() => {
    const loadGoogleAuth = () => {
      // Kiểm tra xem script đã được load chưa
      if (window.google) {
        setIsGoogleLoaded(true);
        initializeGoogleAuth();
        return;
      }

      // Tạo script element để load Google OAuth SDK
      const script = document.createElement("script");
      script.src = "https://accounts.google.com/gsi/client";
      script.async = true;
      script.defer = true;

      script.onload = () => {
        // Đợi một chút để Google SDK khởi tạo hoàn toàn
        setTimeout(() => {
          setIsGoogleLoaded(true);
          initializeGoogleAuth();
        }, 100);
      };

      script.onerror = () => {
        setIsGoogleLoaded(false);
      };

      document.head.appendChild(script);

      // Cleanup function
      return () => {
        if (document.head.contains(script)) {
          document.head.removeChild(script);
        }
      };
    };

    loadGoogleAuth();
  }, [initializeGoogleAuth]);

  return <>{children}</>;
};

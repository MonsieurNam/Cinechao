/* eslint-disable react-refresh/only-export-components */
import { getUserProfile } from "@/services/user/infouser";
import React, { createContext, useContext, useEffect, useState } from "react";

interface AvatarContextType {
  avatarUrl: string;
  updateAvatar: (url: string) => void;
  clearAvatar: () => void;
  refreshAvatarFromAPI: () => Promise<void>;
}

const AvatarContext = createContext<AvatarContextType | undefined>(undefined);

export const useAvatar = () => {
  const context = useContext(AvatarContext);
  if (!context) {
    throw new Error("useAvatar must be used within an AvatarProvider");
  }
  return context;
};

export const AvatarProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [avatarUrl, setAvatarUrl] = useState<string>("");

  // Load avatar from localStorage on mount and try to refresh from API
  useEffect(() => {
    const savedAvatar = localStorage.getItem("userAvatar");
    if (savedAvatar) {
      setAvatarUrl(savedAvatar);
    }

    // Only try to refresh from API if user is logged in
    const accessToken = localStorage.getItem("accessToken");
    if (accessToken) {
      refreshAvatarFromAPI();
    }
  }, []);

  const refreshAvatarFromAPI = async () => {
    try {
      // Check if user is logged in before calling API
      const accessToken = localStorage.getItem("accessToken");
      if (!accessToken) {
        console.log("🔍 User not logged in, skipping avatar refresh");
        return;
      }

      const res = await getUserProfile();
      if (res.success && res.data) {
        const avatar = res.data.avatar_url || res.data.avatar || "";
        if (avatar) {
          // Only update if the API avatar is different from current one
          const currentStoredAvatar = localStorage.getItem("userAvatar");
          if (avatar !== currentStoredAvatar) {
            console.log("🔄 Updating avatar from API:", avatar);
            setAvatarUrl(avatar);
            localStorage.setItem("userAvatar", avatar);
          }
        }
      }
    } catch (error) {
      console.log(
        "🔍 Could not fetch avatar from API (user might not be logged in):",
        error
      );
      // Don't throw error - user might not be logged in
    }
  };

  const updateAvatar = (url: string) => {
    setAvatarUrl(url);
    localStorage.setItem("userAvatar", url);
  };

  const clearAvatar = () => {
    setAvatarUrl("");
    localStorage.removeItem("userAvatar");
  };

  const value = {
    avatarUrl,
    updateAvatar,
    clearAvatar,
    refreshAvatarFromAPI,
  };

  return (
    <AvatarContext.Provider value={value}>{children}</AvatarContext.Provider>
  );
};

/* eslint-disable react-refresh/only-export-components */
import React, { useEffect, useState } from "react";
import { FaFilm, FaSpinner } from "react-icons/fa";

const QUOTES = [
  "The only way to do great work is to love what you do.",
  "Good things take time.",
  "Loading your awesome experience...",
  "Almost there, please wait a moment!",
  "Bringing movies to your screen...",
  "Enjoy the show!",
];

export interface LoadingOverlayProps {
  show: boolean;
  text?: string;
  logoUrl?: string;
  minDuration?: number; // milliseconds
}

export const useDelayedLoading = (show: boolean, minDuration = 1500) => {
  const [visible, setVisible] = useState(show);
  useEffect(() => {
    let timeout: NodeJS.Timeout;
    if (show) {
      setVisible(true);
    } else {
      timeout = setTimeout(() => setVisible(false), minDuration);
    }
    return () => clearTimeout(timeout);
  }, [show, minDuration]);
  return visible;
};

const LoadingOverlay: React.FC<LoadingOverlayProps> = ({
  show,
  text = "Loading...",
  logoUrl,
}) => {
  const [quote, setQuote] = useState(QUOTES[0]);

  useEffect(() => {
    if (show) {
      setQuote(QUOTES[Math.floor(Math.random() * QUOTES.length)]);
    }
  }, [show]);

  if (!show) return null;
  return (
    <div className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-gradient-to-br from-orange-400 via-pink-500 to-purple-600 bg-opacity-90 backdrop-blur-md animate-fade-in">
      <div className="flex flex-col items-center">
        {logoUrl ? (
          <img
            src={logoUrl}
            alt="Logo"
            className="w-20 h-20 mb-4 rounded-full shadow-lg animate-bounce"
          />
        ) : (
          <FaFilm className="w-20 h-20 mb-4 text-white drop-shadow-lg animate-bounce" />
        )}
        <div className="relative mb-2">
          <FaSpinner
            className="animate-spin text-white drop-shadow-lg"
            size={56}
          />
          <div className="absolute inset-0 rounded-full border-4 border-white border-dashed animate-spin-slow" />
        </div>
        <p className="mt-4 text-2xl font-bold text-white drop-shadow tracking-wide animate-pulse">
          {text}
        </p>
        <p className="mt-4 text-base text-white/80 italic text-center max-w-md animate-fade-in">
          {quote}
        </p>
      </div>
    </div>
  );
};

export default LoadingOverlay;

// Tailwind CSS additions:
// .animate-spin-slow { animation: spin 2.5s linear infinite; }
// .animate-fade-in { animation: fadeIn 1.2s ease-in; }
// @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }

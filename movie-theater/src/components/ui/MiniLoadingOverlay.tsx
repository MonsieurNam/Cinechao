import React from "react";

const MiniLoadingOverlay: React.FC<{ show: boolean }> = ({ show }) => {
  if (!show) return null;
  return (
    <div
      style={{
        position: "absolute",
        top: "50%",
        left: "50%",
        zIndex: 20,
        transform: "translate(-50%, -50%)",
        pointerEvents: "none",
      }}
    >
      <div className="flex items-center justify-center space-x-1">
        <span
          className="block w-2 h-2 bg-orange-500 rounded-full animate-bounce"
          style={{ animationDelay: "0s" }}
        />
        <span
          className="block w-2 h-2 bg-orange-400 rounded-full animate-bounce"
          style={{ animationDelay: "0.1s" }}
        />
        <span
          className="block w-2 h-2 bg-orange-300 rounded-full animate-bounce"
          style={{ animationDelay: "0.2s" }}
        />
      </div>
    </div>
  );
};

export default MiniLoadingOverlay;

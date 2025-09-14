// src/components/StatusBadge.tsx

import React from "react";

interface Props {
  status: number;
}

const StatusBadge: React.FC<Props> = ({ status }) => {
  const isActive = status === 1;

  return (
    <span
      className={`inline-block px-3 py-1 text-xs font-semibold rounded-full ${
        isActive
          ? "bg-green-100 text-green-700 dark:bg-green-800/20 dark:text-green-300"
          : "bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-300"
      }`}
    >
      {isActive ? "Active" : "Inactive"}
    </span>
  );
};

export default StatusBadge;

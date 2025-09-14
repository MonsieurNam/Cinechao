import { Badge } from "@/components/ui/badge";
import { FaCheckCircle, FaPauseCircle } from "react-icons/fa";

interface Props {
  status: number; // 1 = active, 0 = inactive
  status_text?: string; // "active" hoặc "inactive" từ backend
}

const StatusBadge = ({ status, status_text }: Props) => {
  // Ưu tiên sử dụng status_text từ backend, nếu không có thì fallback về logic cũ
  const mappedStatus = status_text || (status === 1 ? "active" : "inactive");

  const statusMap = {
    active: {
      label: "Active",
      icon: FaCheckCircle,
      className:
        "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/20 dark:text-emerald-400",
    },
    inactive: {
      label: "Inactive",
      icon: FaPauseCircle,
      className:
        "bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-400",
    },
  };

  const config = statusMap[mappedStatus];
  const Icon = config.icon;

  return (
    <Badge
      className={`${config.className} inline-flex items-center gap-1 font-medium px-2 py-0.5 text-xs w-fit`}
    >
      <Icon className="w-3 h-3" />
      {config.label}
    </Badge>
  );
};

export default StatusBadge;

import { FaUser, FaCalendarAlt } from "react-icons/fa";
import { format } from "date-fns";

interface Employee {
  username: string;
  created_at: string | Date;
}

const AccountInfo = ({ employee }: { employee: Employee }) => (
  <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-4 space-y-2 border border-gray-200 dark:border-gray-700">
    <h3 className="font-semibold text-gray-700 dark:text-gray-200 mb-2">
      Account Information
    </h3>
    <div className="text-sm text-gray-800 dark:text-gray-300 space-y-1">
      <p className="flex items-center gap-2">
        <FaUser className="text-orange-600 dark:text-orange-400" />
        Username: <span className="font-semibold">{employee.username}</span>
      </p>
      <p className="flex items-center gap-2">
        <FaCalendarAlt className="text-orange-600 dark:text-orange-400" />
        Created at:{" "}
        <span className="font-semibold">
          {format(new Date(employee.created_at), "MMM dd, yyyy")}
        </span>
      </p>
    </div>
  </div>
);

export default AccountInfo;

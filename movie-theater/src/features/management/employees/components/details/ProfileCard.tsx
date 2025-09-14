import { Badge } from "@/components/ui/badge";

interface Employee {
  full_name: string;
  email: string;
  role: {
    role_name: string;
  };
  status: number;
}

const ProfileCard = ({ employee }: { employee: Employee }) => (
  <div className="bg-white shadow rounded-lg p-4">
    <h2 className="text-lg font-bold mb-2">{employee.full_name}</h2>
    <p className="text-sm text-gray-500 mb-2">{employee.email}</p>
    <div className="space-x-2">
      <Badge variant="outline">{employee.role.role_name}</Badge>
      <Badge
        className={
          employee.status === 1
            ? "bg-green-100 text-green-800"
            : "bg-slate-100 text-slate-800"
        }
      >
        {employee.status === 1 ? "Active" : "Inactive"}
      </Badge>
    </div>
  </div>
);

export default ProfileCard;

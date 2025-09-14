import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { apiClient } from "@/services";
import HeaderBar from "../components/details/HeaderBar";
import ProfileCard from "../components/details/ProfileCard";
import ContactInfo from "../components/details/ContactInfo";
import AccountInfo from "../components/details/AccountInfo";

interface Role {
  role_id: number;
  role_name: string;
}

interface Employee {
  account_id: string;
  username: string;
  email: string;
  full_name: string;
  phone_number: string;
  address_detail: string;
  status: number;
  role: Role;
  created_at: string;
}

const EmployeeDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEmployee = async () => {
      try {
        const res = await apiClient.get(`/employees/${id}/details`);
        setEmployee(res.data.data);
      } catch (err) {
        console.error("Failed to fetch employee details", err);
      } finally {
        setLoading(false);
      }
    };
    fetchEmployee();
  }, [id]);

  if (loading) return <div className="p-6">Loading...</div>;
  if (!employee) return <div className="p-6">Not found</div>;

  return (
    <div className="p-6 space-y-4">
      <HeaderBar onBack={() => navigate("/app/admin/employee-management")} />
      <div className="grid md:grid-cols-3 gap-6">
        <ProfileCard employee={employee} />
        <div className="md:col-span-2 space-y-4">
          <ContactInfo employee={employee} />
          <AccountInfo employee={employee} />
        </div>
      </div>
    </div>
  );
};

export default EmployeeDetailsPage;

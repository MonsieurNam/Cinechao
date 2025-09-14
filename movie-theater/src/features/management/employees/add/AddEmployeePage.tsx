import React, { useState } from "react";
import AccountStep from "./AccountStep";
import InfoStep from "./InfoStep";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";

const AddEmployeePage: React.FC = () => {
  const [step, setStep] = useState(1);

  // State chung cho cả 2 bước (bạn có thể merge lại 1 object lớn nếu thích)
  const [account, setAccount] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [info, setInfo] = useState({
    name: "",
    role: "",
    department: "",
    dateOfBirth: "",
    phone: "",
    address: "",
    salary: "",
    workSchedule: "",
    emergencyContactName: "",
    emergencyContactPhone: "",
    emergencyContactRelationship: "",
  });

  // Submit cuối cùng
  const navigate = useNavigate();
  const handleFinish = () => {
    // TODO: Gọi API tạo tài khoản + nhân viên tại đây
    // Sau khi thành công:
    navigate("/app/admin/employee-management");
  };

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white dark:bg-slate-900 rounded-lg shadow space-y-6">
      <div>
        <h1 className="text-2xl font-bold mb-1 text-slate-900 dark:text-white">
          Add New Employee
        </h1>
        <div className="text-slate-600 dark:text-slate-400 text-sm mb-4">
          {step === 1
            ? "Step 1: Create Account for Employee"
            : "Step 2: Enter Employee Information"}
        </div>
        <div className="flex items-center gap-2 mb-4">
          <div
            className={`rounded-full w-8 h-8 flex items-center justify-center text-white font-bold ${
              step === 1
                ? "bg-orange-500"
                : "bg-slate-300 dark:bg-slate-700 text-slate-100"
            }`}
          >
            1
          </div>
          <div className="h-1 w-8 bg-slate-300 dark:bg-slate-700 rounded"></div>
          <div
            className={`rounded-full w-8 h-8 flex items-center justify-center text-white font-bold ${
              step === 2
                ? "bg-orange-500"
                : "bg-slate-300 dark:bg-slate-700 text-slate-100"
            }`}
          >
            2
          </div>
        </div>
      </div>
      {step === 1 && (
        <AccountStep
          value={account}
          onChange={setAccount}
          onNext={() => setStep(2)}
        />
      )}
      {step === 2 && (
        <InfoStep
          value={info}
          onChange={setInfo}
          onBack={() => setStep(1)}
          onFinish={handleFinish}
        />
      )}
      <div className="flex justify-end">
        <Button
          variant="ghost"
          onClick={() => navigate("/app/admin/employee-management")}
        >
          Cancel
        </Button>
      </div>
    </div>
  );
};

export default AddEmployeePage;

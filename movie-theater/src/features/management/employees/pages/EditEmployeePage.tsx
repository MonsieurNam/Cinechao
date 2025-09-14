// import React, { useEffect, useState } from "react";
// import { useParams, useNavigate } from "react-router-dom";
// import { employeeAPI } from "@/features/shared/data/employee/employeeAPI";
// import type { Employee } from "@/features/shared/data/employee";
// import InfoStep from "../add/InfoStep";
// import { Button } from "@/components/ui/button";

// const EditEmployeePage: React.FC = () => {
//   const { id } = useParams<{ id: string }>();
//   const navigate = useNavigate();
//   const [employee, setEmployee] = useState<Employee | null>(null);
//   const [formValue, setFormValue] = useState<any>(null); // Dùng đúng type nếu đã có
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState<string | null>(null);
//   const [saving, setSaving] = useState(false);

//   useEffect(() => {
//     if (!id) return;
//     setLoading(true);
//     employeeAPI.getEmployeeById(id)
//       .then(emp => {
//         setEmployee(emp);
//         if (emp) {
//           setFormValue({
//             name: emp.name,
//             role: emp.role,
//             department: emp.department,
//             dateOfBirth: emp.dateOfBirth || "",
//             phone: emp.phone,
//             address: emp.address || "",
//           });
//         }
//       })
//       .catch(() => setError("Cannot load employee data"))
//       .finally(() => setLoading(false));
//   }, [id]);

//   const handleChange = (val: any) => setFormValue(val);

//   const handleSave = async () => {
//     if (!employee || !formValue) return;
//     setSaving(true);
//     try {
//       await employeeAPI.updateEmployee(employee.id, {
//         ...formValue,
//       });
//       navigate("/app/admin/employee-management");
//     } catch {
//       setError("Update failed!");
//     } finally {
//       setSaving(false);
//     }
//   };

//   if (loading) return <div className="p-8">Loading...</div>;
//   if (error) return <div className="p-8 text-red-600">{error}</div>;
//   if (!employee || !formValue) return null;

//   return (
//     <div className="max-w-xl mx-auto p-8">
//       <h2 className="text-2xl font-bold mb-4">Edit Employee</h2>
//       <InfoStep
//         value={formValue}
//         onChange={handleChange}
//         onBack={() => navigate("/app/admin/employee-management")}
//         onFinish={handleSave}
//       />
//       {saving && (
//         <div className="text-orange-600 mt-2">Saving...</div>
//       )}
//       <Button
//         variant="outline"
//         className="mt-4"
//         onClick={() => navigate("/app/admin/employee-management")}
//       >
//         Cancel
//       </Button>
//     </div>
//   );
// };

// export default EditEmployeePage;

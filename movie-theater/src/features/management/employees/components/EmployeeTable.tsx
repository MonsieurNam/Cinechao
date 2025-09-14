/* eslint-disable @typescript-eslint/no-unused-vars */
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { Employee } from "@/features/shared/data/employee";
import { apiClient } from "@/services";
import React, { useState } from "react";
import { FaEye, FaKey, FaTrash } from "react-icons/fa";
import { toast } from "react-toastify";
import EditEmployeeModal from "./EditEmployeeModal";
import StatusBadge from "./StatusBadge";

interface Props {
  employees: Employee[];
  onView: (id: string) => void;
  onDelete: (employee: Employee) => void;
  onUpdated: () => void; // callback reload sau khi edit
}

const EmployeeTable: React.FC<Props> = ({
  employees,
  onView,
  onDelete,
  onUpdated,
}) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const handleChangePassword = async () => {
    if (!selectedId || !newPassword) return;

    setIsSubmitting(true);
    try {
      await apiClient.post(`/employees/${selectedId}/change-password`, {
        newPassword,
      });
      setNewPassword("");
      toast.success("Password changed successfully!");
      onUpdated(); // Call the callback to reload data
      setIsDialogOpen(false);
    } catch (error) {
      toast.error("Failed to change password");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>FULL NAME</TableHead>
          <TableHead className="text-center">STATUS</TableHead>
          <TableHead className="text-center">CHANGE PASSWORD</TableHead>
          <TableHead className="text-center">ACTIONS</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {employees.map((employee) => (
          <TableRow key={employee.account_id}>
            <TableCell>{employee.full_name}</TableCell>
            <TableCell className="text-center">
              <StatusBadge
                status={employee.status}
                status_text={employee.status_text}
              />
            </TableCell>
            <TableCell className="text-center">
              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setSelectedId(employee.account_id);
                      setIsDialogOpen(true);
                    }}
                    className="text-orange-600 hover:text-orange-700 hover:bg-orange-50"
                  >
                    <FaKey className="w-3 h-3 mr-1.5" />
                    Change
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold">Change Password</h3>
                    <Input
                      type="password"
                      placeholder="New Password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                    />
                    <Button
                      onClick={handleChangePassword}
                      disabled={isSubmitting || !newPassword}
                      className="w-full bg-orange-600 text-white"
                    >
                      {isSubmitting ? "Changing..." : "Submit"}
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </TableCell>
            <TableCell className="text-center">
              <div className="flex items-center justify-center gap-6">
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-blue-500 hover:bg-blue-100"
                  onClick={() => onView(employee.account_id)}
                >
                  <FaEye className="w-4 h-4" />
                </Button>

                {/* Edit Modal */}
                <EditEmployeeModal
                  employeeId={employee.account_id}
                  onUpdated={onUpdated}
                />

                <Button
                  variant="ghost"
                  size="icon"
                  className="text-red-500 hover:bg-red-100"
                  onClick={() => onDelete(employee)}
                >
                  <FaTrash className="w-4 h-4" />
                </Button>
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
};

export default EmployeeTable;

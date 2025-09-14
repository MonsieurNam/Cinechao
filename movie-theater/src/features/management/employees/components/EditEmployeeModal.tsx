import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { apiClient } from "@/services";
import { toast } from "react-toastify";
import { FaEdit } from "react-icons/fa";

interface EditEmployeeModalProps {
  employeeId: string;
  onUpdated?: () => void; // Callback sau khi cập nhật thành công
}

const EditEmployeeModal: React.FC<EditEmployeeModalProps> = ({
  employeeId,
  onUpdated,
}) => {
  const [open, setOpen] = useState(false);
  interface EmployeeData {
    email: string;
    full_name: string;
    phone_number: string;
    address_detail: string;
    [key: string]: any; // If there are additional fields you want to allow
  }

  const [originalData, setOriginalData] = useState<EmployeeData | null>(null);
  const [formData, setFormData] = useState({
    email: "",
    full_name: "",
    phone_number: "",
    address_detail: "",
  });

  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;

    const fetchEmployee = async () => {
      try {
        setLoading(true);
        const res = await apiClient.get(`/employees/${employeeId}/details`);
        const data = res.data?.data;

        setOriginalData(data);
        setFormData({
          email: data.email || "",
          full_name: data.full_name || "",
          phone_number: data.phone_number || "",
          address_detail: data.address_detail || "",
        });
      } catch {
        toast.error("Failed to load employee details.");
      } finally {
        setLoading(false);
      }
    };

    fetchEmployee();
  }, [open, employeeId]);

  const handleInputChange = (field: keyof typeof formData, value: string) => {
    setFormData({ ...formData, [field]: value });
  };

  const handleSubmit = async () => {
    if (!originalData) return;
    setSubmitting(true);

    // Chỉ gửi các field đã thay đổi
    const updatedFields: Partial<typeof formData> = {};
    for (const key in formData) {
      if (formData[key as keyof typeof formData] !== originalData[key]) {
        updatedFields[key as keyof typeof formData] =
          formData[key as keyof typeof formData];
      }
    }

    try {
      await apiClient.put(`/employees/${employeeId}`, updatedFields);
      toast.success("Employee updated successfully.");
      setOpen(false);
      onUpdated?.();
    } catch {
      toast.error("Failed to update employee.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="text-green-500 hover:bg-green-100"
        >
          <FaEdit className="w-3 h-3" />
        </Button>
      </DialogTrigger>

      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Edit Employee</DialogTitle>
        </DialogHeader>

        {loading ? (
          <p className="text-sm text-gray-500">Loading...</p>
        ) : (
          <div className="space-y-4">
            <Input
              placeholder="Full Name"
              value={formData.full_name}
              onChange={(e) => handleInputChange("full_name", e.target.value)}
            />
            <Input
              placeholder="Email"
              type="email"
              value={formData.email}
              onChange={(e) => handleInputChange("email", e.target.value)}
            />
            <Input
              placeholder="Phone Number"
              value={formData.phone_number}
              onChange={(e) =>
                handleInputChange("phone_number", e.target.value)
              }
            />
            <Input
              placeholder="Address"
              value={formData.address_detail}
              onChange={(e) =>
                handleInputChange("address_detail", e.target.value)
              }
            />

            <Button
              className="w-full bg-orange-600 text-white"
              onClick={handleSubmit}
              disabled={submitting}
            >
              {submitting ? "Saving..." : "Save"}
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default EditEmployeeModal;

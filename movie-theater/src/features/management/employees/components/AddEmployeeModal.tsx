import React, { useState } from "react";
import { Dialog, DialogTrigger, DialogContent } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { apiClient } from "@/services";
import { toast } from "react-toastify";
import { FaPlus } from "react-icons/fa";

interface Props {
  onCreated: () => void;
}

const AddEmployeeModal: React.FC<Props> = ({ onCreated }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    username: "",
    password: "",
    email: "",
    full_name: "",
    phone_number: "",
    address_detail: "",
  });

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const validateForm = () => {
    if (!formData.username.trim()) {
      toast.error("Username is required.");
      return false;
    }
    if (!formData.password.trim()) {
      toast.error("Password is required.");
      return false;
    }
    if (formData.password.length < 6) {
      toast.error("Password must be at least 6 characters.");
      return false;
    }
    if (!formData.full_name.trim()) {
      toast.error("Full name is required.");
      return false;
    }
    if (!formData.email.trim()) {
      toast.error("Email is required.");
      return false;
    }
    if (!formData.phone_number.trim()) {
      toast.error("Phone number is required.");
      return false;
    }
    return true;
  };

  const resetForm = () => {
    setFormData({
      username: "",
      password: "",
      email: "",
      full_name: "",
      phone_number: "",
      address_detail: "",
    });
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      await apiClient.post("/employees", formData);
      toast.success("Employee added successfully!", {
        className:
          "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400",
      });
      setIsOpen(false);
      resetForm();
      onCreated();
    } catch (error) {
      console.error(error);
      toast.error("Failed to add employee.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        setIsOpen(open);
        if (!open) resetForm();
      }}
    >
      <DialogTrigger asChild>
        <Button className="bg-orange-600 text-white">
          <FaPlus className="mr-2" />
          Add Employee
        </Button>
      </DialogTrigger>

      <DialogContent>
        <div className="space-y-4">
          <h2 className="text-xl font-bold">Add New Employee</h2>

          <Input
            placeholder="Username *"
            value={formData.username}
            onChange={(e) => handleChange("username", e.target.value)}
          />
          <Input
            placeholder="Password *"
            type="password"
            value={formData.password}
            onChange={(e) => handleChange("password", e.target.value)}
          />
          <Input
            placeholder="Full Name *"
            value={formData.full_name}
            onChange={(e) => handleChange("full_name", e.target.value)}
          />
          <Input
            placeholder="Email *"
            value={formData.email}
            onChange={(e) => handleChange("email", e.target.value)}
          />
          <Input
            placeholder="Phone Number *"
            value={formData.phone_number}
            onChange={(e) => handleChange("phone_number", e.target.value)}
          />
          <Input
            placeholder="Address Detail"
            value={formData.address_detail}
            onChange={(e) => handleChange("address_detail", e.target.value)}
          />

          <Button
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="w-full bg-orange-600 text-white"
          >
            {isSubmitting ? "Saving..." : "Add Employee"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AddEmployeeModal;

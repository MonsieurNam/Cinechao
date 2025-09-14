import React, { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { AddEmployeeInfo } from "./types";

interface Props {
  value: AddEmployeeInfo;
  onChange: (val: AddEmployeeInfo) => void;
  onBack: () => void;
  onFinish: () => void;
}

const InfoStep: React.FC<Props> = ({ value, onChange, onBack, onFinish }) => {
  const [error, setError] = useState<string | null>(null);

  const handleFinish = (e: React.FormEvent) => {
    e.preventDefault();
    // Validate các trường bắt buộc
    if (
      !value.name ||
      !value.role ||
      !value.department
    ) {
      setError("Please fill in all required fields.");
      return;
    }
    setError(null);
    onFinish();
  };

  return (
    <form className="space-y-4" onSubmit={handleFinish}>
      <div>
        <label className="block font-medium mb-1">
          Full Name<span className="text-red-500">*</span>
        </label>
        <Input
          value={value.name}
          onChange={(e) => onChange({ ...value, name: e.target.value })}
          required
        />
      </div>
      <div>
        <label className="block font-medium mb-1">
          Role<span className="text-red-500">*</span>
        </label>
        <Select
          value={value.role}
          onValueChange={(role) => onChange({ ...value, role })}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select role" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="manager">Manager</SelectItem>
            <SelectItem value="ticket_agent">Ticket Agent</SelectItem>
            <SelectItem value="usher">Usher</SelectItem>
            <SelectItem value="security">Security</SelectItem>
            <SelectItem value="cleaner">Cleaner</SelectItem>
            <SelectItem value="technician">Technician</SelectItem>
            <SelectItem value="cashier">Cashier</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div>
        <label className="block font-medium mb-1">
          Department<span className="text-red-500">*</span>
        </label>
        <Select
          value={value.department}
          onValueChange={(department) =>
            onChange({ ...value, department })
          }
        >
          <SelectTrigger>
            <SelectValue placeholder="Select department" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="management">Management</SelectItem>
            <SelectItem value="customer_service">Customer Service</SelectItem>
            <SelectItem value="operations">Operations</SelectItem>
            <SelectItem value="security">Security</SelectItem>
            <SelectItem value="maintenance">Maintenance</SelectItem>
            <SelectItem value="finance">Finance</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div>
        <label className="block font-medium mb-1">Date of Birth</label>
        <Input
          type="date"
          value={value.dateOfBirth}
          onChange={(e) =>
            onChange({ ...value, dateOfBirth: e.target.value })
          }
        />
      </div>
      <div>
        <label className="block font-medium mb-1">Phone</label>
        <Input
          value={value.phone}
          onChange={(e) => onChange({ ...value, phone: e.target.value })}
        />
      </div>
      <div>
        <label className="block font-medium mb-1">Address</label>
        <Input
          value={value.address}
          onChange={(e) => onChange({ ...value, address: e.target.value })}
        />
      </div>
      {error && <div className="text-red-600 text-sm">{error}</div>}
      <div className="flex justify-between gap-2 pt-4">
        <Button type="button" variant="outline" onClick={onBack}>
          Back
        </Button>
        <Button
          type="submit"
          className="bg-orange-600 hover:bg-orange-700 text-white"
        >
          Finish
        </Button>
      </div>
    </form>
  );
};

export default InfoStep;

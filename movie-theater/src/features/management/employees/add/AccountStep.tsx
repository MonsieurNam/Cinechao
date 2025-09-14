import React, { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface Props {
  value: {
    username: string;
    email: string;
    password: string;
    confirmPassword: string;
  };
  onChange: (val: Props["value"]) => void;
  onNext: () => void;
}

const AccountStep: React.FC<Props> = ({ value, onChange, onNext }) => {
  const [error, setError] = useState<string | null>(null);

  const handleNext = (e: React.FormEvent) => {
    e.preventDefault();
    // Validate
    if (!value.username || !value.email || !value.password || !value.confirmPassword) {
      setError("All fields are required.");
      return;
    }
    if (value.password !== value.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setError(null);
    onNext();
  };

  return (
    <form className="space-y-4" onSubmit={handleNext}>
      <div>
        <label className="block font-medium mb-1">Username</label>
        <Input
          type="text"
          value={value.username}
          onChange={(e) => onChange({ ...value, username: e.target.value })}
          autoFocus
        />
      </div>
      <div>
        <label className="block font-medium mb-1">Email</label>
        <Input
          type="email"
          value={value.email}
          onChange={(e) => onChange({ ...value, email: e.target.value })}
        />
      </div>
      <div>
        <label className="block font-medium mb-1">Password</label>
        <Input
          type="password"
          value={value.password}
          onChange={(e) => onChange({ ...value, password: e.target.value })}
        />
      </div>
      <div>
        <label className="block font-medium mb-1">Confirm Password</label>
        <Input
          type="password"
          value={value.confirmPassword}
          onChange={(e) => onChange({ ...value, confirmPassword: e.target.value })}
        />
      </div>
      {error && <div className="text-red-600 text-sm">{error}</div>}
      <div className="flex justify-end gap-2">
        <Button type="submit" className="bg-orange-600 hover:bg-orange-700 text-white">
          Next
        </Button>
      </div>
    </form>
  );
};

export default AccountStep;

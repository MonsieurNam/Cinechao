// Định nghĩa type cho role object lồng bên trong employee
export interface Role {
  role_id: number;
  role_name: string;
}

// Định nghĩa type chính cho một employee
export interface Employee {
  account_id: string;
  username: string;
  email: string;
  full_name: string;
  phone_number: string | null;
  address_detail: string | null;
  role_id: number;
  status: number; // 1 = active, 0 = inactive (hoặc theo backend)
  status_text?: string; // "active" hoặc "inactive" từ backend
  created_at: string;
  role: Role;
}

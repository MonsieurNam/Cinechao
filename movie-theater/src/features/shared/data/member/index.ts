export interface Member {
  account_id: string;
  name: string;
  email: string;
  phone: string;
  created_at: string;
  status: "Active" | "Inactive";
  booking?: number; // tổng số booking (danh sách)
  avatar_url?: string | null;
  // Các trường chi tiết (getMemberById)
  full_name?: string;
  phone_number?: string;
  score?: number;
  total_amount?: number;
}

export interface MemberFilters {
  search?: string;
  status?: string;
  membershipTier?: string;
  joinDateFrom?: string;
  joinDateTo?: string;
  minBookings?: number;
  maxBookings?: number;
}

export interface MemberResponse {
  data: Member[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface CreateMemberRequest {
  name: string;
  email: string;
  phone: string;
  dateOfBirth?: string;
  address?: string;
  membershipTier?: "bronze" | "silver" | "gold" | "platinum";
}

export interface UpdateMemberRequest extends Partial<CreateMemberRequest> {
  status?: "active" | "inactive" | "suspended";
  notes?: string;
}

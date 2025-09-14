import axiosInstance from "@/services/api/axiosInstance";
import type { Member } from "./index";

export const memberAPI = {
  // Lấy danh sách member (Admin)
  getMembers: async (): Promise<Member[]> => {
    const res = await axiosInstance.get("/admin/members");
    return res.data.data as Member[];
  },

  // Lấy chi tiết member theo account_id (Admin)
  getMemberById: async (accountId: string): Promise<Member> => {
    const res = await axiosInstance.get(`/admin/members/${accountId}`);
    return res.data.data as Member;
  },
};

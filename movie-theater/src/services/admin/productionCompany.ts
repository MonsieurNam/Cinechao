import { apiClient } from "../api";

export type ProductionCompany = {
  company_id: number;
  company_name: string;
};

export const adminProductionCompanyService = {
  getAll: async (): Promise<ProductionCompany[]> => {
    const res = await apiClient.get("/admin/production-companies");
    return res.data.data || [];
  },
  add: async (data: {
    company_name: string;
    address?: string | null;
    phone?: string | null;
    email?: string | null;
  }) => {
    const res = await apiClient.post("/admin/production-companies", data);
    return res.data;
  },
  getByName: async (name: string): Promise<ProductionCompany | null> => {
    const res = await apiClient.get(
      `/admin/production-companies/by-name?name=${encodeURIComponent(name)}`
    );
    return res.data || null;
  },
};

export default adminProductionCompanyService;

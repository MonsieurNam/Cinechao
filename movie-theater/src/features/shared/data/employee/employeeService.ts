import { apiClient } from "@/services";
import type { Employee } from "./index";

export const getEmployees = async (): Promise<Employee[]> => {
  const response = await apiClient.get("/employees");
  return response.data.data || [];
};

import { apiClient } from "../api";

export interface MovieVersion {
  version_id: number;
  version_name: string;
}

export const adminMovieVersionService = {
  getAll: async (): Promise<MovieVersion[]> => {
    const res = await apiClient.get("/admin/movie-versions");
    return res.data.data || [];
  },
};

export default adminMovieVersionService;

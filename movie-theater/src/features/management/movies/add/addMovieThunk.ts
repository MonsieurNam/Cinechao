/* eslint-disable @typescript-eslint/no-explicit-any */
import { createAsyncThunk } from "@reduxjs/toolkit";
import { apiClient } from "../../../../services/api";

export const addMovieWithUpload = createAsyncThunk(
  "movie/addMovieWithUpload",
  async (
    {
      formData,
      posterFile,
      bannerFile,
    }: {
      formData: any;
      posterFile: File | null;
      bannerFile: File | null;
    },
    { rejectWithValue }
  ) => {
    try {
      // 1. Upload poster
      let poster_url = formData.poster_url || null;
      if (posterFile) {
        const posterForm = new FormData();
        posterForm.append("file", posterFile);
        posterForm.append("type", "poster");
        const posterRes = await apiClient.post(
          "/files/upload-single",
          posterForm,
          {
            headers: { "Content-Type": "multipart/form-data" },
          }
        );
        poster_url = posterRes.data.data.url;
      }

      // 2. Upload banner (nếu có)
      let banner_url = formData.banner_url || null;
      if (bannerFile) {
        const bannerForm = new FormData();
        bannerForm.append("file", bannerFile);
        bannerForm.append("type", "banner");
        const bannerRes = await apiClient.post(
          "/files/upload-single",
          bannerForm,
          {
            headers: { "Content-Type": "multipart/form-data" },
          }
        );
        banner_url = bannerRes.data.data.url;
      }

      // 3. Gọi API add movie
      const moviePayload = {
        ...formData,
        poster_url,
        banner_url,
      };
      const movieRes = await apiClient.post("/admin/movies", moviePayload);
      return movieRes.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data || err.message);
    }
  }
);

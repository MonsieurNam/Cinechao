/* eslint-disable @typescript-eslint/no-explicit-any */
import { createAsyncThunk } from "@reduxjs/toolkit";
import { apiClient } from "../../../../services/api";

export const updateMovieWithUpload = createAsyncThunk(
  "movie/updateMovieWithUpload",
  async (
    {
      movieId,
      formData,
      posterFile,
      bannerFile,
      oldPosterUrl,
      oldBannerUrl,
    }: {
      movieId: string;
      formData: any;
      posterFile: File | null;
      bannerFile: File | null;
      oldPosterUrl?: string;
      oldBannerUrl?: string;
    },
    { rejectWithValue }
  ) => {
    try {
      // Chỉ upload file mới bằng POST, không gọi PUT update file
      let poster_url = formData.poster_url || oldPosterUrl || null;
      if (posterFile) {
        const posterForm = new FormData();
        posterForm.append("file", posterFile);
        posterForm.append("type", "poster");
        if (oldPosterUrl) posterForm.append("oldUrl", oldPosterUrl);
        const posterRes = await apiClient.post(
          "/files/upload-single",
          posterForm,
          {
            headers: { "Content-Type": "multipart/form-data" },
          }
        );
        poster_url = posterRes.data.data.url;
      }

      let banner_url = formData.banner_url || oldBannerUrl || null;
      if (bannerFile) {
        const bannerForm = new FormData();
        bannerForm.append("file", bannerFile);
        bannerForm.append("type", "banner");
        if (oldBannerUrl) bannerForm.append("oldUrl", oldBannerUrl);
        const bannerRes = await apiClient.post(
          "/files/upload-single",
          bannerForm,
          {
            headers: { "Content-Type": "multipart/form-data" },
          }
        );
        banner_url = bannerRes.data.data.url;
      }

      // Gọi API update movie
      const moviePayload = {
        ...formData,
        poster_url,
        banner_url,
      };
      const movieRes = await apiClient.put(
        `/admin/movies/${movieId}`,
        moviePayload
      );
      return movieRes.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data || err.message);
    }
  }
);

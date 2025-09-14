/* eslint-disable @typescript-eslint/no-unused-vars */
import { addMovieWithUpload } from "@/features/management/movies/add/addMovieThunk";
import { updateMovieWithUpload } from "@/features/management/movies/edit/updateMovieThunk";
import {
  movieService,
  type CreateMovieRequest,
  type Movie,
  type MovieFilters,
  type UpdateMovieRequest,
} from "@/services/movie";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

// Async thunks
export const fetchMovies = createAsyncThunk(
  "movie/fetchMovies",
  async (filters: MovieFilters | undefined, thunkAPI) => {
    try {
      const response = await movieService.getMovies(filters);
      if (response.success) {
        return {
          data: response.data,
          pagination: response.pagination,
        };
      } else {
        return thunkAPI.rejectWithValue(
          response.error || "Failed to fetch movies"
        );
      }
    } catch (error: unknown) {
      return thunkAPI.rejectWithValue("Network error");
    }
  }
);

export const fetchMovieById = createAsyncThunk(
  "movie/fetchMovieById",
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await movieService.getMovieById(id);
      if (response.success) {
        return response.data;
      } else {
        return rejectWithValue(response.error || "Failed to fetch movie");
      }
    } catch (error: unknown) {
      return rejectWithValue("Network error");
    }
  }
);

export const createMovie = createAsyncThunk(
  "movie/createMovie",
  async (movieData: CreateMovieRequest, { rejectWithValue }) => {
    try {
      const response = await movieService.createMovie(movieData);
      if (response.success) {
        return response.data;
      } else {
        return rejectWithValue(response.error || "Failed to create movie");
      }
    } catch (error: unknown) {
      return rejectWithValue("Network error");
    }
  }
);

export const updateMovie = createAsyncThunk(
  "movie/updateMovie",
  async (movieData: UpdateMovieRequest, { rejectWithValue }) => {
    try {
      const response = await movieService.updateMovie(movieData);
      if (response.success) {
        return response.data;
      } else {
        return rejectWithValue(response.error || "Failed to update movie");
      }
    } catch (error: unknown) {
      return rejectWithValue("Network error");
    }
  }
);

export const deleteMovie = createAsyncThunk(
  "movie/deleteMovie",
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await movieService.deleteMovie(id);
      if (response.success) {
        return id;
      } else {
        return rejectWithValue(response.error || "Failed to delete movie");
      }
    } catch (error: unknown) {
      return rejectWithValue("Network error");
    }
  }
);

export const fetchNowShowing = createAsyncThunk(
  "movie/fetchNowShowing",
  async (_, { rejectWithValue }) => {
    try {
      const response = await movieService.getNowShowing();
      if (response.success) {
        return response.data;
      } else {
        return rejectWithValue(
          response.error || "Failed to fetch now showing movies"
        );
      }
    } catch (error: unknown) {
      return rejectWithValue("Network error");
    }
  }
);

export const fetchComingSoon = createAsyncThunk(
  "movie/fetchComingSoon",
  async (_, { rejectWithValue }) => {
    try {
      const response = await movieService.getComingSoon();
      if (response.success) {
        return response.data;
      } else {
        return rejectWithValue(
          response.error || "Failed to fetch coming soon movies"
        );
      }
    } catch (error: unknown) {
      return rejectWithValue("Network error");
    }
  }
);

// Initial state
interface MovieState {
  movies: Movie[];
  currentMovie: Movie | null;
  nowShowing: Movie[];
  comingSoon: Movie[];
  loading: boolean;
  error: string | null;
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  } | null;
}

const initialState: MovieState = {
  movies: [],
  currentMovie: null,
  nowShowing: [],
  comingSoon: [],
  loading: false,
  error: null,
  pagination: null,
};

// Slice
const movieSlice = createSlice({
  name: "movie",
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearCurrentMovie: (state) => {
      state.currentMovie = null;
    },
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
  },
  extraReducers: (builder) => {
    // Fetch movies
    builder
      .addCase(fetchMovies.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMovies.fulfilled, (state, action) => {
        state.loading = false;
        state.movies = action.payload.data;
        state.pagination = action.payload.pagination;
        state.error = null;
      })
      .addCase(fetchMovies.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Fetch movie by ID
    builder
      .addCase(fetchMovieById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMovieById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentMovie = action.payload;
        state.error = null;
      })
      .addCase(fetchMovieById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Create movie
    builder
      .addCase(createMovie.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createMovie.fulfilled, (state, action) => {
        state.loading = false;
        state.movies.push(action.payload);
        state.error = null;
      })
      .addCase(createMovie.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Update movie
    builder
      .addCase(updateMovie.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateMovie.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.movies.findIndex(
          (movie) => movie.id === action.payload.id
        );
        if (index !== -1) {
          state.movies[index] = action.payload;
        }
        if (state.currentMovie?.id === action.payload.id) {
          state.currentMovie = action.payload;
        }
        state.error = null;
      })
      .addCase(updateMovie.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Delete movie
    builder
      .addCase(deleteMovie.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteMovie.fulfilled, (state, action) => {
        state.loading = false;
        state.movies = state.movies.filter(
          (movie) => movie.id !== action.payload
        );
        if (state.currentMovie?.id === action.payload) {
          state.currentMovie = null;
        }
        state.error = null;
      })
      .addCase(deleteMovie.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Fetch now showing
    builder
      .addCase(fetchNowShowing.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchNowShowing.fulfilled, (state, action) => {
        state.loading = false;
        state.nowShowing = action.payload;
        state.error = null;
      })
      .addCase(fetchNowShowing.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Fetch coming soon
    builder
      .addCase(fetchComingSoon.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchComingSoon.fulfilled, (state, action) => {
        state.loading = false;
        state.comingSoon = action.payload;
        state.error = null;
      })
      .addCase(fetchComingSoon.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Add movie with upload
    builder
      .addCase(addMovieWithUpload.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addMovieWithUpload.fulfilled, (state) => {
        state.loading = false;
        state.error = null;
        // Có thể push movie mới vào state.movies nếu muốn
      })
      .addCase(addMovieWithUpload.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Update movie with upload
    builder
      .addCase(updateMovieWithUpload.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateMovieWithUpload.fulfilled, (state, action) => {
        state.loading = false;
        // Cập nhật movie trong danh sách nếu có
        const index = state.movies.findIndex(
          (movie) => movie.id === action.payload.id
        );
        if (index !== -1) {
          state.movies[index] = action.payload;
        }
        // Cập nhật currentMovie nếu đang xem chi tiết
        if (state.currentMovie?.id === action.payload.id) {
          state.currentMovie = action.payload;
        }
        state.error = null;
      })
      .addCase(updateMovieWithUpload.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearError, clearCurrentMovie, setLoading } = movieSlice.actions;
export default movieSlice.reducer;

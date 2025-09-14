# Movie Theater Frontend - Development Guide

## 🚀 Tổng quan

Dự án Movie Theater Frontend sử dụng **React + TypeScript + Redux Toolkit** để quản lý state và giao tiếp với backend API. Tài liệu này hướng dẫn team cách phát triển frontend một cách hiệu quả.

## 📁 Cấu trúc dự án

```
src/
├── app/
│   ├── store/              # Redux store và slices
│   │   ├── index.ts        # Store configuration
│   │   └── slices/         # Redux slices
│   │       ├── authSlice.ts
│   │       ├── movieSlice.ts
│   │       ├── bookingSlice.ts
│   │       └── ...
│   └── hooks/              # Custom hooks
│       └── useRedux.ts     # Redux hooks
├── services/               # API services
│   ├── api/               # Axios configuration
│   ├── auth/              # Authentication services
│   ├── movie/             # Movie services
│   └── ...
├── components/            # Reusable components
├── features/              # Feature-based components
├── layouts/               # Layout components
└── types/                 # TypeScript types
```

## 🛠️ Setup Instructions

### 1. Cài đặt dependencies

```bash
npm install @reduxjs/toolkit react-redux axios
npm install --save-dev @types/react-redux
```

### 2. Cấu hình Environment Variables

Tạo file `.env.local` từ `env.example`:

```bash
cp env.example .env.local
```

Cập nhật các giá trị trong `.env.local`:

```env
VITE_API_BASE_URL=http://localhost:8080/api
VITE_APP_ENV=development
VITE_APP_NAME=Movie Theater
```

### 3. Cấu hình Redux Store

Đảm bảo store đã được setup trong `src/app/store/index.ts` và Provider đã wrap App component.

## 📖 Cách sử dụng Redux Toolkit

### 1. Import Redux Hooks

```typescript
import { useAppDispatch, useAppSelector } from "@/app/hooks/useRedux";
import { useAuth, useMovies, useBookings } from "@/app/hooks/useRedux";
```

### 2. Sử dụng trong Component

```typescript
import { useEffect } from "react";
import { useAppDispatch, useMovies } from "@/app/hooks/useRedux";
import { fetchMovies, fetchNowShowing } from "@/app/store/slices/movieSlice";

const MovieList = () => {
  const dispatch = useAppDispatch();
  const { movies, loading, error } = useMovies();

  useEffect(() => {
    dispatch(fetchMovies());
  }, [dispatch]);

  if (loading) return <p>Đang tải...</p>;
  if (error) return <p>Lỗi: {error}</p>;

  return (
    <div>
      {movies.map((movie) => (
        <div key={movie.id}>{movie.title}</div>
      ))}
    </div>
  );
};
```

### 3. Sử dụng Auth State

```typescript
import { useAuth, useUser } from "@/app/hooks/useRedux";
import { login, logout } from "@/app/store/slices/authSlice";

const LoginForm = () => {
  const dispatch = useAppDispatch();
  const { loading, error } = useAuth();

  const handleLogin = async (email: string, password: string) => {
    const result = await dispatch(login({ email, password }));
    if (login.fulfilled.match(result)) {
      // Login thành công
      navigate("/dashboard");
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {error && <p className="error">{error}</p>}
      {loading && <p>Đang đăng nhập...</p>}
      {/* Form fields */}
    </form>
  );
};
```

### 4. Sử dụng Booking State

```typescript
import { useAppDispatch, useMyBookings } from "@/app/hooks/useRedux";
import {
  fetchMyBookings,
  createBooking,
} from "@/app/store/slices/bookingSlice";

const MyBookings = () => {
  const dispatch = useAppDispatch();
  const { myBookings, loading } = useMyBookings();

  useEffect(() => {
    dispatch(fetchMyBookings());
  }, [dispatch]);

  const handleCreateBooking = async (bookingData) => {
    const result = await dispatch(createBooking(bookingData));
    if (createBooking.fulfilled.match(result)) {
      // Booking thành công
      toast.success("Đặt vé thành công!");
    }
  };

  return (
    <div>
      {myBookings.map((booking) => (
        <BookingCard key={booking.id} booking={booking} />
      ))}
    </div>
  );
};
```

## 🔐 Authentication Flow

### 1. Login Process

```typescript
import { useAppDispatch } from "@/app/hooks/useRedux";
import { login } from "@/app/store/slices/authSlice";

const LoginPage = () => {
  const dispatch = useAppDispatch();
  const { loading, error } = useAuth();

  const handleSubmit = async (values) => {
    const result = await dispatch(login(values));

    if (login.fulfilled.match(result)) {
      // Token được tự động lưu vào localStorage
      // User state được cập nhật
      navigate("/dashboard");
    }
  };

  return <form onSubmit={handleSubmit}>{/* Form fields */}</form>;
};
```

### 2. Protected Routes

```typescript
import { useIsAuthenticated } from "@/app/hooks/useRedux";
import { Navigate } from "react-router-dom";

const ProtectedRoute = ({ children }) => {
  const isAuthenticated = useIsAuthenticated();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
};
```

### 3. Logout

```typescript
import { useAppDispatch } from "@/app/hooks/useRedux";
import { logout } from "@/app/store/slices/authSlice";

const Header = () => {
  const dispatch = useAppDispatch();

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login");
  };

  return <button onClick={handleLogout}>Đăng xuất</button>;
};
```

## 📊 State Management

### 1. Available States

```typescript
// Auth State
const { user, isAuthenticated, loading, error } = useAuth();

// Movie State
const { movies, currentMovie, nowShowing, comingSoon, loading, error } =
  useMovies();

// Booking State
const { bookings, myBookings, currentBooking, loading, error } = useBookings();

// Showtime State
const { showtimes, loading, error } = useShowtimes();

// User Management State
const { users, currentUser, loading, error } = useUsers();

// Cinema State
const { rooms, loading, error } = useCinemaRooms();

// Food & Drink State
const { items, loading, error } = useFoodDrinks();

// Promotion State
const { promotions, loading, error } = usePromotions();
```

### 2. Async Actions

```typescript
// Auth Actions
dispatch(login(credentials));
dispatch(register(userData));
dispatch(logout());
dispatch(getCurrentUser());

// Movie Actions
dispatch(fetchMovies(filters));
dispatch(fetchMovieById(id));
dispatch(createMovie(movieData));
dispatch(updateMovie(movieData));
dispatch(deleteMovie(id));
dispatch(fetchNowShowing());
dispatch(fetchComingSoon());

// Booking Actions
dispatch(fetchBookings(filters));
dispatch(fetchMyBookings(filters));
dispatch(createBooking(bookingData));
dispatch(cancelBooking(id));

// Showtime Actions
dispatch(fetchShowtimes());
dispatch(fetchShowtimesByMovie({ movieId, date }));

// User Actions
dispatch(fetchUsers(filters));
dispatch(getMyProfile());

// Cinema Actions
dispatch(fetchCinemaRooms());

// Food & Drink Actions
dispatch(fetchFoodDrinks());

// Promotion Actions
dispatch(fetchPromotions());
```

## 🎯 Best Practices

### 1. Error Handling

```typescript
const MyComponent = () => {
  const dispatch = useAppDispatch();
  const { loading, error } = useMovies();

  useEffect(() => {
    const result = dispatch(fetchMovies());

    // Handle error
    if (fetchMovies.rejected.match(result)) {
      toast.error("Không thể tải danh sách phim");
    }
  }, [dispatch]);

  if (error) {
    return <ErrorMessage message={error} />;
  }

  return <div>{/* Component content */}</div>;
};
```

### 2. Loading States

```typescript
const MovieList = () => {
  const { movies, loading } = useMovies();

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div>
      {movies.map((movie) => (
        <MovieCard key={movie.id} movie={movie} />
      ))}
    </div>
  );
};
```

### 3. Optimistic Updates

```typescript
const MovieCard = ({ movie }) => {
  const dispatch = useAppDispatch();

  const handleDelete = async () => {
    // Optimistic update
    const originalMovies = getState().movie.movies;

    try {
      await dispatch(deleteMovie(movie.id)).unwrap();
      toast.success("Xóa phim thành công");
    } catch (error) {
      // Rollback on error
      dispatch(setMovies(originalMovies));
      toast.error("Không thể xóa phim");
    }
  };

  return (
    <div>
      <h3>{movie.title}</h3>
      <button onClick={handleDelete}>Xóa</button>
    </div>
  );
};
```

## 🧪 Testing

### 1. Test Redux Slices

```typescript
import { configureStore } from "@reduxjs/toolkit";
import movieReducer, { fetchMovies } from "@/app/store/slices/movieSlice";

describe("Movie Slice", () => {
  let store;

  beforeEach(() => {
    store = configureStore({
      reducer: {
        movie: movieReducer,
      },
    });
  });

  it("should handle fetchMovies.pending", () => {
    store.dispatch(fetchMovies.pending());
    const state = store.getState().movie;
    expect(state.loading).toBe(true);
  });
});
```

### 2. Test Components with Redux

```typescript
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { render, screen } from "@testing-library/react";
import MovieList from "./MovieList";
import movieReducer from "@/app/store/slices/movieSlice";

const createTestStore = (initialState = {}) => {
  return configureStore({
    reducer: {
      movie: movieReducer,
    },
    preloadedState: {
      movie: initialState,
    },
  });
};

test("renders movie list", () => {
  const store = createTestStore({
    movies: [{ id: "1", title: "Test Movie" }],
    loading: false,
  });

  render(
    <Provider store={store}>
      <MovieList />
    </Provider>
  );

  expect(screen.getByText("Test Movie")).toBeInTheDocument();
});
```

## 🔧 Troubleshooting

### 1. Common Issues

**Redux DevTools không hiển thị:**

- Đảm bảo đã cài Redux DevTools extension
- Kiểm tra store configuration

**State không update:**

- Kiểm tra action đã được dispatch chưa
- Kiểm tra reducer có handle action đúng không
- Kiểm tra component có subscribe đúng state không

**API calls fail:**

- Kiểm tra API base URL trong .env
- Kiểm tra backend server có đang chạy không
- Kiểm tra network connection

### 2. Debug Tips

```typescript
// Log Redux actions
const store = configureStore({
  reducer: rootReducer,
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(logger),
});

// Log state changes
const unsubscribe = store.subscribe(() => {
  console.log("State changed:", store.getState());
});
```

## 📝 Contributing

### 1. Thêm Slice mới

```typescript
// 1. Tạo slice file
// src/app/store/slices/newFeatureSlice.ts

// 2. Thêm vào store
// src/app/store/index.ts

// 3. Tạo hooks
// src/app/hooks/useRedux.ts

// 4. Export actions
// src/app/store/slices/index.ts
```

### 2. Thêm Service mới

```typescript
// 1. Tạo service file
// src/services/newFeature/index.ts

// 2. Thêm vào services index
// src/services/index.ts

// 3. Tạo slice sử dụng service
// src/app/store/slices/newFeatureSlice.ts
```

## 🆘 Support

Nếu có vấn đề:

1. Kiểm tra Redux DevTools
2. Kiểm tra console errors
3. Kiểm tra Network tab
4. Liên hệ team lead
5. Tạo issue với thông tin chi tiết

## 📚 Additional Resources

- [Redux Toolkit Documentation](https://redux-toolkit.js.org/)
- [React Redux Documentation](https://react-redux.js.org/)
- [Axios Documentation](https://axios-http.com/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)

---

**Lưu ý**:

- Luôn sử dụng Redux Toolkit thay vì plain Redux
- Sử dụng `createAsyncThunk` cho API calls
- Sử dụng custom hooks để access state
- Test components với Redux Provider

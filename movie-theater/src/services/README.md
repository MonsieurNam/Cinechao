# API Services Documentation

## Tổng quan

Thư mục `services` chứa tất cả các service để giao tiếp với backend API. Mỗi service được tổ chức theo module và có TypeScript types đầy đủ.

## Cấu trúc thư mục

```
services/
├── api/                 # Cấu hình axios và types chung
├── auth/               # Authentication services
├── booking/            # Booking services
├── movie/              # Movie management services
├── showtime/           # Showtime services
├── user/               # User management services
├── cinema/             # Cinema room services
├── food-drink/         # Food & drink services
├── promotion/          # Promotion services
├── index.ts            # Export tất cả services
└── README.md           # Documentation này
```

## Cách sử dụng

### 1. Import service

```typescript
import { authService } from "@/services/auth";
import { movieService } from "@/services/movie";
import { bookingService } from "@/services/booking";
```

### 2. Sử dụng trong component

```typescript
import { useState, useEffect } from "react";
import { movieService, type Movie } from "@/services/movie";

const MovieList = () => {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchMovies = async () => {
      setLoading(true);
      try {
        const response = await movieService.getNowShowing();
        if (response.success) {
          setMovies(response.data);
        }
      } catch (error) {
        console.error("Error fetching movies:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchMovies();
  }, []);

  return (
    <div>
      {loading ? (
        <p>Loading...</p>
      ) : (
        movies.map((movie) => <div key={movie.id}>{movie.title}</div>)
      )}
    </div>
  );
};
```

### 3. Sử dụng với React Query (khuyến nghị)

```typescript
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { movieService } from "@/services/movie";

// Query hook
export const useMovies = (filters?: MovieFilters) => {
  return useQuery({
    queryKey: ["movies", filters],
    queryFn: () => movieService.getMovies(filters),
  });
};

// Mutation hook
export const useCreateMovie = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: movieService.createMovie,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["movies"] });
    },
  });
};

// Sử dụng trong component
const MovieManagement = () => {
  const { data: movies, isLoading } = useMovies();
  const createMovieMutation = useCreateMovie();

  const handleCreateMovie = (movieData: CreateMovieRequest) => {
    createMovieMutation.mutate(movieData);
  };

  return <div>{/* Component logic */}</div>;
};
```

## API Response Format

Tất cả API responses đều có format chuẩn:

```typescript
interface ApiResponse<T = any> {
  success: boolean;
  data: T;
  message?: string;
  error?: string;
}

interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
```

## Error Handling

### 1. Global Error Handling

API client đã được cấu hình với interceptors để xử lý lỗi chung:

- **401 Unauthorized**: Tự động redirect về login page
- **Network errors**: Được log và reject
- **Server errors**: Được trả về với message

### 2. Component Level Error Handling

```typescript
const MyComponent = () => {
  const [error, setError] = useState<string | null>(null);

  const handleApiCall = async () => {
    try {
      const response = await someService.someMethod();
      if (response.success) {
        // Handle success
      } else {
        setError(response.error || "Something went wrong");
      }
    } catch (err) {
      setError("Network error occurred");
    }
  };

  return (
    <div>
      {error && <div className="error">{error}</div>}
      {/* Component content */}
    </div>
  );
};
```

## Authentication

### 1. Token Management

- Access token được lưu trong `localStorage`
- Token tự động được thêm vào header của mọi request
- Khi token hết hạn, user sẽ được redirect về login page

### 2. Protected Routes

```typescript
import { useAuth } from "@/hooks/useAuth";

const ProtectedComponent = () => {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  return <div>Protected content</div>;
};
```

## Environment Variables

Tạo file `.env.local` trong thư mục gốc:

```env
VITE_API_BASE_URL=http://localhost:3000/api
```

## Best Practices

### 1. Type Safety

Luôn sử dụng TypeScript types được export từ services:

```typescript
import {
  movieService,
  type Movie,
  type CreateMovieRequest,
} from "@/services/movie";
```

### 2. Error Boundaries

Sử dụng React Error Boundaries để catch lỗi:

```typescript
import { ErrorBoundary } from "@/components/ErrorBoundary";

const App = () => {
  return (
    <ErrorBoundary>
      <YourComponent />
    </ErrorBoundary>
  );
};
```

### 3. Loading States

Luôn hiển thị loading state khi gọi API:

```typescript
const [loading, setLoading] = useState(false);

const handleSubmit = async (data: FormData) => {
  setLoading(true);
  try {
    await someService.create(data);
  } finally {
    setLoading(false);
  }
};
```

### 4. Optimistic Updates

Sử dụng optimistic updates cho UX tốt hơn:

```typescript
const useOptimisticUpdate = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateData,
    onMutate: async (newData) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: ["data"] });

      // Snapshot previous value
      const previousData = queryClient.getQueryData(["data"]);

      // Optimistically update
      queryClient.setQueryData(["data"], newData);

      return { previousData };
    },
    onError: (err, newData, context) => {
      // Rollback on error
      queryClient.setQueryData(["data"], context?.previousData);
    },
    onSettled: () => {
      // Always refetch after error or success
      queryClient.invalidateQueries({ queryKey: ["data"] });
    },
  });
};
```

## Testing

### 1. Mock Services

Tạo mock services cho testing:

```typescript
// __mocks__/services/movie.ts
export const movieService = {
  getMovies: jest.fn(),
  createMovie: jest.fn(),
  // ... other methods
};
```

### 2. Test API Calls

```typescript
import { renderHook, waitFor } from "@testing-library/react";
import { useMovies } from "@/hooks/useMovies";
import { movieService } from "@/services/movie";

jest.mock("@/services/movie");

describe("useMovies", () => {
  it("should fetch movies successfully", async () => {
    const mockMovies = [{ id: "1", title: "Test Movie" }];
    (movieService.getMovies as jest.Mock).mockResolvedValue({
      success: true,
      data: mockMovies,
    });

    const { result } = renderHook(() => useMovies());

    await waitFor(() => {
      expect(result.current.data).toEqual(mockMovies);
    });
  });
});
```

## Troubleshooting

### 1. CORS Issues

Đảm bảo backend đã cấu hình CORS đúng:

```javascript
// Backend
app.use(
  cors({
    origin: "http://localhost:5173", // Vite dev server
    credentials: true,
  })
);
```

### 2. Network Errors

Kiểm tra:

- Backend server có đang chạy không
- API base URL có đúng không
- Network connection

### 3. Type Errors

Đảm bảo:

- Đã import đúng types
- Sử dụng type-only imports khi cần thiết
- TypeScript config đã đúng

## Contributing

Khi thêm service mới:

1. Tạo thư mục mới trong `services/`
2. Tạo file `index.ts` với service và types
3. Export từ `services/index.ts`
4. Cập nhật documentation này
5. Thêm tests nếu cần

## Support

Nếu có vấn đề, hãy:

1. Kiểm tra console errors
2. Kiểm tra Network tab trong DevTools
3. Liên hệ team lead hoặc tạo issue

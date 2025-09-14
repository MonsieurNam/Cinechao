/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import type { TransformedMovie } from "../../../../../services/movie/movieApi";
import { movieApi } from "../../../../../services/movie/movieApi";
import showtimeService from "../../../../../services/showtime";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const MovieDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const [weekOffset, setWeekOffset] = useState(0);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  // THAY ĐỔI 2: Thêm các state để quản lý dữ liệu từ API
  const [movie, setMovie] = useState<TransformedMovie | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(
    () => localStorage.getItem("isLoggedIn") === "true"
  );

  // State cho showtimes
  const [showtimes, setShowtimes] = useState<any[]>([]);
  const [showtimesLoading, setShowtimesLoading] = useState(false);
  const [showtimesError, setShowtimesError] = useState<string | null>(null);

  // State cho genres động
  const [genres, setGenres] = useState<string>("");
  // State để track thời gian hiện tại để cập nhật real-time
  const [currentTime, setCurrentTime] = useState(new Date());

  // Ensure selectedDate is set to today on first mount
  useEffect(() => {
    if (!selectedDate) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      setSelectedDate(today);
    }
  }, [selectedDate]);

  // Effect để cập nhật thời gian hiện tại mỗi 30 giây
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 30000); // Cập nhật mỗi 30 giây

    return () => clearInterval(interval);
  }, []);

  // Fetch showtimes when movie or selectedDate changes
  useEffect(() => {
    if (!movie || !selectedDate) {
      setShowtimes([]);
      return;
    }
    const fetchShowtimes = async () => {
      setShowtimesLoading(true);
      setShowtimesError(null);
      try {
        // Gửi ngày local lên API
        const localDateStr = selectedDate.toLocaleDateString("en-CA");
        const res = await showtimeService.getShowtimesByMovie(
          movie.id,
          localDateStr
        );
        if (res.success) {
          console.log("Raw API response for MovieDetail:", res.data);
          // So sánh ngày theo local để tránh lệch timezone
          const filtered = Array.isArray(res.data)
            ? res.data.filter((s) => {
                if (!s.startTime) return false;
                const showtimeDate = new Date(s.startTime).toLocaleDateString(
                  "en-CA"
                );
                return showtimeDate === localDateStr;
              })
            : [];
          
          // Loại bỏ duplicates dựa trên startTime (chỉ cần unique theo thời gian)
          const uniqueShowtimes = filtered.filter((showtime, index) => {
            const startTime = showtime.startTime;
            
            // Chỉ giữ lại showtime đầu tiên có cùng startTime
            return filtered.findIndex(s => s.startTime === startTime) === index;
          });
          
          const mapped = uniqueShowtimes.map((s, idx) => {
            const originalId = (s as any).movieShowtimeId
              ? String((s as any).movieShowtimeId)
              : (s as any).showtimeId
              ? String((s as any).showtimeId)
              : s.id
              ? String(s.id)
              : undefined;

            return { 
              ...s, 
              id: `${originalId}-${s.startTime}-${idx}`,
              originalId: originalId // Lưu originalId để dùng cho navigation
            };
          });
          console.log("Filtered unique showtimes for MovieDetail:", mapped);
          setShowtimes(mapped);
        } else {
          setShowtimes([]);
          setShowtimesError(res.error || "No showtimes found");
        }
      } catch (err) {
        setShowtimesError("Failed to load showtimes.");
        setShowtimes([]);
      } finally {
        setShowtimesLoading(false);
      }
    };
    fetchShowtimes();
  }, [movie, selectedDate]);

  // THAY ĐỔI 3: useEffect để gọi API khi component được tải
  useEffect(() => {
    window.scrollTo(0, 0); // Giữ lại logic cuộn trang

    if (!id) {
      setError("Movie ID is missing.");
      setIsLoading(false);
      return;
    }

    const fetchMovie = async () => {
      try {
        setIsLoading(true);
        // Gọi API chi tiết phim để lấy genres động
        const res = await movieApi.getMovieById(id);
        if (res && res.success && res.data) {
          const movieData = res.data;
          // Map genres động
          let genre = "";
          if (Array.isArray(movieData.genres)) {
            genre = movieData.genres.map((g: any) => g.genresName).join(", ");
          }
          // Map các trường cần thiết về TransformedMovie
          setMovie({
            id: movieData.movie_id || id,
            title: movieData.movie_name_english || movieData.movie_name || "",
            year: movieData.from_date
              ? new Date(movieData.from_date).getFullYear()
              : 0,
            poster: movieData.poster_url,
            content: movieData.content,
            genre,
            rating: movieData.rating || "",
            banner: movieData.banner_url || "",
            trailer: movieData.trailer_url || "",
            fromDate: movieData.from_date || "",
            toDate: movieData.to_date || "",
          });
        } else {
          setError("Movie not found.");
        }
      } catch (err) {
        if (err instanceof Error) setError(err.message);
        else setError("An unknown error occurred.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchMovie();
  }, [id]); // useEffect sẽ chạy lại nếu ID trên URL thay đổi

  // Lấy genres động từ API cho phim (sửa: phụ thuộc vào movie)
  useEffect(() => {
    if (!movie) {
      setGenres("");
      return;
    }
    const fetchGenres = async () => {
      try {
        const res = await movieApi.getMovieById(movie.id);
        if (res && res.success && res.data && Array.isArray(res.data.genres) && res.data.genres.length > 0) {
          const genreStr = res.data.genres.map((g: any) => g.genresName).join(", ");
          setGenres(genreStr);
        } else if (movie.genre) {
          setGenres(movie.genre);
        } else {
          setGenres("No genre information");
        }
      } catch {
        if (movie.genre) setGenres(movie.genre);
        else setGenres("No genre information");
      }
    };
    fetchGenres();
  }, [movie]); // useEffect sẽ chạy lại khi movie thay đổi

  useEffect(() => {
    const handleStorage = () => {
      setIsLoggedIn(localStorage.getItem("isLoggedIn") === "true");
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  useEffect(() => {
    setIsLoggedIn(localStorage.getItem("isLoggedIn") === "true");
  }, [location.pathname]);

  // ... (giữ nguyên logic xử lý ngày tháng: today, maxDate, getWeekDates, ...)
  const today = new Date();
  today.setHours(0, 0, 0);
  const maxDate = new Date(today);
  maxDate.setDate(today.getDate() + 13); // 2 tuần (14 ngày, tính cả hôm nay)

  const getWeekDates = () => {
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() + weekOffset * 7);
    if (startOfWeek < today) startOfWeek.setTime(today.getTime());
    if (startOfWeek > maxDate) {
      startOfWeek.setTime(maxDate.getTime());
      startOfWeek.setDate(maxDate.getDate() - 6);
      if (startOfWeek < today) startOfWeek.setTime(today.getTime());
    }
    return Array.from({ length: 7 })
      .map((_, i) => {
        const date = new Date(startOfWeek);
        date.setDate(startOfWeek.getDate() + i);
        return date > maxDate ? null : date;
      })
      .filter(Boolean) as Date[];
  };

  const weekDates = getWeekDates();
  const canGoPrev = weekDates[0].toDateString() !== today.toDateString();
  const canGoNext =
    weekDates[weekDates.length - 1].toDateString() !== maxDate.toDateString();

  // Giao diện khi đang tải
  if (isLoading) {
    return (
      <div className="bg-[var(--color-background)] text-[var(--color-textPrimary)] min-h-screen flex items-center justify-center">
        <div className="text-center px-4">
          <div className="w-12 h-12 border-4 border-[var(--color-primary)] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-sm sm:text-base">Loading movie details...</p>
        </div>
      </div>
    );
  }

  // Giao diện khi có lỗi hoặc không tìm thấy phim
  if (error || !movie) {
    return (
      <div className="bg-[var(--color-background)] text-[var(--color-textPrimary)] min-h-screen flex flex-col">
        <main className="pt-16 sm:pt-20 md:pt-24 flex-grow text-center">
          <div className="max-w-md mx-auto px-4">
            <h1 className="text-xl sm:text-2xl md:text-3xl font-bold mb-4 sm:mb-6">Movie Not Found</h1>
            <p className="text-[var(--color-textSecondary)] text-sm sm:text-base mb-4 sm:mb-6">
              {error || "Sorry, we couldn't find the movie."}
            </p>
            <button
              onClick={() => navigate("/")}
              className="px-4 sm:px-6 py-2 sm:py-3 bg-primary text-white rounded-lg text-sm sm:text-base hover:bg-primary/90 transition-colors"
            >
              Back to Home
            </button>
          </div>
        </main>
      </div>
    );
  }

  // Giao diện chính khi đã có dữ liệu phim
  return (
    <div className="bg-[var(--color-background)] text-[var(--color-textPrimary)] min-h-screen flex flex-col">
      <main className="flex-grow">
        <section className="pt-16 sm:pt-20 md:pt-24 pb-8 sm:pb-10 md:pb-12">
          <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
              {/* Poster */}
              <div className="lg:col-span-1">
                <img
                  src={movie.poster}
                  alt={movie.title}
                  className="w-full max-w-sm sm:max-w-md lg:max-w-full h-auto rounded-lg shadow-md mx-auto"
                />
              </div>

            {/* Movie Info */}
            <div className="lg:col-span-2">
              <h1 className="text-xl sm:text-2xl md:text-3xl font-bold mb-3 sm:mb-4 text-center lg:text-left">
                {movie.title} ({movie.year})
              </h1>
              <p className="text-xs sm:text-sm text-[var(--color-textSecondary)] mb-3 sm:mb-4 text-center lg:text-left">
                <strong>Genre:</strong> {genres ? genres : <span style={{color:'#f97316'}}>No genre information</span>}
              </p>
              {/* Thanh chọn thứ/ngày trong tuần (đưa lên trên) */}
              <div className="flex items-center gap-1.5 sm:gap-2 mb-4 sm:mb-6 overflow-x-auto pb-2">
                {canGoPrev && (
                  <button
                    className="text-sm sm:text-base md:text-lg px-2 py-1 hover:bg-muted rounded-full border flex-shrink-0 min-w-[36px] h-[36px] flex items-center justify-center"
                    onClick={() => setWeekOffset((prev) => prev - 1)}
                  >
                    ◀
                  </button>
                )}
                {weekDates.map((date) => {
                  const isSelected =
                    date.toDateString() === selectedDate?.toDateString();
                  return (
                    <div
                      key={date.toDateString()}
                      onClick={() => setSelectedDate(date)}
                      className={`flex-shrink-0 w-12 sm:w-14 md:w-16 p-1 sm:p-1.5 text-center border rounded-lg cursor-pointer transition ${
                        isSelected
                          ? "bg-primary text-white"
                          : "border-[var(--color-border)] hover:bg-[var(--color-muted)]"
                      }`}
                      style={{ fontWeight: 400, userSelect: "none" }}
                    >
                      <div className="font-semibold text-xs sm:text-sm">
                        {weekdays[date.getDay()]}
                      </div>
                      <div className="text-xs sm:text-sm">
                        {date.getDate()}/{date.getMonth() + 1}
                      </div>
                    </div>
                  );
                })}
                {canGoNext && (
                  <button
                    className="text-sm sm:text-base md:text-lg px-2 py-1 hover:bg-muted rounded-full border flex-shrink-0 min-w-[36px] h-[36px] flex items-center justify-center"
                    onClick={() => setWeekOffset((prev) => prev + 1)}
                  >
                    ▶
                  </button>
                )}
              </div>
              {/* Mô tả phim */}
              <p className="text-sm sm:text-base mb-4 sm:mb-6 text-center lg:text-left leading-relaxed">
                {(movie.content || "").replace(/["\\]/g, "")}
              </p>
              {/* Giờ suất chiếu phim */}
              <div className="mb-6 flex flex-wrap gap-2 sm:gap-3 justify-center lg:justify-start">
                {showtimesLoading ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-[var(--color-primary)] border-t-transparent rounded-full animate-spin"></div>
                    <span className="text-sm sm:text-base">Loading showtimes...</span>
                  </div>
                ) : showtimesError ? (
                  <span className="text-red-500 text-sm sm:text-base">{showtimesError}</span>
                ) : showtimes.length === 0 ? (
                  <span className="text-sm sm:text-base">No showtimes available for this date.</span>
                ) : (
                  showtimes.map((showtime, idx) => {
                    const showtimeDate = new Date(showtime.startTime);
                    // Sử dụng currentTime state thay vì tạo new Date() mới
                    const isPast = showtimeDate < currentTime;

                    const handleShowtimeClick = () => {
                      // Kiểm tra thời gian real-time khi người dùng click
                      const nowRealTime = new Date();
                      const isExpiredNow = showtimeDate < nowRealTime;
                      
                      if (isExpiredNow) {
                        // Hiển thị toast error giống như Login
                        toast.error("This showtime has expired. Please select another showtime.", { 
                          autoClose: 3000,
                          position: "top-right"
                        });
                        // Reload trang sau 3.5 giây để cập nhật trạng thái showtimes
                        // KHÔNG cập nhật currentTime ngay để tránh filter ra các suất chiếu
                        setTimeout(() => {
                          window.location.reload();
                        }, 3500);
                        return;
                      }

                      // Nếu chưa hết hạn, tiếp tục flow bình thường
                      // Sử dụng originalId đã lưu hoặc fallback
                      const showtimeId = showtime.originalId || showtime.movieShowtimeId || showtime.id.split('-')[0];
                      const bookingUrl = `/booking/${id}/${showtimeId}`;
                      if (isLoggedIn) {
                        navigate(bookingUrl);
                      } else {
                        navigate(
                          `/login?redirect=${encodeURIComponent(bookingUrl)}`
                        );
                      }
                    };

                    return (
                      <button
                        key={`${showtime.movieShowtimeId || showtime.id}-${showtime.startTime}-${idx}`}
                        onClick={handleShowtimeClick}
                        className={`px-3 sm:px-4 py-2 sm:py-2.5 border-2 rounded-lg text-xs sm:text-sm transition-all duration-200 min-w-[60px] sm:min-w-[70px] ${
                          isPast
                            ? "bg-gray-300 text-gray-500 border-gray-300 cursor-not-allowed opacity-60"
                            : "border-[var(--color-primary)] hover:bg-[var(--color-primary)] hover:text-white"
                        } `}
                        style={{ fontWeight: 400 }}
                        disabled={isPast}
                        onMouseEnter={(e) => {
                          if (isPast) return;
                          e.currentTarget.style.backgroundColor = "#f97316";
                          e.currentTarget.style.color = "white";
                          e.currentTarget.style.borderColor = "#f97316";
                        }}
                        onMouseLeave={(e) => {
                          if (isPast) return;
                          e.currentTarget.style.backgroundColor = "transparent";
                          e.currentTarget.style.color = "";
                          e.currentTarget.style.borderColor =
                            "var(--color-primary)";
                        }}
                      >
                        {new Date(showtime.startTime).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          </div>
          </div>
        </section>
      </main>
      
      {/* ToastContainer để hiển thị toast notifications */}
      <ToastContainer />
    </div>
  );
};

export default MovieDetail;

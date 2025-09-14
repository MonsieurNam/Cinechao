/* eslint-disable @typescript-eslint/no-explicit-any */
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import type { TransformedMovie } from "../../../../../services/movie/movieApi";
import type { Showtime } from "../../../../../services/showtime";
import { getMoviesWithShowtimesByDate } from "../../../../../services/showtime/movieShowtimeUtils";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const ShowTimePage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [weekOffset, setWeekOffset] = useState(0);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [moviesWithShowtimes, setMoviesWithShowtimes] = useState<
    Array<TransformedMovie & { showtimes: Showtime[] }>
  >([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(
    () => localStorage.getItem("isLoggedIn") === "true"
  );

  // State để lưu genres động lấy từ API /api/movies/{id}
  const [genresById, setGenresById] = useState<{ [id: string]: string }>({});
  // State để track thời gian hiện tại để cập nhật real-time
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const handleStorage = () => {
      setIsLoggedIn(localStorage.getItem("isLoggedIn") === "true");
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  // Effect để cập nhật thời gian hiện tại mỗi 30 giây
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 30000); // Cập nhật mỗi 30 giây

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    setIsLoggedIn(localStorage.getItem("isLoggedIn") === "true");
  }, [location.pathname]);

  const today = new Date();
  today.setHours(0, 0, 0, 0);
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

  // Ensure selectedDate is set to today on first mount
  useEffect(() => {
    if (!selectedDate) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      setSelectedDate(today);
    }
  }, [selectedDate]);

  // Fetch movies with showtimes for selected date
  useEffect(() => {
    if (!selectedDate) return;
    let cancelled = false;
    setIsLoading(true);
    setError(null);
    // Sử dụng ngày local thay vì toISOString để tránh lệch timezone
    const selectedDateStr = selectedDate.toLocaleDateString("en-CA");
    getMoviesWithShowtimesByDate(selectedDateStr)
      .then((data) => {
        if (!cancelled) {
          // Debug: Log data để kiểm tra duplicate
          console.log("Movies with showtimes:", data);
          data.forEach(movie => {
            if (movie.showtimes.length > 1) {
              console.log(`Movie ${movie.title} showtimes:`, movie.showtimes);
            }
          });
          setMoviesWithShowtimes(data);
        }
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || "Lỗi tải dữ liệu");
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedDate, weekOffset]);

  // Khi danh sách phim thay đổi, tự động gọi API lấy genres động cho tất cả phim có suất chiếu
  useEffect(() => {
    const idsToFetch = moviesWithShowtimes
      .filter((m) => m.showtimes.length > 0 && !genresById[m.id])
      .map((m) => m.id);
    if (idsToFetch.length === 0) return;
    idsToFetch.forEach((id) => {
      fetchGenresForMovie(id);
    });
    // eslint-disable-next-line
  }, [moviesWithShowtimes]);

  useEffect(() => {
    // Always reset scroll to top instantly when ShowTimePage is mounted
    window.scrollTo(0, 0);
  }, []);

  // Hàm gọi API lấy genres động khi hover vào poster hoặc khi render
  const fetchGenresForMovie = async (id: string) => {
    if (genresById[id]) return; // Đã có thì không gọi lại
    try {
      const res = await import("../../../../../services/movie/movieApi").then(
        (m) => m.movieApi.getMovieById(id)
      );
      if (res && res.success && res.data && Array.isArray(res.data.genres)) {
        const genreStr = res.data.genres
          .map((g: any) => g.genresName)
          .join(", ");
        setGenresById((prev) => ({ ...prev, [id]: genreStr }));
      }
    } catch {
      /* empty */
    }
  };

  return (
    <div className="bg-[var(--color-background)] text-[var(--color-textPrimary)] min-h-screen flex flex-col">
      <main className="pt-16 sm:pt-20 md:pt-24 flex-grow">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-6">
          <motion.h1
            className="text-xl sm:text-2xl md:text-3xl font-bold mb-4 sm:mb-6 md:mb-8"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
          >
            Now Showing
          </motion.h1>
        {/* Time Selector */}
        <motion.div
          className="flex items-center gap-2 sm:gap-3 md:gap-4 mb-6 sm:mb-8 overflow-x-auto pb-2"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
        >
          {canGoPrev && (
            <motion.button
              className="text-base sm:text-lg px-2 py-1 hover:bg-muted rounded-full border flex-shrink-0 min-w-[40px] h-[40px] flex items-center justify-center"
              onClick={() => setWeekOffset((prev) => prev - 1)}
              whileTap={{ scale: 0.9 }}
              whileHover={{ scale: 1.1 }}
            >
              ◀
            </motion.button>
          )}
          {weekDates.map((date, idx) => {
            const isSelected =
              date.toDateString() === selectedDate?.toDateString();
            return (
              <motion.div
                key={date.toDateString()}
                onClick={() => setSelectedDate(date)}
                className={`flex-shrink-0 w-16 sm:w-20 md:w-24 p-1.5 sm:p-2 text-center border rounded-lg cursor-pointer transition ${
                  isSelected
                    ? "bg-primary text-white"
                    : "border-[var(--color-border)] hover:bg-[var(--color-muted)]"
                }`}
                style={{ fontWeight: 400, userSelect: "none" }}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.4,
                  delay: idx * 0.05,
                  ease: "easeOut",
                }}
              >
                <div className="font-semibold text-xs sm:text-sm">{weekdays[date.getDay()]}</div>
                <div className="text-xs sm:text-sm">
                  {date.getDate()}/{date.getMonth() + 1}
                </div>
              </motion.div>
            );
          })}
          {canGoNext && (
            <motion.button
              className="text-base sm:text-lg px-2 py-1 hover:bg-muted rounded-full border flex-shrink-0 min-w-[40px] h-[40px] flex items-center justify-center"
              onClick={() => setWeekOffset((prev) => prev + 1)}
              whileTap={{ scale: 0.9 }}
              whileHover={{ scale: 1.1 }}
            >
              ▶
            </motion.button>
          )}
        </motion.div>
        {/* Movie List */}
        {isLoading ? (
          <div className="flex justify-center items-center py-10">
            <div className="w-12 h-12 border-4 border-[var(--color-primary)] border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : error ? (
          <div className="flex justify-center items-center py-10 text-red-600">
            <div>
              <h2 className="text-xl font-bold mb-2">Lỗi tải phim</h2>
              <p>{error}</p>
            </div>
          </div>
        ) : (
          <motion.div
            className="space-y-6 sm:space-y-8 md:space-y-12"
            initial="hidden"
            animate="visible"
            variants={{
              hidden: {},
              visible: {
                transition: {
                  staggerChildren: 0.13,
                  delayChildren: 0.1,
                },
              },
            }}
          >
            {moviesWithShowtimes
              .filter((movie) => movie.showtimes.length > 0)
              .map((movie, idx) => (
                <motion.div
                  key={movie.id}
                  className="relative bg-[var(--color-card)] p-3 sm:p-4 md:p-6 rounded-xl shadow-md flex flex-col sm:flex-row gap-3 sm:gap-4 md:gap-6"
                  initial={{ opacity: 0, y: 40 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    duration: 0.7,
                    delay: idx * 0.08,
                    ease: "easeOut",
                  }}
                >
                  {/* Poster */}
                  <motion.div
                    className="group relative"
                    initial={{ opacity: 0, x: -30 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{
                      duration: 0.6,
                      delay: 0.1 + idx * 0.08,
                      ease: "easeOut",
                    }}
                    onMouseEnter={() => fetchGenresForMovie(movie.id)}
                  >
                    <img
                      src={movie.poster}
                      alt={movie.title}
                      className="w-28 sm:w-32 md:w-40 h-auto rounded-md object-cover cursor-pointer transition-transform duration-700 group-hover:scale-105 group-hover:-translate-y-1 group-hover:shadow-xl hover:opacity-80 mx-auto sm:mx-0"
                      onClick={() => navigate(`/movie-detail/${movie.id}`)}
                    />
                  </motion.div>
                  {/* Info */}
                  <motion.div
                    className="flex-1"
                    initial={{ opacity: 0, x: 30 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{
                      duration: 0.6,
                      delay: 0.18 + idx * 0.08,
                      ease: "easeOut",
                    }}
                  >
                    <h2 className="text-lg sm:text-xl md:text-2xl font-bold mb-2 text-center sm:text-left">{movie.title}</h2>
                    <p className="mb-3 sm:mb-4 text-xs sm:text-sm text-center sm:text-left">
                      <strong>Genre:</strong>{" "}
                      {genresById[movie.id] || movie.genre}
                    </p>
                    <p className="text-xs sm:text-sm text-[var(--color-textSecondary)] mb-2 sm:mb-3 text-center sm:text-left">
                      {selectedDate?.toLocaleDateString("en-US", {
                        weekday: "long",
                        month: "long",
                        day: "numeric",
                      })}
                    </p>
                    {/* Showtimes */}
                    <div className="flex gap-2 sm:gap-3 flex-wrap justify-center sm:justify-start">
                      {movie.showtimes.length === 0 ? (
                        <span>No showtimes available for this date.</span>
                      ) : (
                        // Filter duplicate showtimes based on startTime and id
                        movie.showtimes
                          .filter((showtime, index, self) => 
                            index === self.findIndex(s => 
                              s.startTime === showtime.startTime && 
                              (s.id === showtime.id || s.movieShowtimeId === showtime.movieShowtimeId)
                            )
                          )
                          .map((showtime, idx) => {
                          const time = new Date(
                            showtime.startTime
                          ).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          });
                          const showtimeDate = new Date(showtime.startTime);
                          // Sử dụng currentTime state thay vì tạo new Date() mới
                          const isPast = showtimeDate < currentTime;

                          const handleShowtimeClick = () => {
                            // Kiểm tra thời gian real-time khi người dùng click
                            const nowRealTime = new Date();
                            const isExpiredNow = showtimeDate < nowRealTime;
                            
                            if (isExpiredNow) {
                              // Hiển thị toast error
                              toast.error("This showtime has expired. Please select another showtime.", { 
                                autoClose: 1500,
                                position: "top-right"
                              });
                              // Reload trang sau 3.5 giây để cập nhật trạng thái showtimes
                              // UI giữ nguyên trạng thái hiện tại cho đến khi reload
                              setTimeout(() => {
                                window.location.reload();
                              }, 3500);
                              return;
                            }

                            // Nếu chưa hết hạn, tiếp tục flow bình thường
                            const showtimeId = showtime.movieShowtimeId || showtime.id;
                            const bookingUrl = `/booking/${movie.id}/${showtimeId}`;
                            if (isLoggedIn) {
                              navigate(bookingUrl);
                            } else {
                              navigate(
                                `/login?redirect=${encodeURIComponent(bookingUrl)}`
                              );
                            }
                          };

                          return (
                            <motion.button
                              key={`${movie.id}-${showtime.movieShowtimeId || showtime.id}-${showtime.startTime}-${idx}`}
                              className={`px-3 sm:px-4 py-2 sm:py-2 border-2 rounded-lg text-xs sm:text-sm transition-all duration-200 hover:text-white min-w-[60px] sm:min-w-[70px] ${
                                isPast
                                  ? "bg-gray-300 text-gray-500 border-gray-300 cursor-not-allowed opacity-60"
                                  : "border-[var(--color-primary)]"
                              }`}
                              whileTap={{ scale: isPast ? 1 : 0.93 }}
                              whileHover={{ scale: isPast ? 1 : 1.08 }}
                              disabled={isPast}
                              onClick={handleShowtimeClick}
                              onMouseEnter={(e) => {
                                if (isPast) return;
                                e.currentTarget.style.backgroundColor =
                                  "#f97316";
                                e.currentTarget.style.color = "white";
                                e.currentTarget.style.borderColor = "#f97316";
                              }}
                              onMouseLeave={(e) => {
                                if (isPast) return;
                                e.currentTarget.style.backgroundColor =
                                  "transparent";
                                e.currentTarget.style.color = "";
                                e.currentTarget.style.borderColor =
                                  "var(--color-primary)";
                              }}
                            >
                              {time}
                            </motion.button>
                          );
                        })
                      )}
                    </div>
                  </motion.div>
                </motion.div>
              ))}
            {/* Nếu không có phim nào có suất chiếu ngày này */}
            {moviesWithShowtimes.filter((movie) => movie.showtimes.length > 0)
              .length === 0 && (
              <motion.div
                className="text-center text-lg py-10"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.7, ease: "easeOut" }}
              >
                No movies with showtimes for this date.
              </motion.div>
            )}
          </motion.div>
        )}
        </div>
      </main>
      
      {/* ToastContainer để hiển thị toast notifications */}
      <ToastContainer />
    </div>
  );
};

export default ShowTimePage;

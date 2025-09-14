import { useState, useEffect, useMemo } from "react";
import { FiPlay, FiX } from "react-icons/fi";
import { useNavigate, useLocation } from "react-router-dom";
import { movieApi } from "../../../../../services/movie/movieApi";
import type { TransformedMovie } from "../../../../../services/movie/movieApi";
import { classifyMoviesByDate } from "../../../../../utils/movieUtils";
import { motion, AnimatePresence } from "framer-motion";

export const MovieList = () => {
  const [activeTab, setActiveTab] = useState<"now" | "coming">("now");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [trailerUrl, setTrailerUrl] = useState("");
  const [allMovies, setAllMovies] = useState<TransformedMovie[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(() => localStorage.getItem("isLoggedIn") === "true");
  const navigate = useNavigate();
  const location = useLocation();

  // Fetch all movies and cache, classify with useMemo for performance
  useEffect(() => {
    setIsLoading(true);
    setFetchError(null);
    movieApi
      .getAllMovies()
      .then((movies) => {
        setAllMovies(movies);
        setIsLoading(false);
      })
      .catch((err) => {
        setFetchError(err.message || "Lỗi không xác định");
        setIsLoading(false);
      });
  }, []);

  // Phân loại phim bằng useMemo để tối ưu hiệu năng
  const { nowPlaying, comingSoon } = useMemo(() => classifyMoviesByDate(allMovies), [allMovies]);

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

  // Always reset scroll to top instantly when MovieList is mounted
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Chọn movies theo tab động
  const movies: TransformedMovie[] = activeTab === "now" ? nowPlaying : comingSoon;

  const handleOpenDetails = (movie: TransformedMovie) => {
    navigate(`/movie-detail/${movie.id}`);
  };

  // Chuyển đổi URL trailer sang dạng nhúng (embed) nếu là YouTube
  function toEmbedUrl(url: string): string {
    if (!url) return "";
    const ytMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]{11})/);
    if (ytMatch) {
      return `https://www.youtube.com/embed/${ytMatch[1]}`;
    }
    return url;
  }

  const handlePlayTrailer = (trailer: string) => {
    setTrailerUrl(toEmbedUrl(trailer));
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setTrailerUrl("");
  };

  return (
    <div className="bg-[var(--color-background)] text-[var(--color-textPrimary)] min-h-screen flex flex-col">
      <main className="flex-grow">
        <section className="py-8 sm:py-10 md:py-12 max-w-7xl mx-auto px-3 sm:px-4 md:px-6">
          <motion.h1
            className="text-xl sm:text-2xl md:text-3xl font-bold mb-4 sm:mb-5 md:mb-6 border-b border-[var(--color-border)] pb-2 sm:pb-3 text-center"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
          >
            Movies at Showcase
          </motion.h1>
          <motion.div
            className="flex justify-center space-x-3 sm:space-x-4 text-base sm:text-lg font-medium mb-6 sm:mb-8 md:mb-10"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
          >
            <motion.button
              className={`pb-1 border-b-2 transition-all text-sm sm:text-base ${
                activeTab === "now"
                  ? "border-[var(--color-primary)] text-[var(--color-primary)]"
                  : "border-transparent text-[var(--color-textSecondary)] hover:text-[var(--color-textPrimary)]"
              }`}
              onClick={() => setActiveTab("now")}
              whileTap={{ scale: 0.93 }}
              whileHover={{ scale: 1.08 }}
            >
              Now Showing
            </motion.button>
            <span className="text-[var(--color-textSecondary)] text-sm sm:text-base">|</span>
            <motion.button
              className={`pb-1 border-b-2 transition-all text-sm sm:text-base ${
                activeTab === "coming"
                  ? "border-[var(--color-primary)] text-[var(--color-primary)]"
                  : "border-transparent text-[var(--color-textSecondary)] hover:text-[var(--color-textPrimary)]"
              }`}
              onClick={() => setActiveTab("coming")}
              whileTap={{ scale: 0.93 }}
              whileHover={{ scale: 1.08 }}
            >
              Coming Soon
            </motion.button>
          </motion.div>
          {isLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4 md:gap-5 lg:gap-7">
              {Array.from({ length: 8 }).map((_, idx) => (
                <div key={idx} className="aspect-[2/3] rounded-lg sm:rounded-xl md:rounded-2xl overflow-hidden shadow-lg sm:shadow-xl bg-white/10 border border-white/20 animate-pulse">
                  <div className="w-full h-full flex flex-col justify-end">
                    <div className="h-2/3 bg-gray-300/30" />
                    <div className="h-4 sm:h-5 md:h-6 bg-gray-300/40 mt-2 sm:mt-3 mx-2 sm:mx-3 rounded" />
                    <div className="h-3 sm:h-4 bg-gray-300/30 mt-1 sm:mt-2 mx-2 sm:mx-3 rounded" />
                    <div className="h-6 sm:h-7 md:h-8 bg-gray-300/40 mt-2 sm:mt-3 md:mt-4 mx-2 sm:mx-3 mb-2 sm:mb-3 rounded" />
                  </div>
                </div>
              ))}
            </div>
          ) : fetchError ? (
            <div className="flex justify-center items-center py-10 text-red-600">
              <div>
                <h2 className="text-xl font-bold mb-2">Lỗi tải phim</h2>
                <p>{fetchError}</p>
              </div>
            </div>
          ) : (
            <motion.div
              className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4 md:gap-5 lg:gap-7"
              initial="hidden"
              animate="visible"
              variants={{
                hidden: {},
                visible: {
                  transition: {
                    staggerChildren: 0.07,
                    delayChildren: 0.05,
                  },
                },
              }}
            >
              {movies.map((movie: TransformedMovie, idx: number) => (
                <motion.div
                  key={movie.id}
                  className="group relative cursor-pointer select-none"
                  initial={{ opacity: 0, y: 40 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: false, amount: 0.18 }}
                  transition={{ duration: 0.55, delay: idx * 0.03, ease: 'easeOut' }}
                  whileHover={{
                    scale: 1.045,
                    boxShadow: '0 8px 32px 0 rgba(34, 197, 94, 0.18)',
                    rotateX: 6,
                    rotateY: -6,
                  }}
                  style={{ perspective: 800 }}
                  onClick={() => handleOpenDetails(movie)}
                >
                  <div className="aspect-[2/3] rounded-lg sm:rounded-xl md:rounded-2xl overflow-hidden shadow-lg sm:shadow-xl bg-white/10 backdrop-blur-md border border-white/20 group-hover:border-orange-400 group-hover:shadow-orange-200/40 transition-all duration-300 relative">
                    {/* Play button always visible, top right, orange */}
                    <motion.button
                      className="absolute top-1 right-1 sm:top-2 sm:right-2 bg-orange-500/90 hover:bg-orange-600 text-white rounded-full p-1.5 sm:p-2 shadow-lg hover:scale-110 transition-all duration-300 z-20"
                      onClick={e => {
                        e.stopPropagation();
                        handlePlayTrailer(movie.trailer);
                      }}
                      whileTap={{ scale: 0.93 }}
                      whileHover={{ scale: 1.13 }}
                    >
                      <FiPlay size={14} className="sm:hidden" />
                      <FiPlay size={18} className="hidden sm:block" />
                    </motion.button>
                    <img
                      src={movie.poster}
                      alt={movie.title}
                      className="w-full h-full object-cover transition-all duration-500"
                    />
                    {/* Overlay info: ẩn genres và năm */}
                    <motion.div
                      className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent px-2 sm:px-3 pb-3 sm:pb-4 pt-6 sm:pt-8 flex flex-col items-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10"
                    >
                      <h3 className="text-sm sm:text-base md:text-lg font-semibold text-white mb-4 sm:mb-6 text-center drop-shadow-lg line-clamp-2">
                        {movie.title}
                      </h3>
                      {/* genres và năm đã bị ẩn */}
                    </motion.div>
                    {/* Buy Ticket button: Now Showing = cam, Coming Soon = xám đậm disabled */}
                    {activeTab === 'now' ? (
                      <motion.button
                        className="absolute left-0 right-0 bottom-0 mx-auto mb-0 w-full px-0 py-1.5 sm:py-2 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white text-xs sm:text-sm font-semibold rounded-b-lg sm:rounded-b-xl md:rounded-b-2xl shadow-lg transition-all duration-300 opacity-0 group-hover:opacity-100 group-hover:translate-y-0 translate-y-2 z-20 focus:outline-none focus:ring-2 focus:ring-orange-300"
                        onClick={e => {
                          e.stopPropagation();
                          navigate(`/movie-detail/${movie.id}`);
                        }}
                        whileTap={{ scale: 0.97 }}
                        whileHover={{ scale: 1.01, boxShadow: '0 0 16px 2px #fb923c88' }}
                      >
                        Buy Ticket
                      </motion.button>
                    ) : (
                      <button
                        className="absolute left-0 right-0 bottom-0 mx-auto mb-0 w-full px-0 py-1.5 sm:py-2 bg-gray-700 text-white text-xs sm:text-sm font-semibold rounded-b-lg sm:rounded-b-xl md:rounded-b-2xl shadow-lg opacity-90 cursor-not-allowed z-20"
                        disabled
                        style={{ pointerEvents: 'none' }}
                      >
                        Coming Soon
                      </button>
                    )}
                    {/* Glow border effect orange */}
                    <div className="pointer-events-none absolute inset-0 rounded-lg sm:rounded-xl md:rounded-2xl border-2 border-orange-400 opacity-0 group-hover:opacity-80 blur-[2.5px] transition-all duration-300 animate-pulse" />
                  </div>
                </motion.div>
              ))}
            </motion.div>
          )}
        </section>
        {/* Trailer Modal */}
        <AnimatePresence>
          {isModalOpen && (
            <motion.div
              className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <motion.div
                className="bg-[var(--color-background)] rounded-lg p-3 sm:p-4 max-w-4xl w-full mx-3 sm:mx-4 relative max-h-[90vh] overflow-hidden"
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                transition={{ duration: 0.3, ease: 'easeOut' }}
              >
                <motion.button
                  className="absolute top-2 right-2 text-white bg-red-500 rounded-full p-1.5 sm:p-2 hover:bg-red-600 transition-colors z-10"
                  onClick={closeModal}
                  whileTap={{ scale: 0.9 }}
                  whileHover={{ scale: 1.13 }}
                >
                  <FiX size={16} className="sm:hidden" />
                  <FiX size={20} className="hidden sm:block" />
                </motion.button>
                <div className="aspect-w-16 aspect-h-9">
                  <iframe
                    className="w-full h-[250px] sm:h-[350px] md:h-[450px] rounded-lg"
                    src={trailerUrl}
                    title="Movie Trailer"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  ></iframe>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
};

export default MovieList;

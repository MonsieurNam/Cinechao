// MovieSearchResults.tsx

import { useState, useEffect } from "react";
import { FiPlay, FiX, FiFilm, FiArrowRight } from "react-icons/fi";
import { useNavigate, useSearchParams } from "react-router-dom";
import { searchApi } from "../../../../../services/search"; // Import
import type { TransformedSearchResult } from "../../../../../services/search/searchApi"; // Import
import { motion, AnimatePresence } from "framer-motion";

export const MovieSearchResults = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  
  // State sử dụng kiểu dữ liệu mới
  const [searchResults, setSearchResults] = useState<TransformedSearchResult[]>([]);
  const [recommendations, setRecommendations] = useState<TransformedSearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(true); // Bắt đầu với true để hiển thị skeleton
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [trailerUrl, setTrailerUrl] = useState("");

  const query = searchParams.get("q") || "";

  // useEffect để thực hiện tìm kiếm khi query thay đổi
  useEffect(() => {
    if (query.trim()) {
      performSearch(query);
    } else {
      // Nếu không có query trên URL, không cần làm gì, màn hình sẽ trống
      setIsLoading(false);
      setSearchResults([]);
      setRecommendations([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  // Luôn reset scroll lên đầu khi vào trang
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const performSearch = async (searchTerm: string) => {
    setIsLoading(true);
    setFetchError(null);

    try {
      const allMovies = await searchApi.searchMovies(searchTerm);
      
      const searchTermLower = searchTerm.toLowerCase();
      const exactMatches = allMovies.filter(movie => 
        movie.title.toLowerCase().includes(searchTermLower)
      );
      const recommendedMovies = allMovies.filter(movie => 
        !movie.title.toLowerCase().includes(searchTermLower)
      );
      
      setSearchResults(exactMatches);
      setRecommendations(recommendedMovies);
    } catch (err: any) {
      setFetchError(err.message || "Đã có lỗi xảy ra khi tìm kiếm");
      setSearchResults([]);
      setRecommendations([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenDetails = (movie: TransformedSearchResult) => {
    navigate(`/movie-detail/${movie.id}`);
  };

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


  // Reusable MovieGrid component
  const MovieGrid = ({ movies, title }: { movies: TransformedSearchResult[], title: string }) => (
    <motion.div className="mb-12">
      <motion.h2 
        className="text-2xl font-bold mb-6 text-[var(--color-textPrimary)] border-l-4 border-orange-500 pl-4"
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5 }}
      >
        {title}
      </motion.h2>
      <motion.div
        className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-7"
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
        {movies.map((movie: TransformedSearchResult, idx: number) => (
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
            <div className="aspect-[2/3] rounded-2xl overflow-hidden shadow-xl bg-white/10 backdrop-blur-md border border-white/20 group-hover:border-orange-400 group-hover:shadow-orange-200/40 transition-all duration-300 relative">
              {/* Play button always visible, top right, orange */}
              <motion.button
                className="absolute top-2 right-2 bg-orange-500/90 hover:bg-orange-600 text-white rounded-full p-2 shadow-lg hover:scale-110 transition-all duration-300 z-20"
                onClick={e => {
                  e.stopPropagation();
                  handlePlayTrailer(movie.trailer);
                }}
                whileTap={{ scale: 0.93 }}
                whileHover={{ scale: 1.13 }}
              >
                <FiPlay size={18} />
              </motion.button>
              
              <img
                src={movie.poster}
                alt={movie.title}
                className="w-full h-full object-cover transition-all duration-500"
              />
              
              {/* Overlay info - Only movie title with proper spacing */}
              <motion.div
                className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent px-3 pb-4 pt-8 flex flex-col items-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10"
              >
                <h3 className="text-lg font-semibold text-white mb-6 text-center drop-shadow-lg line-clamp-2">
                  {movie.title}
                </h3>
              </motion.div>
              
              {/* Buy Ticket button */}
              <motion.button
                className="absolute left-0 right-0 bottom-0 mx-auto mb-0 w-full px-0 py-2 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white text-sm font-semibold rounded-b-2xl shadow-lg transition-all duration-300 opacity-0 group-hover:opacity-100 group-hover:translate-y-0 translate-y-2 z-20 focus:outline-none focus:ring-2 focus:ring-orange-300"
                onClick={e => {
                  e.stopPropagation();
                  navigate(`/movie-detail/${movie.id}`);
                }}
                whileTap={{ scale: 0.97 }}
                whileHover={{ scale: 1.01, boxShadow: '0 0 16px 2px #fb923c88' }}
              >
                Buy Ticket
              </motion.button>
              
              {/* Glow border effect orange */}
              <div className="pointer-events-none absolute inset-0 rounded-2xl border-2 border-orange-400 opacity-0 group-hover:opacity-80 blur-[2.5px] transition-all duration-300 animate-pulse" />
            </div>
          </motion.div>
        ))}
      </motion.div>
    </motion.div>
  );

  return (
    <div className="bg-[var(--color-background)] text-[var(--color-textPrimary)] min-h-screen flex flex-col">
      <main className="flex-grow">
        <section className="py-12 max-w-7xl mx-auto px-4 md:px-6">
          {/* Search Header */}
          <motion.div
            className="text-center mb-8"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
          >
            <h1 className="text-3xl font-bold mb-6 border-b border-[var(--color-border)] pb-3">
              Movie Search Results
            </h1>

            {/* Results Count */}
            {query && !isLoading && (
              <motion.p
                className="text-[var(--color-textSecondary)] text-lg"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
              >
                {searchResults.length > 0 || recommendations.length > 0 ? (
                  <>
                    {searchResults.length > 0 && `${searchResults.length} direct match${searchResults.length !== 1 ? 'es' : ''}`}
                    {searchResults.length > 0 && recommendations.length > 0 && ' and '}
                    {recommendations.length > 0 && `${recommendations.length} recommendation${recommendations.length !== 1 ? 's' : ''}`}
                    {` for "${query}"`}
                  </>
                ) : (
                  `No results found for "${query}"`
                )}
              </motion.p>
            )}
          </motion.div>

          {/* Loading State */}
          {isLoading && (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-7">
              {Array.from({ length: 8 }).map((_, idx) => (
                <div key={idx} className="aspect-[2/3] rounded-2xl overflow-hidden shadow-xl bg-white/10 border border-white/20 animate-pulse">
                  <div className="w-full h-full flex flex-col justify-end">
                    <div className="h-2/3 bg-gray-300/30" />
                    <div className="h-6 bg-gray-300/40 mt-3 mx-3 rounded" />
                    <div className="h-4 bg-gray-300/30 mt-2 mx-3 rounded" />
                    <div className="h-8 bg-gray-300/40 mt-4 mx-3 mb-3 rounded" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Error State */}
          {fetchError && (
            <motion.div
              className="flex justify-center items-center py-10 text-red-600"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <div className="text-center">
                <h2 className="text-xl font-bold mb-2">Search Error</h2>
                <p>{fetchError}</p>
              </div>
            </motion.div>
          )}

          {/* No Results */}
          {!isLoading && !fetchError && query && searchResults.length === 0 && recommendations.length === 0 && (
            <motion.div
              className="flex flex-col items-center justify-center py-16 text-center"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <div className="text-6xl mb-4">🎬</div>
              <h2 className="text-2xl font-bold mb-2 text-[var(--color-textPrimary)]">No movies found</h2>
              <p className="text-[var(--color-textSecondary)] mb-6 max-w-md">
                We couldn't find any movies matching your search. Try different keywords or browse our movie collection.
              </p>
              <motion.button
                onClick={() => navigate("/movie-list")}
                className="group flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
              >
                <FiFilm className="text-xl group-hover:animate-pulse" />
                <span>Browse All Movies</span>
                <FiArrowRight className="text-lg group-hover:translate-x-1 transition-transform duration-300" />
              </motion.button>
            </motion.div>
          )}

          {/* Search Results */}
          {!isLoading && !fetchError && (searchResults.length > 0 || recommendations.length > 0) && (
            <div>
              {/* Direct Search Results */}
              {searchResults.length > 0 && (
                <MovieGrid movies={searchResults} title="Search Results" />
              )}
              
              {/* Recommendations */}
              {recommendations.length > 0 && (
                <MovieGrid movies={recommendations} title="You Might Also Like" />
              )}
            </div>
          )}

          {/* Back to Browse Link */}
          {(searchResults.length > 0 || recommendations.length > 0) && (
            <motion.div
              className="text-center mt-12"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
            >
              <motion.button
                onClick={() => navigate("/movie-list")}
                className="group flex items-center gap-2 text-orange-500 hover:text-orange-600 font-semibold text-lg transition-colors duration-300"
                whileHover={{ scale: 1.05, y: -1 }}
                whileTap={{ scale: 0.95 }}
              >
                <FiFilm className="text-xl group-hover:animate-bounce" />
                <span className="border-b-2 border-transparent group-hover:border-orange-500 transition-all duration-300">
                  Browse All Movies
                </span>
                <FiArrowRight className="text-lg group-hover:translate-x-1 transition-transform duration-300" />
              </motion.button>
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
                className="bg-[var(--color-background)] rounded-lg p-4 max-w-4xl w-full relative"
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                transition={{ duration: 0.3, ease: 'easeOut' }}
              >
                <motion.button
                  className="absolute top-2 right-2 text-white bg-red-500 rounded-full p-2 hover:bg-red-600 transition-colors"
                  onClick={closeModal}
                  whileTap={{ scale: 0.9 }}
                  whileHover={{ scale: 1.13 }}
                >
                  <FiX size={20} />
                </motion.button>
                <div className="aspect-w-16 aspect-h-9">
                  <iframe
                    className="w-full h-[450px] rounded-lg"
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

export default MovieSearchResults;

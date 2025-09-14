import { useState, useEffect, useCallback } from "react";
import { FiPlay, FiTag } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import { movieApi } from "../../../../../services/movie/movieApi";
import { classifyMoviesByDate } from "../../../../../utils/movieUtils";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselPrevious,
  CarouselNext,
} from "@/components/ui/carousel";
import { AnimatePresence, motion } from "framer-motion";

function getRandomItems<T>(arr: T[], n: number): T[] {
  const shuffled = arr.slice().sort(() => 0.5 - Math.random());
  return shuffled.slice(0, n);
}

// Chuyển đổi URL trailer sang dạng nhúng (embed) nếu là YouTube
function toEmbedUrl(url: string): string {
  if (!url) return "";
  const ytMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]{11})/);
  if (ytMatch) {
    return `https://www.youtube.com/embed/${ytMatch[1]}`;
  }
  return url;
}

export const HeroBanner = () => {
  const [banners, setBanners] = useState<any[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [trailerUrl, setTrailerUrl] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    setLoading(true);
    movieApi
      .getAllMovies()
      .then(async (movies: any[]) => {
        const { nowPlaying } = classifyMoviesByDate(movies);
        // Show all nowPlaying movies in the banner carousel
        const bannersWithGenre = await Promise.all(
          nowPlaying.map(async (movie: any) => {
            try {
              const detail = await movieApi.getMovieById(movie.id);
              let genre = movie.genre;
              if (
                detail &&
                detail.success &&
                detail.data &&
                Array.isArray(detail.data.genres) &&
                detail.data.genres.length > 0
              ) {
                genre = detail.data.genres.map((g: any) => g.genresName).join(", ");
              }
              return { ...movie, genre };
            } catch {
              return movie;
            }
          })
        );
        setBanners(bannersWithGenre);
        setLoading(false);
      })
      .catch(() => {
        setError("Không thể tải banner phim");
        setLoading(false);
      });
  }, []);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleSetApi = useCallback((api: any) => {
    if (!api) return;
    api.on("select", () => setActiveIndex(api.selectedScrollSnap()));
  }, []);

  if (loading) {
    return (
      <section className="relative h-[38vw] min-h-[220px] max-h-[420px] w-full flex items-center justify-center bg-gray-200 rounded-xl shadow-lg mx-auto my-8">
        <p className="text-gray-500 text-lg">Đang tải banner phim...</p>
      </section>
    );
  }

  if (error || banners.length === 0) {
    return (
      <section className="relative h-[38vw] min-h-[220px] max-h-[420px] w-full flex items-center justify-center bg-gray-200 rounded-xl shadow-lg mx-auto my-8">
        <p className="text-gray-500 text-lg">{error || "No banner data available"}</p>
      </section>
    );
  }

  // Modal trailer
  const closeModal = () => {
    setIsModalOpen(false);
    setTrailerUrl("");
  };

  return (
    <div className="relative w-full max-w-6xl mx-auto overflow-hidden rounded-xl shadow-lg my-8" style={{ height: '38vw', minHeight: 220, maxHeight: 420 }}>
      <Carousel opts={{ loop: true }} setApi={handleSetApi} className="w-full h-full">
        <CarouselPrevious />
        <CarouselNext />
        <CarouselContent className="h-full">
          {banners.map((banner) => (
            <CarouselItem key={banner.id} className="flex flex-col">
              <div className="relative w-full h-[38vw] min-h-[220px] max-h-[420px]">
                <img
                  src={banner.banner || banner.poster}
                  alt={banner.title}
                  className="absolute inset-0 w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-background)] via-transparent to-transparent z-10" />
                <div className="absolute bottom-0 left-0 right-0 bg-orange-500 text-white z-20">
                  <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2 sm:py-5">
                    {/* Layout mobile: horizontal compact */}
                    <div className="flex sm:hidden items-center justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium opacity-90 truncate">
                          {banner.year} • {banner.genre}
                        </p>
                        <h1 className="text-sm font-bold leading-tight truncate">{banner.title}</h1>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <button
                          style={{ backgroundColor: "#ffffff", color: "#f97316" }}
                          className="px-3 py-1.5 rounded-full text-xs font-bold uppercase hover:bg-orange-100 hover:scale-105 transition-all duration-200 flex items-center gap-1"
                          aria-label="Get tickets"
                          onClick={() => navigate(`/movie-detail/${banner.id}`)}
                        >
                          <FiTag className="text-xs" />
                          <span>Tickets</span>
                        </button>
                        <button
                          className="p-2 rounded-full hover:bg-orange-600 transition-colors"
                          aria-label="Play trailer"
                          onClick={() => {
                            setTrailerUrl(toEmbedUrl(banner.trailer));
                            setIsModalOpen(true);
                          }}
                        >
                          <FiPlay className="text-base" />
                        </button>
                      </div>
                    </div>

                    {/* Layout tablet/desktop: horizontal refined */}
                    <div className="hidden sm:flex items-center justify-between">
                      <div className="flex-1 min-w-0 pr-4">
                        <p className="text-sm font-medium opacity-90 mb-0.5">
                          {banner.year} • {banner.genre}
                        </p>
                        <h1 className="text-lg md:text-xl lg:text-2xl font-bold leading-tight truncate">{banner.title}</h1>
                      </div>
                      <div className="flex items-center gap-3 flex-shrink-0">
                        <button
                          style={{ backgroundColor: "#ffffff", color: "#f97316" }}
                          className="px-5 py-2 md:px-6 md:py-2.5 rounded-full text-sm font-bold uppercase hover:bg-orange-100 hover:scale-105 transition-all duration-200 flex items-center gap-2"
                          aria-label="Get tickets"
                          onClick={() => navigate(`/movie-detail/${banner.id}`)}
                        >
                          <FiTag className="text-sm md:text-base" />
                          <span>Tickets</span>
                        </button>
                        <button
                          className="p-2.5 md:p-3 rounded-full hover:bg-orange-600 transition-colors"
                          aria-label="Play trailer"
                          onClick={() => {
                            setTrailerUrl(toEmbedUrl(banner.trailer));
                            setIsModalOpen(true);
                          }}
                        >
                          <FiPlay className="text-lg md:text-xl" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
                {/* Không còn đánh dấu hoặc số thứ tự trang */}
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>
      {/* Modal trailer */}
      <AnimatePresence>
        {isModalOpen && (
          <motion.div
            className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-2 sm:p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <motion.div
              className="bg-white dark:bg-[#232323] rounded-xl sm:rounded-2xl p-3 sm:p-6 max-w-5xl w-full relative shadow-2xl border border-[#ff9100]"
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.85, opacity: 0 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
            >
              <button
                className="absolute -top-2 -right-2 sm:-top-4 sm:-right-4 text-white bg-gradient-to-r from-red-500 to-red-600 rounded-full p-2 sm:p-3 hover:from-red-600 hover:to-red-700 transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-110 z-10"
                onClick={closeModal}
                aria-label="Close modal"
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4 sm:w-6 sm:h-6">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
              <div className="aspect-video rounded-lg sm:rounded-xl overflow-hidden shadow-inner">
                <iframe
                  className="w-full h-full"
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
    </div>
  );
};

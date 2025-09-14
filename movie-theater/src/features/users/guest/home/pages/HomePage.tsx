import { useState, useEffect, useRef } from "react";
import { FiChevronLeft, FiChevronRight, FiX, FiStar } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import { HeroBanner } from "../components/HeroBanner";
import { movieApi } from "../../../../../services/movie/movieApi";
import type { TransformedMovie } from "../../../../../services/movie/movieApi";
import { promotionApi, promotionUtils, type Promotion } from "../../../../../services/promotion/promotionApi";
import { motion, AnimatePresence } from "framer-motion";
import { classifyMoviesByDate } from '../../../../../utils/movieUtils';
import { ChatbotPopup } from "../components/ChatbotPopup";

// Custom hook for scrollY
function useScrollY() {
  const [scrollY, setScrollY] = useState(0);
  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);
  return scrollY;
}

// Chuyển đổi URL trailer sang dạng nhúng (embed) nếu là YouTube
function toEmbedUrl(url: string): string {
  if (!url) return "";
  // YouTube dạng watch?v=...
  const ytMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]{11})/);
  if (ytMatch) {
    return `https://www.youtube.com/embed/${ytMatch[1]}`;
  }
  // Vimeo hoặc các nền tảng khác có thể bổ sung ở đây
  return url; // Mặc định trả về url gốc nếu không nhận diện được
}

export const HomePage = () => {
  const navigate = useNavigate();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [trailerUrl, setTrailerUrl] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [nowPlaying, setNowPlaying] = useState<TransformedMovie[]>([]);
  const [comingSoon, setComingSoon] = useState<TransformedMovie[]>([]);
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [isNavigating, setIsNavigating] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const rippleRefs = useRef<{ [key: string]: HTMLSpanElement | null }>({});
  const scrollY = useScrollY();
  const posterRowNowRef = useRef<HTMLDivElement | null>(null);
  const posterRowSoonRef = useRef<HTMLDivElement | null>(null);
  const promotionRowRef = useRef<HTMLDivElement | null>(null);

  // State để lưu genres động lấy từ API /api/movies/{id}
  const [genresById, setGenresById] = useState<{ [id: string]: string }>({});

  // Simulate loading effect
  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 1000);
    return () => clearTimeout(timer);
  }, []);

  // Fetch movies from API
  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);
    
    // Fetch cả movies và promotions cùng lúc
    const fetchData = async () => {
      try {
        const [allMovies, allPromotions] = await Promise.all([
          movieApi.getAllMovies(),
          promotionApi.getAllPromotions()
        ]);
        
        if (!isMounted) return;
        
        // Phân loại phim động
        const { nowPlaying, comingSoon } = classifyMoviesByDate(allMovies);
        setNowPlaying(nowPlaying.slice(0, 8)); // lấy tối đa 8 poster
        setComingSoon(comingSoon.slice(0, 8));
        
        // Set promotions from API - chỉ lấy promotion còn hiệu lực và còn voucher
        const activePromotions = filterActivePromotions(allPromotions);
        setPromotions(activePromotions);
        
        setIsLoading(false);
      } catch (err: any) {
        if (!isMounted) return;
        setFetchError(err.message || "Lỗi không xác định");
        setIsLoading(false);
      }
    };
    
    fetchData();
    return () => { isMounted = false; };
  }, []);

  const handleMovieClick = (movieId: string) => {
    navigate(`/movie-detail/${movieId}`);
  };

  const handlePromotionClick = (promotionId: string) => {
    // Set loading state for visual feedback
    setIsNavigating(true);
    
    // Add a small delay for visual feedback, then navigate
    setTimeout(() => {
      navigate(`/promotion-details/${promotionId}`);
      setIsNavigating(false);
    }, 200);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setTrailerUrl("");
  };

  // Parallax effect for poster
  const handlePosterMouseMove = (e: React.MouseEvent<HTMLDivElement, MouseEvent>, id: string) => {
    const card = document.getElementById(`poster-card-${id}`);
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const moveX = ((x / rect.width) - 0.5) * 16;
    const moveY = ((y / rect.height) - 0.5) * 16;
    card.style.transform = `scale(1.09) translate(${moveX}px, ${moveY}px)`;
    card.style.boxShadow = `0 8px 48px 0 #ff910088, 0 2px 16px 0 #fff8, 0 0 32px 8px #ff910055`;
  };
  const handlePosterMouseLeave = (id: string) => {
    const card = document.getElementById(`poster-card-${id}`);
    if (!card) return;
    card.style.transform = "scale(1) translate(0,0)";
    card.style.boxShadow = "0 4px 32px 0 #ff910022, 0 1.5px 8px 0 #fff8";
  };

  // Sửa lại hàm handlePosterClick để nhận đúng id element
  const handlePosterClick = (
    e: React.MouseEvent<HTMLDivElement, MouseEvent>,
    cardId: string,
    onClick: () => void
  ) => {
    // Ripple effect
    const card = document.getElementById(cardId);
    if (!card) return;
    let ripple = rippleRefs.current[cardId];
    if (!ripple) {
      ripple = document.createElement('span');
      ripple.className = 'ripple-effect';
      card.appendChild(ripple);
      rippleRefs.current[cardId] = ripple;
    }
    ripple.classList.remove('show');
    const rect = card.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    ripple.style.width = ripple.style.height = size + 'px';
    ripple.style.left = (e.clientX - rect.left - size / 2) + 'px';
    ripple.style.top = (e.clientY - rect.top - size / 2) + 'px';
    setTimeout(() => ripple && ripple.classList.add('show'), 10);
    setTimeout(() => ripple && ripple.classList.remove('show'), 500);
    onClick();
  };

  const handlePosterDoubleClick = (id: string) => {
    const card = document.getElementById(`poster-card-nowshowing-${id}`) || document.getElementById(`poster-card-${id}`);
    if (!card) return;
    card.classList.add('shake');
    setTimeout(() => card.classList.remove('shake'), 500);
  };

  // Animation variants for staggered reveal
  const sectionVariants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: 0.12,
        delayChildren: 0.1,
      },
    },
  };
  const titleVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.7 } },
  };
  const posterVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, boxShadow: '0 8px 32px 0 #0002, 0 2px 16px 0 #fff8', transition: { duration: 0.5 } },
  };

  // --- Carousel logic for poster row ---
  const posterWidth = 290; // width + gap (min-w + gap)
  const promotionWidth = 380; // width + gap for promotions
  const autoScrollInterval = 3500; // tăng thời gian scroll sang kế tiếp lên 3.5s
  const enableNowCarousel = nowPlaying.length > 4;
  const enableSoonCarousel = comingSoon.length > 4;
  const enablePromotionCarousel = promotions.length > 3;
  const nowShowingCount = Math.min(nowPlaying.length, 8);
  const nowShowingIndex = useRef(0);
  const nowScrollDirRef = useRef<'right'|'left'>('right');
  const autoScrollNow = useRef<NodeJS.Timeout | null>(null);
  const scrollNowTo = (idx: number) => {
    const row = posterRowNowRef.current;
    if (!row) return;
    row.scrollTo({ left: idx * posterWidth, behavior: 'smooth' });
  };
  const handleNowPrev = () => {
    nowShowingIndex.current = Math.max(0, nowShowingIndex.current - 1);
    nowScrollDirRef.current = 'left';
    scrollNowTo(nowShowingIndex.current);
  };
  const handleNowNext = () => {
    nowShowingIndex.current = Math.min(nowShowingCount - 1, nowShowingIndex.current + 1);
    nowScrollDirRef.current = 'right';
    scrollNowTo(nowShowingIndex.current);
  };
  useEffect(() => {
    if (!enableNowCarousel) return;
    const row = posterRowNowRef.current;
    if (!row) return;
    let isHover = false;
    const handleMouseEnter = () => { isHover = true; };
    const handleMouseLeave = () => { isHover = false; };
    row.addEventListener('mouseenter', handleMouseEnter);
    row.addEventListener('mouseleave', handleMouseLeave);
    autoScrollNow.current = setInterval(() => {
      if (isHover) return;
      if (nowScrollDirRef.current === 'right') {
        if (nowShowingIndex.current < nowShowingCount - 1) {
          nowShowingIndex.current++;
        } else {
          nowScrollDirRef.current = 'left';
          nowShowingIndex.current--;
        }
      } else {
        if (nowShowingIndex.current > 0) {
          nowShowingIndex.current--;
        } else {
          nowScrollDirRef.current = 'right';
          nowShowingIndex.current++;
        }
      }
      scrollNowTo(nowShowingIndex.current);
    }, autoScrollInterval);
    return () => {
      clearInterval(autoScrollNow.current!);
      row.removeEventListener('mouseenter', handleMouseEnter);
      row.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [enableNowCarousel, nowShowingCount]);

  // COMING SOON
  const comingSoonCount = comingSoon.length;
  const comingSoonIndex = useRef(0);
  const soonScrollDirRef = useRef<'right'|'left'>('right');
  const autoScrollSoon = useRef<NodeJS.Timeout | null>(null);
  const scrollSoonTo = (idx: number) => {
    const row = posterRowSoonRef.current;
    if (!row) return;
    row.scrollTo({ left: idx * posterWidth, behavior: 'smooth' });
  };
  const handleSoonPrev = () => {
    comingSoonIndex.current = Math.max(0, comingSoonIndex.current - 1);
    soonScrollDirRef.current = 'left';
    scrollSoonTo(comingSoonIndex.current);
  };
  const handleSoonNext = () => {
    comingSoonIndex.current = Math.min(comingSoonCount - 1, comingSoonIndex.current + 1);
    soonScrollDirRef.current = 'right';
    scrollSoonTo(comingSoonIndex.current);
  };
  useEffect(() => {
    if (!enableSoonCarousel) return;
    const row = posterRowSoonRef.current;
    if (!row) return;
    let isHover = false;
    const handleMouseEnter = () => { isHover = true; };
    const handleMouseLeave = () => { isHover = false; };
    row.addEventListener('mouseenter', handleMouseEnter);
    row.addEventListener('mouseleave', handleMouseLeave);
    autoScrollSoon.current = setInterval(() => {
      if (isHover) return;
      if (soonScrollDirRef.current === 'right') {
        if (comingSoonIndex.current < comingSoonCount - 1) {
          comingSoonIndex.current++;
        } else {
          soonScrollDirRef.current = 'left';
          comingSoonIndex.current--;
        }
      } else {
        if (comingSoonIndex.current > 0) {
          comingSoonIndex.current--;
        } else {
          soonScrollDirRef.current = 'right';
          comingSoonIndex.current++;
        }
      }
      scrollSoonTo(comingSoonIndex.current);
    }, autoScrollInterval);
    return () => {
      clearInterval(autoScrollSoon.current!);
      row.removeEventListener('mouseenter', handleMouseEnter);
      row.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [enableSoonCarousel, comingSoonCount]);

  // PROMOTIONS CAROUSEL
  const promotionCount = promotions.length;
  const promotionIndex = useRef(0);
  const promotionScrollDirRef = useRef<'right'|'left'>('right');
  const autoScrollPromotion = useRef<NodeJS.Timeout | null>(null);
  const scrollPromotionTo = (idx: number) => {
    const row = promotionRowRef.current;
    if (!row) return;
    row.scrollTo({ left: idx * promotionWidth, behavior: 'smooth' });
  };
  const handlePromotionPrev = () => {
    promotionIndex.current = Math.max(0, promotionIndex.current - 1);
    promotionScrollDirRef.current = 'left';
    scrollPromotionTo(promotionIndex.current);
  };
  const handlePromotionNext = () => {
    promotionIndex.current = Math.min(promotionCount - 1, promotionIndex.current + 1);
    promotionScrollDirRef.current = 'right';
    scrollPromotionTo(promotionIndex.current);
  };
  useEffect(() => {
    if (!enablePromotionCarousel) return;
    const row = promotionRowRef.current;
    if (!row) return;
    let isHover = false;
    const handleMouseEnter = () => { isHover = true; };
    const handleMouseLeave = () => { isHover = false; };
    row.addEventListener('mouseenter', handleMouseEnter);
    row.addEventListener('mouseleave', handleMouseLeave);
    autoScrollPromotion.current = setInterval(() => {
      if (isHover) return;
      if (promotionScrollDirRef.current === 'right') {
        if (promotionIndex.current < promotionCount - 1) {
          promotionIndex.current++;
        } else {
          promotionScrollDirRef.current = 'left';
          promotionIndex.current--;
        }
      } else {
        if (promotionIndex.current > 0) {
          promotionIndex.current--;
        } else {
          promotionScrollDirRef.current = 'right';
          promotionIndex.current++;
        }
      }
      scrollPromotionTo(promotionIndex.current);
    }, autoScrollInterval);
    return () => {
      clearInterval(autoScrollPromotion.current!);
      row.removeEventListener('mouseenter', handleMouseEnter);
      row.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [enablePromotionCarousel, promotionCount]);

  // Hàm gọi API lấy genres động khi hover vào poster
  const fetchGenresForMovie = async (id: string) => {
    if (genresById[id]) return; // Đã có thì không gọi lại
    try {
      const res = await movieApi.getMovieById(id);
      if (res && res.success && res.data && Array.isArray(res.data.genres)) {
        const genreStr = res.data.genres.map((g: any) => g.genresName).join(", ");
        setGenresById(prev => ({ ...prev, [id]: genreStr }));
      }
    } catch {}
  };

  // Filter để chỉ lấy promotion còn hiệu lực và còn voucher
  const filterActivePromotions = (promotions: Promotion[]): Promotion[] => {
    return promotions.filter(promotion => {
      // Kiểm tra xem promotion còn hiệu lực (chưa hết hạn)
      const isActive = promotionUtils.isPromotionActive(promotion);
      
      // Kiểm tra xem còn voucher hay không
      // Giả sử 30% đã sử dụng như trong PromotionDetails
      const usedQuantity = Math.floor(promotion.quantity * 0.3);
      const remainingQuantity = promotion.quantity - usedQuantity;
      const hasVouchers = remainingQuantity > 0;
      
      return isActive && hasVouchers;
    });
  };

  if (isLoading) {
    return (
      <div className="bg-[var(--color-background)] text-[var(--color-textPrimary)] min-h-screen flex items-center justify-center">
        <div className="relative">
          <div className="w-16 h-16 border-4 border-[var(--color-primary)] border-t-transparent rounded-full animate-spin"></div>
          <div className="absolute inset-0 w-16 h-16 border-4 border-[var(--color-accent)] border-b-transparent rounded-full animate-spin animate-reverse"></div>
        </div>
      </div>
    );
  }
  if (fetchError) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--color-background)] text-red-600">
        <div>
          <h2 className="text-2xl font-bold mb-2">Lỗi tải phim</h2>
          <p>{fetchError}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[var(--color-background)] text-[var(--color-textPrimary)] min-h-screen flex flex-col">
      <style>{`
        html, body {
          scroll-behavior: smooth;
        }
        * {
          scroll-behavior: smooth;
        }
        :root {
          --nt-bg: #fff;
          --nt-bg-dark: #181818;
          --nt-card: #fff7f0;
          --nt-card-dark: #232323;
          --nt-primary: #ff9100;
          --nt-primary-dark: #ff9100;
          --nt-text: #181818;
          --nt-text-dark: #fff;
          --nt-overlay: rgba(255,145,0,0.92);
          --nt-overlay-dark: rgba(255,145,0,0.85);
        }
        @media (prefers-color-scheme: dark) {
          :root {
            --nt-bg: var(--nt-bg-dark);
            --nt-card: var(--nt-card-dark);
            --nt-primary: var(--nt-primary-dark);
            --nt-text: var(--nt-text-dark);
            --nt-overlay: var(--nt-overlay-dark);
          }
        }
        .nt-section {
          background: var(--nt-bg);
          color: var(--nt-text);
          padding: 2.5rem 0 2rem 0;
        }
        /* Mobile-first responsive title */
        .nt-title {
          font-size: 1.5rem;
          font-weight: 800;
          margin-bottom: 1rem;
          color: var(--nt-primary);
          letter-spacing: -0.5px;
        }
        @media (min-width: 375px) {
          .nt-title {
            font-size: 1.7rem;
            margin-bottom: 1.2rem;
          }
        }
        @media (min-width: 430px) {
          .nt-title {
            font-size: 1.9rem;
            margin-bottom: 1.4rem;
          }
        }
        @media (min-width: 768px) {
          .nt-title {
            font-size: 2.1rem;
            margin-bottom: 1.5rem;
            letter-spacing: -1px;
          }
        }
        .nt-carousel {
          display: flex;
          gap: 1rem;
          overflow-x: auto;
          scroll-snap-type: x mandatory;
          padding-bottom: 1rem;
          padding-left: 0.5rem;
          padding-right: 0.5rem;
        }
        @media (min-width: 375px) {
          .nt-carousel {
            gap: 1.5rem;
            padding-bottom: 1.2rem;
          }
        }
        @media (min-width: 430px) {
          .nt-carousel {
            gap: 1.8rem;
            padding-bottom: 1.3rem;
          }
        }
        @media (min-width: 768px) {
          .nt-carousel {
            gap: 2.2rem;
            padding-bottom: 1.5rem;
            padding-left: 0;
            padding-right: 0;
          }
        }
        .nt-carousel::-webkit-scrollbar { height: 8px; background: #fff2; border-radius: 8px; }
        .nt-carousel::-webkit-scrollbar-thumb { background: #ff910055; border-radius: 8px; }
        .nt-movie-card {
          min-width: 160px;
          max-width: 180px;
          aspect-ratio: 2/3;
          background: var(--nt-card);
          border-radius: 0.8rem;
          box-shadow: 0 4px 32px 0 #0002, 0 1.5px 8px 0 #fff8;
          border: 2px solid #ff910033;
          overflow: hidden;
          position: relative;
          cursor: pointer;
          transition: box-shadow 0.3s, border 0.3s, transform 0.3s;
          scroll-snap-align: start;
        }
        @media (min-width: 375px) {
          .nt-movie-card {
            min-width: 180px;
            max-width: 200px;
            border-radius: 1rem;
          }
        }
        @media (min-width: 430px) {
          .nt-movie-card {
            min-width: 200px;
            max-width: 230px;
            border-radius: 1.1rem;
          }
        }
        @media (min-width: 768px) {
          .nt-movie-card {
            min-width: 220px;
            max-width: 260px;
            border-radius: 1.2rem;
          }
        }
        .nt-movie-card:hover {
          box-shadow: 0 8px 48px 0 #0004, 0 2px 16px 0 #fff8;
          border-color: #ff9100cc;
          transform: scale(1.04) translateY(-6px);
        }
        .nt-movie-poster {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
          transition: filter 0.3s;
        }
        .nt-movie-card:hover .nt-movie-poster {
          filter: brightness(0.7) blur(1px);
        }
        .nt-movie-overlay {
          display: none;
        }
        .nt-movie-card:hover .nt-movie-overlay {
          opacity: 1;
        }
        .nt-movie-title {
          font-size: 0.9rem;
          font-weight: 700;
          color: #fff;
          margin-bottom: 0.2rem;
          text-shadow: 0 2px 8px #ff9100cc;
          line-height: 1.2;
        }
        @media (min-width: 375px) {
          .nt-movie-title {
            font-size: 1rem;
            margin-bottom: 0.25rem;
          }
        }
        @media (min-width: 430px) {
          .nt-movie-title {
            font-size: 1.05rem;
            margin-bottom: 0.3rem;
          }
        }
        @media (min-width: 768px) {
          .nt-movie-title {
            font-size: 1.1rem;
            margin-bottom: 0.3rem;
          }
        }
        .nt-movie-meta {
          color: #fff;
          font-size: 0.8rem;
          margin-bottom: 0.3rem;
          opacity: 0.92;
          line-height: 1.3;
        }
        @media (min-width: 375px) {
          .nt-movie-meta {
            font-size: 0.85rem;
            margin-bottom: 0.4rem;
          }
        }
        @media (min-width: 430px) {
          .nt-movie-meta {
            font-size: 0.9rem;
            margin-bottom: 0.45rem;
          }
        }
        @media (min-width: 768px) {
          .nt-movie-meta {
            font-size: 0.95rem;
            margin-bottom: 0.5rem;
          }
        }
        .nt-movie-rating {
          display: flex;
          align-items: center;
          gap: 0.4rem;
          color: #fff;
          font-weight: 600;
          font-size: 1rem;
        }
        .nt-movie-trailer-btn {
          margin-top: 0.7rem;
          background: linear-gradient(90deg,#fff 0%,#ff9100 100%);
          color: var(--nt-primary);
          border-radius: 9999px;
          padding: 0.5rem 1.1rem;
          font-weight: 700;
          font-size: 1rem;
          border: none;
          box-shadow: 0 2px 12px #ff910044;
          transition: background 0.2s, color 0.2s, transform 0.2s;
        }
        .nt-movie-trailer-btn:hover {
          background: linear-gradient(90deg,#ff9100 0%,#fff 100%);
          color: #fff;
          transform: scale(1.08);
        }
        .nt-banner-card {
          min-width: 280px;
          max-width: 320px;
          background: linear-gradient(120deg,#fff9 80%,#ffe0b3 100%);
          border-radius: 1rem;
          box-shadow: 0 4px 32px 0 #ff910022, 0 1.5px 8px 0 #fff8;
          border: 2px solid #ff910033;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          align-items: stretch;
          scroll-snap-align: start;
        }
        @media (min-width: 375px) {
          .nt-banner-card {
            min-width: 300px;
            max-width: 340px;
            border-radius: 1.2rem;
          }
        }
        @media (min-width: 430px) {
          .nt-banner-card {
            min-width: 320px;
            max-width: 380px;
            border-radius: 1.3rem;
          }
        }
        @media (min-width: 768px) {
          .nt-banner-card {
            min-width: 340px;
            max-width: 420px;
            border-radius: 1.5rem;
          }
        }
        .nt-banner-card img {
          width: 100%;
          height: 120px;
          object-fit: cover;
        }
        @media (min-width: 375px) {
          .nt-banner-card img {
            height: 140px;
          }
        }
        @media (min-width: 430px) {
          .nt-banner-card img {
            height: 150px;
          }
        }
        @media (min-width: 768px) {
          .nt-banner-card img {
            height: 160px;
          }
        }
        .nt-banner-info {
          padding: 1rem 1rem 1.3rem 1rem;
        }
        @media (min-width: 375px) {
          .nt-banner-info {
            padding: 1.1rem 1.1rem 1.5rem 1.1rem;
          }
        }
        @media (min-width: 430px) {
          .nt-banner-info {
            padding: 1.15rem 1.15rem 1.6rem 1.15rem;
          }
        }
        @media (min-width: 768px) {
          .nt-banner-info {
            padding: 1.2rem 1.2rem 1.7rem 1.2rem;
          }
        }
        .nt-banner-title {
          font-size: 1rem;
          font-weight: 700;
          color: var(--nt-primary);
          margin-bottom: 0.25rem;
          line-height: 1.3;
        }
        @media (min-width: 375px) {
          .nt-banner-title {
            font-size: 1.05rem;
            margin-bottom: 0.27rem;
          }
        }
        @media (min-width: 430px) {
          .nt-banner-title {
            font-size: 1.08rem;
            margin-bottom: 0.29rem;
          }
        }
        @media (min-width: 768px) {
          .nt-banner-title {
            font-size: 1.1rem;
            margin-bottom: 0.3rem;
          }
        }
        .nt-banner-desc {
          color: #444;
          font-size: 0.85rem;
          line-height: 1.4;
        }
        @media (min-width: 375px) {
          .nt-banner-desc {
            font-size: 0.9rem;
          }
        }
        @media (min-width: 430px) {
          .nt-banner-desc {
            font-size: 0.95rem;
          }
        }
        @media (min-width: 768px) {
          .nt-banner-desc {
            font-size: 0.97rem;
          }
        }
        .ripple-effect {
          position: absolute;
          border-radius: 50%;
          background: rgba(255,145,0,0.25);
          pointer-events: none;
          transform: scale(0);
          opacity: 0.7;
          z-index: 20;
          animation: none;
        }
        .ripple-effect.show {
          animation: ripple-anim 0.5s linear;
        }
        @keyframes ripple-anim {
          to {
            transform: scale(2.5);
            opacity: 0;
          }
        }
        .shake {
          animation: shake-anim 0.5s cubic-bezier(.36,.07,.19,.97) both;
        }
        @keyframes shake-anim {
          10%, 90% { transform: translateX(-1px); }
          20%, 80% { transform: translateX(2px); }
          30%, 50%, 70% { transform: translateX(-4px); }
          40%, 60% { transform: translateX(4px); }
        }
        .nt-movie-card.glow, .group:hover .nt-movie-card {
          box-shadow: 0 0 0 4px #ff910022, 0 8px 48px 0 #0004, 0 2px 16px 0 #fff8;
          border-color: #ff9100cc;
        }
        .nt-movie-card-soon:hover {
          transform: none !important;
          box-shadow: 0 8px 48px 0 #0004, 0 2px 16px 0 #fff8;
          border-color: #ff9100cc;
        }
        /* Responsive utilities */
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        .line-clamp-1 {
          overflow: hidden;
          display: -webkit-box;
          -webkit-box-orient: vertical;
          -webkit-line-clamp: 1;
        }
        .line-clamp-2 {
          overflow: hidden;
          display: -webkit-box;
          -webkit-box-orient: vertical;
          -webkit-line-clamp: 2;
        }
        /* Mobile touch improvements */
        @media (max-width: 768px) {
          .nt-movie-card:hover {
            transform: none;
          }
          .nt-movie-card:active {
            transform: scale(0.95);
          }
          /* Mobile poster cards should not have overlay on tap/touch */
          .nt-movie-overlay {
            display: none !important;
          }
          /* Ensure mobile layout doesn't have transform effects */
          .group:hover .nt-movie-card {
            transform: none !important;
          }
        }
        
        /* Responsive mobile card layout */
        @media (max-width: 640px) {
          .mobile-movie-card {
            width: 160px;
            flex-shrink: 0;
          }
          .mobile-poster {
            aspect-ratio: 2/3;
            border-radius: 0.5rem;
            margin-bottom: 0.5rem;
          }
          .mobile-info {
            padding: 0 0.25rem;
          }
          .mobile-title {
            font-size: 0.875rem;
            font-weight: 700;
            line-height: 1.2;
            margin-bottom: 0.25rem;
            color: #ff9100;
          }
          .mobile-meta {
            font-size: 0.75rem;
            color: #6b7280;
            line-height: 1.3;
          }
        }
      `}</style>
      <main className="bg-white text-[#181818] dark:bg-[#181818] dark:text-white">
        {/* HERO BANNER */}
        <motion.div className="mb-8" initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7, ease: 'easeOut' }}>
          <HeroBanner />
        </motion.div>
        {/* NOW SHOWING */}
        <motion.section className="py-6 md:py-10 lg:py-14 bg-white dark:bg-[#181818]"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: false, amount: 0.2 }}
          variants={sectionVariants}
        >
          <motion.div className="max-w-7xl mx-auto px-2 sm:px-4 md:px-8"
            variants={sectionVariants}
          >
            <motion.div
              className="text-xl sm:text-2xl md:text-3xl font-extrabold mb-4 sm:mb-6 text-[#ff9100] dark:text-[#ff9100] tracking-tight px-2"
              variants={titleVariants}
            >NOW SHOWING</motion.div>
            <div className="relative">
              {enableNowCarousel && (
                <button
                  className="absolute left-0 top-1/2 -translate-y-1/2 z-20 bg-white/80 dark:bg-[#232323]/80 rounded-full shadow border border-[#ff9100] w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center text-[#ff9100] hover:bg-[#ff9100] hover:text-white transition-all"
                  style={{left: '-16px'}}
                  onClick={handleNowPrev}
                  aria-label="Prev"
                >
                  <FiChevronLeft size={16} className="sm:hidden" />
                  <FiChevronLeft size={24} className="hidden sm:block" />
                </button>
              )}
              <div className="flex gap-3 sm:gap-5 md:gap-7 pb-4 overflow-x-auto scrollbar-hide" ref={posterRowNowRef} style={{scrollbarWidth:'none'}}>
                {nowPlaying.slice(0, 8).map((movie, idx) => {
                  const parallax = scrollY ? Math.min((scrollY - 100) / 20 + idx * 2, 16) : 0;
                  return (
                    <motion.div
                      key={movie.id}
                      id={`poster-card-nowshowing-${movie.id}`}
                      className="flex-shrink-0 cursor-pointer transition-all duration-300 group"
                      onClick={e => handlePosterClick(e, `poster-card-nowshowing-${movie.id}`, () => handleMovieClick(movie.id))}
                      onDoubleClick={() => handlePosterDoubleClick(movie.id)}
                      variants={posterVariants}
                      onMouseMove={e => handlePosterMouseMove(e, movie.id)}
                      onMouseLeave={() => handlePosterMouseLeave(movie.id)}
                      onMouseEnter={() => fetchGenresForMovie(movie.id)}
                      style={{ willChange: 'transform', transform: `translateY(${parallax}px)` }}
                    >
                      {/* Desktop & Tablet Layout - traditional poster card */}
                      <div className="hidden sm:block min-w-[200px] max-w-[230px] md:min-w-[270px] md:max-w-[320px] aspect-[2/3] bg-[#fff7f0] dark:bg-[#232323] rounded-xl md:rounded-2xl shadow-lg border-2 border-[#ff910033] dark:border-[#ff910033] overflow-hidden relative">
                        {/* Rating badge góc trái trên */}
                        <div className="absolute top-3 left-3 bg-[#ff9100] text-white font-bold rounded-full px-3 py-1 text-sm shadow z-10 flex items-center gap-1">
                          <FiStar size={16} className="text-yellow-300" />
                          {movie.rating}
                        </div>
                        {/* Nút play trailer góc phải trên */}
                        <button
                          className="absolute top-3 right-3 bg-white text-[#ff9100] font-bold rounded-full p-2 shadow hover:bg-[#ff9100] hover:text-white transition-all flex items-center gap-2 z-10 border border-[#ff9100]"
                          onClick={e => { e.stopPropagation(); setTrailerUrl(toEmbedUrl(movie.trailer)); setIsModalOpen(true); }}
                          aria-label="Play trailer"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M5.25 5.25v13.5l13.5-6.75-13.5-6.75z" />
                          </svg>
                        </button>
                        <img src={movie.poster} alt={movie.title} className="w-full h-full object-cover transition-all duration-300" />
                        {/* Overlay info for desktop */}
                        <motion.div
                          className="absolute inset-0 bg-gradient-to-t from-[#ff9100e6] dark:from-[#ff9100e6] via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4"
                          initial={{ opacity: 0 }}
                          whileHover={{ opacity: 1 }}
                          transition={{ duration: 0.4, ease: 'easeOut' }}
                        >
                          <div className="font-bold text-lg text-white mb-1 drop-shadow line-clamp-2">{movie.title}</div>
                          <div className="text-white/90 text-sm mb-1 line-clamp-1">{genresById[movie.id] || movie.genre} • {movie.year}</div>
                        </motion.div>
                      </div>

                      {/* Mobile Layout - card with poster + info below */}
                      <div className="sm:hidden w-[160px]">
                        <div className="aspect-[2/3] bg-[#fff7f0] dark:bg-[#232323] rounded-lg shadow-lg border-2 border-[#ff910033] dark:border-[#ff910033] overflow-hidden relative mb-2">
                          {/* Rating badge góc trái trên - mobile */}
                          <div className="absolute top-2 left-2 bg-[#ff9100] text-white font-bold rounded-full px-2 py-0.5 text-xs shadow z-10 flex items-center gap-1">
                            <FiStar size={10} className="text-yellow-300" />
                            {movie.rating}
                          </div>
                          {/* Nút play trailer góc phải trên - mobile */}
                          <button
                            className="absolute top-2 right-2 bg-white text-[#ff9100] font-bold rounded-full p-1 shadow hover:bg-[#ff9100] hover:text-white transition-all z-10 border border-[#ff9100]"
                            onClick={e => { e.stopPropagation(); setTrailerUrl(toEmbedUrl(movie.trailer)); setIsModalOpen(true); }}
                            aria-label="Play trailer"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-3 h-3">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M5.25 5.25v13.5l13.5-6.75-13.5-6.75z" />
                            </svg>
                          </button>
                          <img src={movie.poster} alt={movie.title} className="w-full h-full object-cover" />
                        </div>
                        {/* Movie info below poster for mobile */}
                        <div className="px-1">
                          <div className="font-bold text-sm text-[#ff9100] dark:text-[#ff9100] mb-1 line-clamp-2 leading-tight">{movie.title}</div>
                          <div className="text-gray-600 dark:text-gray-400 text-xs line-clamp-1">{genresById[movie.id] || movie.genre}</div>
                          <div className="text-gray-500 dark:text-gray-500 text-xs">{movie.year}</div>
                        </div>
                      </div>
                      <span ref={el => rippleRefs.current[movie.id] = el} className="ripple-effect" />
                    </motion.div>
                  );
                })}
              </div>
              {enableNowCarousel && (
                <button
                  className="absolute right-0 top-1/2 -translate-y-1/2 z-20 bg-white/80 dark:bg-[#232323]/80 rounded-full shadow border border-[#ff9100] w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center text-[#ff9100] hover:bg-[#ff9100] hover:text-white transition-all"
                  style={{right: '-16px'}}
                  onClick={handleNowNext}
                  aria-label="Next"
                >
                  <FiChevronRight size={16} className="sm:hidden" />
                  <FiChevronRight size={24} className="hidden sm:block" />
                </button>
              )}
            </div>
          </motion.div>
        </motion.section>
        {/* COMING SOON */}
        <motion.section className="py-6 md:py-10 lg:py-14 bg-white dark:bg-[#181818]"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: false, amount: 0.2 }}
          variants={sectionVariants}
        >
          <motion.div className="max-w-7xl mx-auto px-2 sm:px-4 md:px-8"
            variants={sectionVariants}
          >
            <motion.div
              className="text-xl sm:text-2xl md:text-3xl font-extrabold mb-4 sm:mb-6 text-[#ff9100] dark:text-[#ff9100] tracking-tight px-2"
              variants={titleVariants}
            >COMING SOON</motion.div>
            <div className="relative">
              {enableSoonCarousel && (
                <button
                  className="absolute left-0 top-1/2 -translate-y-1/2 z-20 bg-white/80 dark:bg-[#232323]/80 rounded-full shadow border border-[#ff9100] w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center text-[#ff9100] hover:bg-[#ff9100] hover:text-white transition-all"
                  style={{left: '-16px'}}
                  onClick={handleSoonPrev}
                  aria-label="Prev"
                >
                  <FiChevronLeft size={16} className="sm:hidden" />
                  <FiChevronLeft size={24} className="hidden sm:block" />
                </button>
              )}
              <div className="flex gap-3 sm:gap-5 md:gap-7 pb-4 overflow-x-auto scrollbar-hide" ref={posterRowSoonRef} style={{scrollbarWidth:'none'}}>
                {comingSoon.slice(0, 8).map((movie, idx) => {
                  const parallax = scrollY ? Math.min((scrollY - 100) / 20 + idx * 2, 16) : 0;
                  return (
                    <motion.div
                      key={movie.id}
                      id={`poster-card-comingsoon-${movie.id}`}
                      className="flex-shrink-0 cursor-pointer transition-all duration-300 group"
                      onClick={e => handlePosterClick(e, `poster-card-comingsoon-${movie.id}`, () => handleMovieClick(movie.id))}
                      onDoubleClick={() => handlePosterDoubleClick(movie.id)}
                      variants={posterVariants}
                      onMouseMove={e => handlePosterMouseMove(e, movie.id)}
                      onMouseLeave={() => handlePosterMouseLeave(movie.id)}
                      onMouseEnter={() => fetchGenresForMovie(movie.id)}
                      style={{ willChange: 'transform', transform: `translateY(${parallax}px)` }}
                    >
                      {/* Desktop & Tablet Layout - traditional poster card */}
                      <div className="hidden sm:block min-w-[200px] max-w-[230px] md:min-w-[270px] md:max-w-[320px] aspect-[2/3] bg-[#fff7f0] dark:bg-[#232323] rounded-xl md:rounded-2xl shadow-lg border-2 border-[#ff910033] dark:border-[#ff910033] overflow-hidden relative">
                        {/* Coming Soon Badge */}
                        <div className="absolute top-3 left-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold rounded-full px-3 py-1 text-sm shadow z-10">
                          Coming Soon
                        </div>
                        {/* Nút play trailer góc phải trên */}
                        <button
                          className="absolute top-3 right-3 bg-white text-[#ff9100] font-bold rounded-full p-2 shadow hover:bg-[#ff9100] hover:text-white transition-all flex items-center gap-2 z-10 border border-[#ff9100]"
                          onClick={e => { e.stopPropagation(); setTrailerUrl(toEmbedUrl(movie.trailer)); setIsModalOpen(true); }}
                          aria-label="Play trailer"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M5.25 5.25v13.5l13.5-6.75-13.5-6.75z" />
                          </svg>
                        </button>
                        <img src={movie.poster} alt={movie.title} className="w-full h-full object-cover transition-all duration-300" />
                        {/* Overlay info for desktop */}
                        <motion.div
                          className="absolute inset-0 bg-gradient-to-t from-[#ff9100e6] dark:from-[#ff9100e6] via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4"
                          initial={{ opacity: 0 }}
                          whileHover={{ opacity: 1 }}
                          transition={{ duration: 0.4, ease: 'easeOut' }}
                        >
                          <div className="font-bold text-lg text-white mb-1 drop-shadow line-clamp-2">{movie.title}</div>
                          <div className="text-white/90 text-sm mb-1 line-clamp-1">{genresById[movie.id] || movie.genre} • {movie.year}</div>
                        </motion.div>
                      </div>

                      {/* Mobile Layout - card with poster + info below */}
                      <div className="sm:hidden w-[160px]">
                        <div className="aspect-[2/3] bg-[#fff7f0] dark:bg-[#232323] rounded-lg shadow-lg border-2 border-[#ff910033] dark:border-[#ff910033] overflow-hidden relative mb-2">
                          {/* Coming Soon badge - mobile */}
                          <div className="absolute top-2 left-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold rounded-full px-2 py-0.5 text-xs shadow z-10">
                            Soon
                          </div>
                          {/* Nút play trailer góc phải trên - mobile */}
                          <button
                            className="absolute top-2 right-2 bg-white text-[#ff9100] font-bold rounded-full p-1 shadow hover:bg-[#ff9100] hover:text-white transition-all z-10 border border-[#ff9100]"
                            onClick={e => { e.stopPropagation(); setTrailerUrl(toEmbedUrl(movie.trailer)); setIsModalOpen(true); }}
                            aria-label="Play trailer"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-3 h-3">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M5.25 5.25v13.5l13.5-6.75-13.5-6.75z" />
                            </svg>
                          </button>
                          <img src={movie.poster} alt={movie.title} className="w-full h-full object-cover" />
                        </div>
                        {/* Movie info below poster for mobile */}
                        <div className="px-1">
                          <div className="font-bold text-sm text-[#ff9100] dark:text-[#ff9100] mb-1 line-clamp-2 leading-tight">{movie.title}</div>
                          <div className="text-gray-600 dark:text-gray-400 text-xs line-clamp-1">{genresById[movie.id] || movie.genre}</div>
                          <div className="text-gray-500 dark:text-gray-500 text-xs">{movie.year}</div>
                        </div>
                      </div>
                      <span ref={el => rippleRefs.current[movie.id] = el} className="ripple-effect" />
                    </motion.div>
                  );
                })}
              </div>
              {enableSoonCarousel && (
                <button
                  className="absolute right-0 top-1/2 -translate-y-1/2 z-20 bg-white/80 dark:bg-[#232323]/80 rounded-full shadow border border-[#ff9100] w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center text-[#ff9100] hover:bg-[#ff9100] hover:text-white transition-all"
                  style={{right: '-16px'}}
                  onClick={handleSoonNext}
                  aria-label="Next"
                >
                  <FiChevronRight size={16} className="sm:hidden" />
                  <FiChevronRight size={24} className="hidden sm:block" />
                </button>
              )}
            </div>
          </motion.div>
        </motion.section>
        {/* DISCOUNT BANNERS - chỉ hiển thị nếu có promotion còn hiệu lực */}
        {promotions.length > 0 && (
        <motion.section className="py-6 md:py-10 lg:py-14 bg-white dark:bg-[#181818]" initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7, delay: 0.2, ease: 'easeOut' }}>
          <motion.div className="max-w-7xl mx-auto px-2 sm:px-4 md:px-8"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={{ visible: { transition: { staggerChildren: 0.09 } } }}
          >
            <motion.div
              className="text-xl sm:text-2xl md:text-3xl font-extrabold mb-4 sm:mb-6 text-[#ff9100] dark:text-[#ff9100] tracking-tight px-2"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, ease: 'easeOut' }}
            >DISCOUNT</motion.div>
            <div className="relative">
              {enablePromotionCarousel && (
                <button
                  className="absolute left-0 top-1/2 -translate-y-1/2 z-20 bg-white/80 dark:bg-[#232323]/80 rounded-full shadow border border-[#ff9100] w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center text-[#ff9100] hover:bg-[#ff9100] hover:text-white transition-all"
                  style={{left: '-16px'}}
                  onClick={handlePromotionPrev}
                  aria-label="Prev"
                >
                  <FiChevronLeft size={16} className="sm:hidden" />
                  <FiChevronLeft size={24} className="hidden sm:block" />
                </button>
              )}
              <div className="flex gap-3 sm:gap-5 md:gap-7 pb-4 overflow-x-auto scrollbar-hide" ref={promotionRowRef} style={{scrollbarWidth:'none'}}>
                {promotions.map((promotion, idx) => (
                  <motion.div
                    key={promotion.promotion_id}
                    className={`flex-shrink-0 cursor-pointer relative ${
                      isNavigating ? 'pointer-events-none' : ''
                    }`}
                    whileHover={!isNavigating ? { scale: 1.02 } : {}}
                    whileTap={!isNavigating ? { scale: 0.98 } : {}}
                    initial={{ opacity: 0, y: 40 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: idx * 0.08, ease: 'easeOut' }}
                    onClick={() => !isNavigating && handlePromotionClick(promotion.promotion_id)}
                  >
                    {/* Desktop & Tablet Layout - Fixed size */}
                    <div className="hidden sm:block w-[360px] h-[280px] bg-[#fff7f0] dark:bg-[#232323] rounded-xl md:rounded-2xl shadow-lg border-2 border-[#ff910033] dark:border-[#ff910033] overflow-hidden">
                      <div className="flex flex-col h-full">
                        {/* Loading overlay */}
                        {isNavigating && (
                          <div className="absolute inset-0 bg-black/20 flex items-center justify-center z-10">
                            <div className="w-8 h-8 border-2 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
                          </div>
                        )}
                        
                        {/* Default promotion image - fixed height */}
                        <div className="w-full h-[140px] bg-gradient-to-r from-orange-400 to-red-500 flex items-center justify-center">
                          <div className="text-white text-5xl font-bold opacity-20">
                            {promotion.discount_level}%
                          </div>
                        </div>
                        
                        {/* Content area - fixed height */}
                        <div className="p-4 h-[140px] flex flex-col justify-between">
                          <div>
                            <div className="font-bold text-lg text-[#ff9100] mb-1 line-clamp-1">{promotion.title}</div>
                            <div className="text-[#181818] dark:text-white/80 text-sm mb-3 line-clamp-2">{promotion.detail}</div>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-gray-600 dark:text-gray-400 text-sm truncate">
                              Mã: <span className="font-semibold text-[#ff9100]">{promotion.promotion_code}</span>
                            </span>
                            <span className="bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 px-2 py-1 rounded text-xs whitespace-nowrap ml-2">
                              Giảm {promotion.discount_level}%
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Mobile Layout - Fixed size */}
                    <div className="sm:hidden w-[280px] h-[200px]">
                      <div className="bg-[#fff7f0] dark:bg-[#232323] rounded-lg shadow-lg border-2 border-[#ff910033] dark:border-[#ff910033] overflow-hidden h-full">
                        {/* Loading overlay */}
                        {isNavigating && (
                          <div className="absolute inset-0 bg-black/20 flex items-center justify-center z-10">
                            <div className="w-6 h-6 border-2 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
                          </div>
                        )}
                        
                        {/* Compact promotion image for mobile - fixed height */}
                        <div className="w-full h-[100px] bg-gradient-to-r from-orange-400 to-red-500 flex items-center justify-center relative">
                          <div className="text-white text-3xl font-bold opacity-30">
                            {promotion.discount_level}%
                          </div>
                          {/* Discount badge */}
                          <div className="absolute top-2 right-2 bg-green-500 text-white px-2 py-1 rounded-full text-xs font-bold">
                            -{promotion.discount_level}%
                          </div>
                        </div>
                        
                        {/* Content area - fixed height */}
                        <div className="p-3 h-[100px] flex flex-col justify-between">
                          <div>
                            <div className="font-bold text-sm text-[#ff9100] mb-1 line-clamp-1">{promotion.title}</div>
                            <div className="text-[#181818] dark:text-white/80 text-xs mb-2 line-clamp-2">{promotion.detail}</div>
                          </div>
                          <div className="flex justify-between items-center text-xs">
                            <span className="text-gray-600 dark:text-gray-400 truncate">
                              <span className="font-semibold text-[#ff9100]">{promotion.promotion_code}</span>
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
              {enablePromotionCarousel && (
                <button
                  className="absolute right-0 top-1/2 -translate-y-1/2 z-20 bg-white/80 dark:bg-[#232323]/80 rounded-full shadow border border-[#ff9100] w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center text-[#ff9100] hover:bg-[#ff9100] hover:text-white transition-all"
                  style={{right: '-16px'}}
                  onClick={handlePromotionNext}
                  aria-label="Next"
                >
                  <FiChevronRight size={16} className="sm:hidden" />
                  <FiChevronRight size={24} className="hidden sm:block" />
                </button>
              )}
            </div>
          </motion.div>
        </motion.section>
        )}
        {/* ENHANCED TRAILER MODAL */}
        <AnimatePresence>
          {isModalOpen && (
            <motion.div
              className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <motion.div
                className="bg-white dark:bg-[#232323] rounded-2xl p-6 max-w-5xl w-full mx-4 relative shadow-2xl border border-[#ff9100]"
                initial={{ scale: 0.85, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.85, opacity: 0 }}
                transition={{ duration: 0.3, ease: 'easeOut' }}
              >
                <motion.button
                  className="absolute -top-4 -right-4 text-white bg-gradient-to-r from-red-500 to-red-600 rounded-full p-3 hover:from-red-600 hover:to-red-700 transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-110 z-10"
                  onClick={closeModal}
                  whileTap={{ scale: 0.9 }}
                  aria-label="Close modal"
                >
                  <FiX size={20} />
                </motion.button>
                <div className="aspect-video rounded-xl overflow-hidden shadow-inner">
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
      </main>
      <ChatbotPopup />
    </div>
  );
};

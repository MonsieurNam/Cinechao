// src/components/BannerCarousel.tsx
import { useState, useCallback } from "react";
import { IndicatorDots } from "./IndicatorDots";
import BannerInformation from "./BannerInformation";
// BƯỚC 1: Import dữ liệu mock
import { mockMovies, MOVIE_STATUS } from "../data/mockData";

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselPrevious,
  CarouselNext,
} from "@/components/ui/carousel";

// --- BƯỚC 2: TẠO CÁC HÀM TIỆN ÍCH ---

// Chuyển đổi thời lượng từ phút (số) sang "X hr Y min" (chuỗi)
const formatDuration = (minutes: number): string => {
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return `${hours} hr ${remainingMinutes} min`;
};

// Chuyển đổi trạng thái phim thành subtitle
const getSubtitleFromStatus = (status: string): string => {
  switch (status) {
    case MOVIE_STATUS.NOW_SHOWING:
      return "IN THEATERS NOW";
    case MOVIE_STATUS.COMING_SOON:
      return "COMING SOON";
    case MOVIE_STATUS.SCHEDULED:
      return "PREPARE FOR RELEASE";
    default:
      return "CHECK SCHEDULES";
  }
};

export interface BannerInformationProps {
  title: string;
  rating: string;
  duration: string;
  // add other props here if needed
}

export default function BannerCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);

  // --- BƯỚC 3: BIẾN ĐỔI DỮ LIỆU ---
  const banners = mockMovies.map((movie) => ({
    img: movie.poster,
    title: movie.title,
    rating: movie.ageRating,
    duration: formatDuration(movie.duration),
    info: `A FILM BY ${movie.director.toUpperCase()}`,
    subtitle: getSubtitleFromStatus(movie.status),
  }));

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleSetApi = useCallback((api: any) => {
    if (!api) return;
    api.on("select", () => setActiveIndex(api.selectedScrollSnap()));
  }, []);

  // --- PHẦN JSX GIỮ NGUYÊN ---
  // Component sẽ hoạt động bình thường vì dữ liệu `banners` đã được chuyển đổi đúng định dạng
  return (
    <div
      className="
        relative w-[1280px] h-[580px] 
        overflow-hidden mx-auto
      "
    >
      <Carousel
        opts={{ loop: true }}
        setApi={handleSetApi}
        className="w-full h-full"
      >
        <CarouselPrevious />
        <CarouselNext />

        <CarouselContent className="h-full">
          {banners.map((banner, idx) => (
            <CarouselItem key={idx} className="flex flex-col">
              <div className="relative w-full h-[480px]">
                <img
                  src={banner.img}
                  alt={banner.title}
                  className="absolute inset-0 w-full h-full object-cover"
                />
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <div className="text-white text-sm font-medium tracking-widest uppercase drop-shadow">
                    {banner.info}
                  </div>
                  <div className="text-white text-[64px] font-bold text-center tracking-[0.5em] leading-[1.05] drop-shadow">
                    {banner.title}
                  </div>
                  <div className="text-white text-lg font-medium tracking-wide mt-2 drop-shadow">
                    {banner.subtitle}
                  </div>
                </div>
                <div className="absolute left-1/2 -translate-x-1/2 bottom-4 z-10">
                  <IndicatorDots
                    total={banners.length}
                    activeIndex={activeIndex}
                  />
                </div>
              </div>
              <BannerInformation
                title={banner.title}
                rating={banner.rating}
              />
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>
    </div>
  );
}

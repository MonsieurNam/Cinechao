import { useState } from "react";
import { FiPlay, FiPlus, FiChevronLeft, FiChevronRight, FiTag } from "react-icons/fi";

// Dữ liệu ảo cho banner
const banners = [
  {
    id: 1,
    title: "The Galactic Adventure",
    image: "https://images.unsplash.com/photo-1534447677768-be436bb09401?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80",
    rating: "PG-13",
    duration: "2h 15m",
    genre: "Sci-Fi, Action",
    description: "An epic journey across the cosmos to save humanity from an ancient threat."
  },
   {
    id: 2,
    title: "Mission: Impossible - The Final Reckoning",
    image: "https://api-website.cinestar.com.vn/media/MageINIC/bannerslider/1215wx365h_6_.jpg",
    rating: "PG",
    duration: "1h 45m",
    genre: "Action, Adventure, Thriller",
    description: "Ethan Hunt faces the ultimate test in a race against time."
  },
  {
    id: 3,
    title: "Love in the Stars",
    image: "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80",
    rating: "R",
    duration: "2h",
    genre: "Romance, Drama",
    description: "A heartfelt story of two souls finding love amidst cosmic chaos."
  }
];

export const HeroBanner = () => {
  const [currentIndex, setCurrentIndex] = useState(0);

  const currentBanner = banners.length > 0 ? banners[currentIndex] : null;

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev === 0 ? banners.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev === banners.length - 1 ? 0 : prev + 1));
  };

  if (!currentBanner) {
    // Khi chưa có data banner, hiển thị placeholder trống
    return (
      <section className="relative h-[80vh] min-h-[500px] w-full bg-gray-200 flex items-center justify-center">
        <p className="text-gray-500 text-lg">No banner data available</p>
      </section>
    );
  }

  return (
    <section className="relative h-[80vh] min-h-[500px] w-full overflow-hidden">
      {/* Background Image */}
      <div
        className="absolute inset-0 bg-cover bg-center z-0"
        style={{
          backgroundImage: `url(${currentBanner.image})`,
          backgroundSize: "cover",
          backgroundPosition: "center top",
        }}
      />

      {/* Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-background)] via-transparent to-transparent z-10" />

      {/* Navigation Arrows */}
      <button
        onClick={handlePrev}
        className="absolute left-4 top-1/2 transform -translate-y-1/2 text-white text-3xl md:text-4xl z-20 bg-black bg-opacity-30 rounded-full p-2 hover:bg-opacity-50 transition-all"
        aria-label="Previous"
      >
        <FiChevronLeft />
      </button>
      <button
        onClick={handleNext}
        className="absolute right-4 top-1/2 transform -translate-y-1/2 text-white text-3xl md:text-4xl z-20 bg-black bg-opacity-30 rounded-full p-2 hover:bg-opacity-50 transition-all"
        aria-label="Next"
      >
        <FiChevronRight />
      </button>

      {/* Movie Info Bar */}
      <div className="absolute bottom-0 left-0 right-0 bg-orange-500 text-white z-20">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-3 md:py-4 flex flex-col md:flex-row items-center justify-between gap-3">
          <div className="text-center md:text-left">
            <p className="text-xs md:text-sm font-medium">
              {currentBanner.rating} • {currentBanner.duration} • {currentBanner.genre}
            </p>
            <h1 className="text-lg md:text-2xl font-bold">{currentBanner.title}</h1>
            <p className="text-sm md:text-base mt-1">{currentBanner.description}</p>
          </div>

          <div className="flex items-center gap-2 md:gap-4">
            <button
              style={{ backgroundColor: '#ffffff', color: '#f97316' }}
              className="px-4 py-1.5 md:px-6 md:py-2 rounded-full text-xs md:text-sm font-bold uppercase hover:bg-orange-100 hover:scale-105 transition-all duration-200 flex items-center gap-2"
              aria-label="Get tickets"
            >
              <FiTag className="text-sm md:text-base" />
              <span className="hidden md:inline">Get Tickets</span>
              <span className="md:hidden">Tickets</span>
            </button>

            <button
              className="p-2 rounded-full hover:bg-orange-600 transition-colors"
              aria-label="Add to watchlist"
            >
              <FiPlus className="text-xl md:text-2xl" />
            </button>

            <button
              className="p-2 rounded-full hover:bg-orange-600 transition-colors"
              aria-label="Play trailer"
            >
              <FiPlay className="text-xl md:text-2xl" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
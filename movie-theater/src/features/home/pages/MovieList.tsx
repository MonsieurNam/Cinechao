import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Header } from "../../../layouts/components/guest/Header";
import { Footer } from "../../../layouts/components/guest/Footer";
import { FiPlay, FiX } from "react-icons/fi";

const nowShowing = [
  {
    id: 1,
    title: "Karate Kid: Legends",
    genre: "Action, Adventure, Drama",
    year: 2025,
    poster: "https://www.themoviedb.org/t/p/w1280/c90Lt7OQGsOmhv6x4JoFdoHzw5l.jpg",
    trailer: "https://www.youtube.com/embed/ZsB2A5o6bQU",
  },
  {
    id: 2,
    title: "Sitch & Lilo",
    genre: "Family, Comedy, Sci-Fi",
    year: 2025,
    poster: "https://www.themoviedb.org/t/p/w1280/tUae3mefrDVTgm5mRzqWnZK6fOP.jpg",
    trailer: "https://www.youtube.com/embed/dQw4w9WgXcQ", // Placeholder
  },
  {
    id: 3,
    title: "Bring Her Back",
    genre: "Horror",
    year: 2025,
    poster: "https://www.themoviedb.org/t/p/w1280/1zcH6vJs0TnCVXK7TGdTkEzR5J8.jpg",
    trailer: "https://www.youtube.com/embed/dQw4w9WgXcQ", // Placeholder
  },
  {
    id: 4,
    title: "Peppa Meets the Baby Cinema Experience",
    genre: "Family, Animation",
    year: 2025,
    poster: "https://www.themoviedb.org/t/p/w1280/deSLKGpQdY9U4NpwkB77GSo7MV1.jpg",
    trailer: "https://www.youtube.com/embed/dQw4w9WgXcQ", // Placeholder
  },
  {
    id: 5,
    title: "Mission: Impossible - The Final Reckoning",
    genre: "Action, Adventure, Thriller",
    year: 2025,
    poster: "https://www.themoviedb.org/t/p/w1280/z53D72EAOxGRqdr7KXXWp9dJiDe.jpg",
    trailer: "https://www.youtube.com/embed/dQw4w9WgXcQ", // Placeholder
  },
  {
    id: 6,
    title: "The Silent Game",
    genre: "Horror, Thriller",
    year: 2025,
    poster: "https://www.themoviedb.org/t/p/w1280/aTjQ33fTtkJ8RUbT9hS7HwWAvP7.jpg",
    trailer: "https://www.youtube.com/embed/dQw4w9WgXcQ", // Placeholder
  },
  {
    id: 7,
    title: "My Love Will Make You Disappear",
    genre: "Romance, Comedy",
    year: 2025,
    poster: "https://www.themoviedb.org/t/p/w1280/Q5RZYmDfYsmV3I53E1WGuRlQhf.jpg",
    trailer: "https://www.youtube.com/embed/dQw4w9WgXcQ", // Placeholder
  },
  {
    id: 8,
    title: "Yadang: The Snitch",
    genre: "Crime",
    year: 2025,
    poster: "https://www.themoviedb.org/t/p/w1280/22wq8xenneGDZ9K9MLIO8VchQC5.jpg",
    trailer: "https://www.youtube.com/embed/dQw4w9WgXcQ", // Placeholder
  },
  {
    id: 9,
    title: "Thunderbolts*",
    genre: "Action, Science Fiction, Adventure",
    year: 2025,
    poster: "https://www.themoviedb.org/t/p/w1280/m9EtP1Yrzv6v7dMaC9mRaGhd1um.jpg",
    trailer: "https://www.youtube.com/embed/dQw4w9WgXcQ", // Placeholder
  },
  {
    id: 10,
    title: "The Last Rodeo",
    genre: "Drama",
    year: 2025,
    poster: "https://www.themoviedb.org/t/p/w1280/cpATW9o83IwYqPkiT7WLqL2jxlF.jpg",
    trailer: "https://www.youtube.com/embed/dQw4w9WgXcQ", // Placeholder
  },
  {
    id: 11,
    title: "Final Destination Bloodlines",
    genre: "Horror, Mystery",
    year: 2025,
    poster: "https://www.themoviedb.org/t/p/w1280/6WxhEvFsauuACfv8HyoVX6mZKFj.jpg",
    trailer: "https://www.youtube.com/embed/dQw4w9WgXcQ", // Placeholder
  },
  {
    id: 12,
    title: "Friendship",
    genre: "Comedy",
    year: 2025,
    poster: "https://www.themoviedb.org/t/p/w1280/eikAu9gPJTQQmwFwa1zX5Hfz96P.jpg",
    trailer: "https://www.youtube.com/embed/dQw4w9WgXcQ", // Placeholder
  },
  {
    id: 13,
    title: "The Accountant 2",
    genre: "Crime, Thriller, Action",
    year: 2025,
    poster: "https://www.themoviedb.org/t/p/w1280/fkOI1odvvyb0OBwcV0AqkQOpATj.jpg",
    trailer: "https://www.youtube.com/embed/dQw4w9WgXcQ", // Placeholder
  },
  {
    id: 14,
    title: "Sinners",
    genre: "Horror, Action, Thriller",
    year: 2025,
    poster: "https://www.themoviedb.org/t/p/w1280/jYfMTSiFFK7ffbY2lay4zyvTkEk.jpg",
    trailer: "https://www.youtube.com/embed/dQw4w9WgXcQ", // Placeholder
  },
  {
    id: 15,
    title: "A Minecraft Movie",
    genre: "Family, Comedy, Adventure, Fantasy",
    year: 2025,
    poster: "https://www.themoviedb.org/t/p/w1280/yFHHfHcUgGAxziP1C3lLt0q2T4s.jpg",
    trailer: "https://www.youtube.com/embed/PE2YZhcC4NY",
  },
  {
    id: 16,
    title: "Secret Mall Apartment",
    genre: "Documentary",
    year: 2025,
    poster: "https://www.themoviedb.org/t/p/w1280/cJc5y1w6nUqNDGMXbjz95UMsBm8.jpg",
    trailer: "https://www.youtube.com/embed/dQw4w9WgXcQ", // Placeholder
  },
];

const comingSoon = [
  {
    id: 101,
    title: "Ballerina",
    genre: "Action, Thriller",
    year: 2025,
    poster: "https://www.themoviedb.org/t/p/w1280/mKp4euM5Cv3m2U1Vmby3OGwcD5y.jpg",
    trailer: "https://www.youtube.com/embed/Y5ec3pMcYgY",
  },
  {
    id: 102,
    title: "How to Train Your Dragon",
    genre: "Action, Family, Fantasy",
    year: 2025,
    poster: "https://www.themoviedb.org/t/p/w1280/3lwlJL8aW6Wor9tKvME8VoMnBkn.jpg",
    trailer: "https://www.youtube.com/embed/dQw4w9WgXcQ", // Placeholder
  },
  {
    id: 103,
    title: "28 Years Later",
    genre: "Horror, Thriller, Science Fiction",
    year: 2025,
    poster: "https://www.themoviedb.org/t/p/w1280/lz4RNECWyqrVFIMoNG7JZk7ukpf.jpg",
    trailer: "https://www.youtube.com/embed/dQw4w9WgXcQ", // Placeholder
  },
  {
    id: 104,
    title: "Elio",
    genre: "Family, Comedy, Adventure, Animation, Science Fiction",
    year: 2025,
    poster: "https://www.themoviedb.org/t/p/w1280/w2ARwtc1zoh0pyfwmyhpZHwuXgK.jpg",
    trailer: "https://www.youtube.com/embed/dQw4w9WgXcQ", // Placeholder
  },
  {
    id: 105,
    title: "F1 The Movie",
    genre: "Action, Drama, Sport",
    year: 2025,
    poster: "https://www.themoviedb.org/t/p/w1280/cxq7ZfwV4BFhdvBLfN3VBJh03go.jpg",
    trailer: "https://www.youtube.com/embed/dQw4w9WgXcQ", // Placeholder
  },
  {
    id: 106,
    title: "M3GAN 2.0",
    genre: "Science Fiction, Action, Horror",
    year: 2025,
    poster: "https://www.themoviedb.org/t/p/w1280/hq0ONyCxMNirXetaEjDY7iOp29p.jpg",
    trailer: "https://www.youtube.com/embed/dQw4w9WgXcQ", // Placeholder
  },
  {
    id: 107,
    title: "Materialists",
    genre: "Romance, Drama, Comedy",
    year: 2025,
    poster: "https://www.themoviedb.org/t/p/w1280/eDo0pNruy0Qgj6BdTyHIR4cxHY8.jpg",
    trailer: "https://www.youtube.com/embed/dQw4w9WgXcQ", // Placeholder
  },
  {
    id: 108,
    title: "The Guardian Demon",
    genre: "Horror",
    year: 2025,
    poster: "https://www.themoviedb.org/t/p/w1280/pYv7dH4uf4agB9VUQRZF2X4RjNi.jpg",
    trailer: "https://www.youtube.com/embed/dQw4w9WgXcQ", // Placeholder
  },
];

export const MovieList = () => {
  const [activeTab, setActiveTab] = useState<"now" | "coming">("now");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [trailerUrl, setTrailerUrl] = useState("");
  const navigate = useNavigate();

  const movies = activeTab === "now" ? nowShowing : comingSoon;

  const handleOpenDetails = (movie: typeof nowShowing[0]) => {
    navigate(`/movies/${movie.id}`);
  };

  const handlePlayTrailer = (trailer: string) => {
    setTrailerUrl(trailer);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setTrailerUrl("");
  };

  return (
    <div className="bg-[var(--color-background)] text-[var(--color-textPrimary)] min-h-screen flex flex-col">
      <Header />
      <main className="pt-16 flex-grow">
        <section className="py-12 max-w-7xl mx-auto px-4 md:px-6">
          <h1 className="text-3xl font-bold mb-6 border-b border-[var(--color-border)] pb-3 text-center">
            Movies at Showcase
          </h1>
          <div className="flex justify-center space-x-4 text-lg font-medium mb-10">
            <button
              className={`pb-1 border-b-2 transition-all ${
                activeTab === "now"
                  ? "border-[var(--color-primary)] text-[var(--color-primary)]"
                  : "border-transparent text-[var(--color-textSecondary)] hover:text-[var(--color-textPrimary)]"
              }`}
              onClick={() => setActiveTab("now")}
            >
              Now Showing
            </button>
            <span className="text-[var(--color-textSecondary)]">|</span>
            <button
              className={`pb-1 border-b-2 transition-all ${
                activeTab === "coming"
                  ? "border-[var(--color-primary)] text-[var(--color-primary)]"
                  : "border-transparent text-[var(--color-textSecondary)] hover:text-[var(--color-textPrimary)]"
              }`}
              onClick={() => setActiveTab("coming")}
            >
              Coming Soon
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6">
            {movies.map((movie) => (
              <div
                key={movie.id}
                className="group cursor-pointer transition-transform hover:-translate-y-1 relative"
                onClick={() => handleOpenDetails(movie)}
              >
                <div className="aspect-[2/3] rounded-lg overflow-hidden shadow-md">
                  <img
                    src={movie.poster}
                    alt={movie.title}
                    className="w-full h-full object-cover"
                  />
                  <button
                    className="absolute top-2 right-2 bg-green-500 text-white rounded-full p-2 shadow-md hover:bg-green-600 hover:scale-110 transition-all duration-300 z-10"
                    onClick={(e) => {
                      e.stopPropagation();
                      handlePlayTrailer(movie.trailer);
                    }}
                  >
                    <FiPlay size={16} />
                  </button>
                </div>
                <h3 className="mt-3 font-medium group-hover:text-[var(--color-primary)] line-clamp-1">
                  {movie.title}
                </h3>
                <p className="text-xs text-[var(--color-textSecondary)] mt-1">
                  {movie.genre} • {movie.year}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Trailer Modal */}
        {isModalOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-[var(--color-background)] rounded-lg p-4 max-w-4xl w-full relative">
              <button
                className="absolute top-2 right-2 text-white bg-red-500 rounded-full p-2 hover:bg-red-600 transition-colors"
                onClick={closeModal}
              >
                <FiX size={20} />
              </button>
              <div className="aspect-w-16 aspect-h-9">
                <iframe
                  className="w-full h-[450px] rounded-lg"
                  src={trailerUrl}
                  title="Movie Trailer"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                ></iframe>
              </div>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default MovieList;
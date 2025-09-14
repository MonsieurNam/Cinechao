import { useParams, useNavigate } from "react-router-dom";
import { Header } from "../../../layouts/components/guest/Header";
import { Footer } from "../../../layouts/components/guest/Footer";
import { nowShowing } from "../data/nowShowing";
import { comingSoon, type Movie } from "../data/comingSoon";

const MovieDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  // Tìm phim trong cả nowShowing và comingSoon
  const movie: Movie | undefined = [...nowShowing, ...comingSoon].find(
    (m) => m.id === parseInt(id || "")
  );

  if (!movie) {
    return (
      <div className="bg-[var(--color-background)] text-[var(--color-textPrimary)] min-h-screen flex flex-col">
        <Header />
        <main className="pt-16 flex-grow">
          <section className="py-12 max-w-7xl mx-auto px-4 md:px-6 text-center">
            <h1 className="text-3xl font-bold mb-6">Movie Not Found</h1>
            <p className="text-[var(--color-textSecondary)]">
              Sorry, we couldn't find the movie you're looking for.
            </p>
            <button
              className="mt-4 px-6 py-2 bg-[var(--color-primary)] text-white rounded hover:bg-opacity-80 transition"
              onClick={() => navigate("/movies")}
            >
              Back to Movies
            </button>
          </section>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="bg-[var(--color-background)] text-[var(--color-textPrimary)] min-h-screen flex flex-col">
      <Header />
      <main className="pt-16 flex-grow">
        <section className="py-12 max-w-7xl mx-auto px-4 md:px-6">
          <button
            className="mb-6 px-4 py-2 bg-[var(--color-primary)] text-white rounded hover:bg-opacity-80 transition"
            onClick={() => navigate("/movies")}
          >
            Back to Movies
          </button>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Poster */}
            <div className="md:col-span-1">
              <img
                src={movie.poster}
                alt={movie.title}
                className="w-full h-auto rounded-lg shadow-md"
              />
            </div>
            {/* Movie Info */}
            <div className="md:col-span-2">
              <h1 className="text-3xl font-bold mb-4">
                {movie.title} ({movie.year})
              </h1>
              <p className="text-sm text-[var(--color-textSecondary)] mb-4">
                <strong>Genre:</strong> {movie.genre}
              </p>
              <p className="text-base mb-6">{movie.describe}</p>
              {/* Get Ticket Button */}
              {movie.id < 100 && (
                <button
                  className="mb-6 px-6 py-3 bg-gradient-to-r from-green-400 to-green-500 text-white text-xl font-medium rounded-xl border-2 border-green-600 shadow-sm hover:from-green-500 hover:to-green-600 hover:shadow-md hover:scale-102 transition-all duration-500"
                >
                  Get Ticket
                </button>
              )}
              {/* Trailer Placeholder */}
              <div className="mb-6">
                <h2 className="text-xl font-semibold mb-2">Trailer</h2>
                <div className="aspect-w-16 aspect-h-9">
                  <iframe
                    className="w-full h-64 rounded-lg"
                    src="https://www.youtube.com/embed/dQw4w9WgXcQ" // Placeholder YouTube link
                    title={`${movie.title} Trailer`}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  ></iframe>
                </div>
              </div>
              {/* Additional Info */}
              <div>
                <h2 className="text-xl font-semibold mb-2">Additional Info</h2>
                <p className="text-sm text-[var(--color-textSecondary)]">
                  <strong>Release Year:</strong> {movie.year}
                </p>
                <p className="text-sm text-[var(--color-textSecondary)]">
                  <strong>Status:</strong>{" "}
                  {movie.id < 100 ? "Now Showing" : "Coming Soon"}
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default MovieDetail;
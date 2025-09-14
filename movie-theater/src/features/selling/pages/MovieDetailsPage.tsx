// src/features/selling/pages/MovieDetailsPage.tsx

import { Button } from "@/components/ui/button";
import {
    faArrowLeft,
    faBookOpen,
    faCertificate,
    faCheck,
    faClock,
    faSpinner,
    faStar,
    faTicketAlt,
    faVideo
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import React, { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../../app/hooks";
import type { Showtime } from "../../../types"; // Import kiểu Showtime đã được làm sạch
import {
  fetchMovieDetailsAndShowtimes,
  selectShowtime,
} from "../sellingSlice";

const MovieDetailsPage: React.FC = () => {
    const { movieId } = useParams<{ movieId: string }>();
    const navigate = useNavigate();
    const dispatch = useAppDispatch();

    const {
        selectedMovie: film, // Dữ liệu gốc từ API với đầy đủ chi tiết
        showtimes,           // Danh sách suất chiếu đã được làm sạch
        selectedShowtime,    // Suất chiếu đang được chọn
        status,
        error,
    } = useAppSelector((state) => state.selling);
    console.log(
        '%c[MovieDetailsPage] Component Rendered', 
        'color: green;',
        { selectedShowtimeFromRedux: selectedShowtime }
    );
    useEffect(() => {
        if (movieId) {
            dispatch(fetchMovieDetailsAndShowtimes(movieId));
        } else {
            console.error("Movie ID is missing from URL parameter.");
            navigate("/app/employee/dashboard", { replace: true });
        }
    }, [movieId, dispatch, navigate]);

    const handleShowtimeSelect = (showtime: Showtime) => {
        // LOG 6: Ghi lại hành động dispatch
        console.log(
            '%c[MovieDetailsPage] Dispatching selectShowtime with:', 
            'color: blue; font-weight: bold;', 
            showtime
        );
        dispatch(selectShowtime(showtime));
    };

    const handleProceedToSeatSelection = () => {
        if (film && selectedShowtime) {
            navigate(`/app/employee/showtimes/${selectedShowtime.id}/seats`);
        } else {
            alert("Please select a showtime to proceed.");
        }
    };

    // --- Render States ---
    if (status === 'loading' && !film) {
        return (
            <div className="content-section p-6 flex items-center justify-center min-h-screen">
                <div className="text-center">
                    <FontAwesomeIcon icon={faSpinner} spin size="3x" className="text-orange-500 mb-4" />
                    <p className="text-gray-600 dark:text-gray-400 text-lg">Loading movie details...</p>
                </div>
            </div>
        );
    }
  
    if (status === 'failed') {
        return <div className="p-6 text-center text-red-500">Error: {error}</div>;
    }
  
    if (!film) {
        return (
            <div className="content-section p-6 flex items-center justify-center min-h-screen">
                <div className="text-center">
                    <h2 className="text-2xl font-bold mb-4">Movie not found</h2>
                    <Button onClick={() => navigate("/app/employee/dashboard")}>Back to Film Selection</Button>
                </div>
            </div>
        );
    }

    // --- Render Component chính ---
    return (
        <div className="content-section p-6 max-w-7xl mx-auto">
            <div className="flex items-center mb-8">
                <Button className="mr-4 p-2.5 rounded-full bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105" onClick={() => navigate("/app/employee/dashboard")}>
                    <FontAwesomeIcon icon={faArrowLeft} className="text-xl" />
                </Button>
                <div>
                    <h2 className="text-3xl font-bold text-gray-800 font-title dark:text-gray-100">Movie Detail & Showtime</h2>
                </div>
            </div>

            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden dark:bg-gray-800 dark:border-gray-700">
                <div className="lg:flex">
                    <div className="lg:w-1/3 relative">
                        <div className="aspect-[2/3] lg:aspect-auto lg:h-full">
                            <img src={film.poster} alt={`${film.title} Poster`} className="w-full h-full object-cover" />
                        </div>
                    </div>

                    <div className="p-8 lg:w-2/3 lg:flex lg:flex-col">
                        <div className="mb-6">
                            <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 dark:text-gray-100 mb-3 leading-tight">{film.title}</h1>
                            <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600 dark:text-gray-400 mb-4">
                                <div className="flex items-center bg-gray-100 dark:bg-gray-700 px-3 py-1 rounded-full"><FontAwesomeIcon icon={faCertificate} className="mr-2 text-orange-500" /><span className="font-medium">{film.rating }</span></div>
                                <div className="flex items-center bg-gray-100 dark:bg-gray-700 px-3 py-1 rounded-full"><FontAwesomeIcon icon={faClock} className="mr-2 text-orange-500" /><span>{film.duration} min</span></div>
                                {film.rating && <div className="flex items-center bg-yellow-50 dark:bg-yellow-900/20 px-3 py-1 rounded-full"><FontAwesomeIcon icon={faStar} className="text-yellow-500 mr-2" /><span className="font-medium text-yellow-700 dark:text-yellow-400">{film.rating.toFixed(1)}</span></div>}
                            </div>
                            <div className="flex flex-wrap gap-2 mb-6">
                                {Array.isArray(film.genres) && film.genres.map(genre => (
                                    <span key={genre} className="bg-blue-50 text-blue-700 text-sm font-medium px-3 py-1.5 rounded-full border border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-800">{genre}</span>
                                ))}
                            </div>
                        </div>

                        <div className="mb-8 flex-grow">
                            <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-3 flex items-center"><FontAwesomeIcon icon={faBookOpen} className="mr-3 text-orange-500" />Synopsis</h3>
                            <p className="text-gray-700 dark:text-gray-300 leading-relaxed text-base">{film.content}</p>
                        </div>

                        <div className="mt-auto">
                            <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-4 flex items-center"><FontAwesomeIcon icon={faVideo} className="mr-3 text-orange-500" />Available Showtimes</h3>
                            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 mb-6">
                                {showtimes.length > 0 ? showtimes.map((st) => (
                                    <Button
                                        key={st.id}
                                        className={`relative p-4 text-center rounded-xl border-2 transition-all duration-300 transform hover:scale-105 ${st.id === selectedShowtime?.id ? "bg-orange-500 text-white border-orange-500 shadow-lg dark:bg-orange-600" : "bg-white text-gray-700 border-gray-200 hover:border-orange-300 hover:bg-orange-50 dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600 dark:hover:bg-gray-600 dark:hover:border-orange-500"}`}
                                        onClick={() => handleShowtimeSelect(st)}
                                    >
                                        <div className="font-semibold text-lg">{new Date(st.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })}</div>
                                        {st.id === selectedShowtime?.id && (
                                            <div className="absolute -top-2 -right-2 bg-orange-600 text-white rounded-full w-6 h-6 flex items-center justify-center"><FontAwesomeIcon icon={faCheck} className="text-xs" /></div>
                                        )}
                                    </Button>
                                )) : (
                                    <p className="col-span-full text-center text-gray-500">No showtimes available for today.</p>
                                )}
                            </div>
                            <Button
                                className={`w-full py-4 px-6 rounded-xl font-semibold text-lg transition-all duration-300 flex items-center justify-center space-x-3 ${selectedShowtime ? "from-orange-400 to-orange-600 gradient-bg text-white hover:shadow-lg transform hover:-translate-y-0.5" : "bg-gray-200 text-gray-500 cursor-not-allowed dark:bg-gray-700 dark:text-gray-400"}`}
                                onClick={handleProceedToSeatSelection}
                                disabled={!selectedShowtime}
                            >
                                <FontAwesomeIcon icon={faTicketAlt} className="text-xl" />
                                <span>Proceed to Seat Selection</span>
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MovieDetailsPage;
// src/features/selling/pages/FilmSelectionPage.tsx

import { Button } from "@/components/ui/button";
import {
    faArrowUp,
    faFilm,
    faSearch,
    faSpinner,
    faTimes,
    faUndo
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import React, { useEffect, useMemo, useState } from 'react';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import FilmCard from '../components/FilmCard';
import { fetchMoviesWithShowtimesToday, resetSellingFlow  } from '../sellingSlice';

const FilmSelectionPage: React.FC = () => {
    // --- Redux State Management ---
    const dispatch = useAppDispatch();
    // Lấy `movies` (đã được chuyển đổi thành kiểu Film[]) từ Redux state
    const { movies: films, status, error } = useAppSelector((state) => state.selling);
    const isLoading = status === 'loading';

    // --- Local UI State ---
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedGenre, setSelectedGenre] = useState('');
    const [showScrollToTop, setShowScrollToTop] = useState(false);
    useEffect(() => {
        console.log('%c[FilmSelectionPage] Component Mounted. Dispatching resetSellingFlow...', 'color: red; font-weight: bold;');
        // Luôn reset luồng bán vé khi nhân viên quay lại trang dashboard
        dispatch(resetSellingFlow());
    }, [dispatch]); // Dependency array là [dispatch] để đảm bảo chỉ chạy MỘT LẦN khi component được mount.

    // --- Effects ---
    useEffect(() => {
        // Chỉ gọi API nếu trong state chưa có phim
        if (films.length === 0) {
            dispatch(fetchMoviesWithShowtimesToday());
        }
    }, [dispatch, films.length]);

    useEffect(() => {
        const handleScroll = () => { setShowScrollToTop(window.scrollY > 200); };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    // --- Handlers ---
    const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => { setSearchTerm(e.target.value); };
    const handleGenreChange = (genre: string) => { setSelectedGenre(genre === selectedGenre ? '' : genre); };
    const clearFilters = () => { setSearchTerm(''); setSelectedGenre(''); };

    // --- Memoized Calculations ---
    const allGenres = useMemo(() => {
        if (!films || films.length === 0) return [];
        // Dữ liệu `films` đã được làm sạch trong slice, nên `genres` là một mảng string[]
        const genresSet = new Set(films.flatMap(film => film.genres));
        return Array.from(genresSet).sort();
    }, [films]);

    const filteredFilms = useMemo(() => {
        return films.filter(film => {
            const filmTitle = film.title || '';
            const filmGenres = film.genres || [];
            
            const matchesSearch = filmTitle.toLowerCase().includes(searchTerm.toLowerCase()) || 
                                  filmGenres.some(g => g.toLowerCase().includes(searchTerm.toLowerCase()));

            const matchesGenre = !selectedGenre || filmGenres.includes(selectedGenre);
            
            return matchesSearch && matchesGenre;
        });
    }, [films, searchTerm, selectedGenre]);

    const hasActiveFilters = searchTerm !== '' || selectedGenre !== '';

    // --- Sub-component for rendering main content area ---
    const renderContent = () => {
        if (isLoading && films.length === 0) {
            return (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {Array.from({ length: 8 }).map((_, index) => (
                        <div key={`skeleton-${index}`} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden dark:bg-gray-800 dark:border-gray-700 animate-pulse">
                            <div className="aspect-[2/3] bg-gray-200 dark:bg-gray-700"></div>
                            <div className="p-4">
                                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded mb-2 w-full"></div>
                                <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-3/4"></div>
                            </div>
                        </div>
                    ))}
                </div>
            );
        }

        if (status === 'failed') {
            return (
                <div className="text-center py-16 px-6 bg-red-50 dark:bg-red-900/20 rounded-xl">
                    <h3 className="text-xl font-semibold mb-2 text-red-700 dark:text-red-300">Oops! Something went wrong.</h3>
                    <p className="text-red-600 dark:text-red-400">Could not load the film selection. Please try again later.</p>
                    {error && <p className="text-sm text-red-500 dark:text-red-500 mt-2">Error details: {error}</p>}
                </div>
            );
        }

        if (filteredFilms.length > 0) {
            return (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 animate-fade-in" id="film-grid-selling">
                    {filteredFilms.map((film, index) => (
                        <div key={film.id} className="transform transition-all duration-300" style={{ animationDelay: `${index * 50}ms` }}>
                            {/* CẬP NHẬT: Truyền film.showtimes vào prop showtimes */}
                            <FilmCard film={film} showtimes={film.showtimes || []} />
                        </div>
                    ))}
                </div>
            );
        }

        return (
            <div className="text-center py-16">
                <div className="max-w-md mx-auto">
                    <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6 dark:bg-gray-700">
                        <FontAwesomeIcon icon={faFilm} className="text-gray-400 text-3xl dark:text-gray-500" />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-100 mb-2">No films found</h3>
                    <p className="text-gray-600 dark:text-gray-400 mb-6">No films match your current filters. Try adjusting your search or genre selection.</p>
                    {hasActiveFilters && (
                        <Button onClick={clearFilters} className="from-orange-400 to-orange-600 gradient-bg text-white py-2 px-6 rounded-lg hover:opacity-90 transition duration-300 font-medium inline-flex items-center">
                            <FontAwesomeIcon icon={faUndo} className="mr-2" />Clear All Filters
                        </Button>
                    )}
                </div>
            </div>
        );
    };

    return (
        <div className="content-section p-6 min-h-screen">
            {/* Header Section */}
            <div className="mb-8">
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-6">
                    <div className="mb-4 lg:mb-0">
                        <h2 className="text-3xl font-bold text-gray-800 font-title mb-2 dark:text-gray-100">Select Film to Sell Tickets</h2>
                        <p className="text-gray-600 dark:text-gray-400">Choose from our current movie selection</p>
                    </div>
                    <div className="relative">
                        <input type="text" placeholder="Search films or genres..." className="pl-12 pr-10 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 w-full lg:w-80 input dark:bg-gray-700 dark:border-gray-600 dark:text-gray-100 transition-all duration-200" value={searchTerm} onChange={handleSearchChange} />
                        <FontAwesomeIcon icon={faSearch} className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500" />
                        {searchTerm && (
                            <Button onClick={() => setSearchTerm('')} className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300 transition-colors duration-200 p-0 h-auto" variant="ghost" aria-label="Clear Search">
                                <FontAwesomeIcon icon={faTimes} />
                            </Button>
                        )}
                    </div>
                </div>
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 dark:bg-gray-800 dark:border-gray-700">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4">
                        <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-2 sm:mb-0">Filter by Genre</h3>
                        {hasActiveFilters && (
                            <Button onClick={clearFilters} className="text-orange-600 hover:text-orange-800 dark:text-orange-400 dark:hover:text-orange-300 text-sm font-medium transition-colors duration-200 flex items-center" variant="ghost">
                                <FontAwesomeIcon icon={faUndo} className="mr-1" />Clear Filters
                            </Button>
                        )}
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {allGenres.map(genre => (
                            <Button key={genre} onClick={() => handleGenreChange(genre)} className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 transform hover:scale-105 ${selectedGenre === genre ? 'bg-orange-500 text-white shadow-md hover:bg-orange-600 dark:bg-orange-600 dark:hover:bg-orange-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600'}`}>
                                {genre}
                            </Button>
                        ))}
                    </div>
                </div>
                <div className="mt-4 flex items-center justify-between">
                    <p className="text-gray-600 dark:text-gray-400">
                        {isLoading ? (
                            <span className="flex items-center"><FontAwesomeIcon icon={faSpinner} spin className="mr-2" />Loading films...</span>
                        ) : (
                            <>
                                Showing <span className="font-semibold text-orange-600 dark:text-orange-400">{filteredFilms.length}</span> of{' '}
                                <span className="font-semibold">{films.length}</span> films
                                {hasActiveFilters && <span className="text-gray-500 dark:text-gray-400 ml-2">(filtered)</span>}
                            </>
                        )}
                    </p>
                </div>
            </div>

            {renderContent()}

            {showScrollToTop && (
                <div className="fixed bottom-6 right-6 z-10">
                    <div className="bg-white dark:bg-gray-900 rounded-full shadow-lg border border-gray-200 dark:border-gray-700 p-1 transition-all">
                        <Button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="w-10 h-10 rounded-full flex items-center justify-center transition duration-300 hover:scale-110 bg-orange-500 text-white hover:bg-orange-600 dark:bg-orange-400 dark:text-gray-900 dark:hover:bg-orange-300" title="Scroll to top" size="icon">
                            <FontAwesomeIcon icon={faArrowUp} className="text-xl" />
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default FilmSelectionPage;
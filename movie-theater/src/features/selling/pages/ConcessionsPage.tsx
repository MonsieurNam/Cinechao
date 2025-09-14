// src/features/selling/pages/ConcessionsPage.tsx

import {
    faArrowLeft,
    faChevronRight,
    faFire,
    faMinusCircle,
    faPlusCircle,
    faShoppingCart,
    faSpinner,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import React, { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../../app/hooks";
import ProgressSteps from "../../../shared/components/ui/ProgressSteps";
import type { Concession } from "../../../types";
// import { releaseHeldSeats } from "../sellingSlice"; // <-- KHÔNG CẦN NỮA
import { addConcessionItem, fetchFoodAndDrinks, removeConcessionItem, fetchMovieDetailsAndShowtimes, fetchSeatMap } from "../sellingSlice";
// import HoldTimer from "../components/HoldTimer"; // <-- KHÔNG CẦN NỮA

interface ConcessionItemCardProps {
    item: Concession;
    currentQuantity: number;
    onAddItem: () => void;
    onRemoveItem: () => void;
}

const ConcessionItemCard: React.FC<ConcessionItemCardProps> = ({
    item,
    currentQuantity,
    onAddItem,
    onRemoveItem,
}) => {
    // ... nội dung component này không thay đổi ...
    const isPopular = item.name.toLowerCase().includes("combo") || item.name.toLowerCase().includes("popcorn");

    return (
        <div className="group bg-white dark:bg-gray-800 rounded-xl shadow-lg hover:shadow-2xl overflow-hidden flex flex-col h-full border-2 border-transparent hover:border-orange-200 dark:hover:border-orange-800 transition-all duration-300 transform hover:-translate-y-1 relative">
            {isPopular && (
                <div className="absolute top-3 left-3 z-10 px-2 py-1 rounded-full text-xs font-bold text-white bg-gradient-to-r from-red-500 to-red-600">
                    <FontAwesomeIcon icon={faFire} className="mr-1" />POPULAR
                </div>
            )}
            {currentQuantity > 0 && (
                <div className="absolute top-3 right-3 z-10 bg-orange-600 text-white rounded-full w-8 h-8 flex items-center justify-center font-bold text-sm shadow-lg">{currentQuantity}</div>
            )}
            {item.imageUrl ? (
                <div className="relative overflow-hidden">
                    <img src={item.imageUrl} alt={item.name} className="w-full h-40 object-cover group-hover:scale-110 transition-transform duration-500" />
                </div>
            ) : (
                <div className="relative overflow-hidden bg-gray-100 dark:bg-gray-700 h-40 flex items-center justify-center">
                    <FontAwesomeIcon icon={faShoppingCart} className="text-gray-300 dark:text-gray-500 text-4xl" />
                </div>
            )}
            <div className="p-5 flex-grow flex flex-col">
                <h3 className="text-lg font-bold text-gray-800 dark:text-gray-100 group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors duration-200 mb-3">{item.name}</h3>
                <div className="flex items-center justify-between mb-4">
                    <span className="text-2xl font-black text-orange-600 dark:text-orange-400">${item.price.toFixed(2)}</span>
                </div>
                <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 line-clamp-2 flex-grow">Freshly made with premium ingredients for the perfect movie experience.</p>
            </div>
            <div className="p-5 bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-800">
                <div className="flex items-center justify-between">
                    <span className="text-gray-800 dark:text-gray-100 font-semibold">Quantity</span>
                    <div className="flex items-center gap-3">
                        <button onClick={onRemoveItem} disabled={currentQuantity === 0} className="group/btn flex items-center justify-center w-10 h-10 text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 transition-colors duration-200">
                            <FontAwesomeIcon icon={faMinusCircle} className="text-2xl group-hover/btn:scale-110 transition-transform" />
                        </button>
                        <div className="flex items-center justify-center w-12 h-10 bg-white dark:bg-gray-700 rounded-lg shadow-inner">
                            <span className="text-xl font-bold text-gray-900 dark:text-gray-100">{currentQuantity}</span>
                        </div>
                        <button onClick={onAddItem} className="group/btn flex items-center justify-center w-10 h-10 text-green-600 hover:text-green-700 dark:text-green-400 dark:hover:text-green-300 transition-colors duration-200">
                            <FontAwesomeIcon icon={faPlusCircle} className="text-2xl group-hover/btn:scale-110 transition-transform" />
                        </button>
                    </div>
                </div>
                {currentQuantity > 0 && (
                    <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-600 flex justify-between items-center">
                        <span className="text-sm text-gray-600 dark:text-gray-400">Subtotal:</span>
                        <span className="text-lg font-bold text-orange-600 dark:text-orange-400">${(item.price * currentQuantity).toFixed(2)}</span>
                    </div>
                )}
            </div>
        </div>
    );
};


const ConcessionsPage: React.FC = () => {
    const navigate = useNavigate();
    const dispatch = useAppDispatch();
    const { showtimeId: paramShowtimeId, movieId: paramMovieId } = useParams<{ showtimeId: string; movieId: string }>();
    // const { heldSeats } = useAppSelector((state) => state.selling); // <-- KHÔNG CẦN NỮA
    const {
        selectedShowtime,
        selectedConcessions,
        totalAmount,
        selectedMovie,
        selectedSeats,
        foodAndDrinks,
        status,
        error,
    } = useAppSelector((state) => state.selling);

    const currentShowtimeId = selectedShowtime?.movieShowtimeId || (paramShowtimeId ? parseInt(paramShowtimeId) : undefined);
    const currentMovieId = selectedMovie?.movieId || paramMovieId;
    const isLoading = status === 'loading';
    
    useEffect(() => {
        const loadMissingData = async () => {
            if (currentMovieId && (!selectedMovie || selectedMovie.movieId !== currentMovieId) && status === 'idle') {
                console.log("ConcessionsPage: Fetching movie details and showtimes...");
                await dispatch(fetchMovieDetailsAndShowtimes(currentMovieId));
            }

            if (foodAndDrinks.length === 0 && status === 'idle') {
                console.log("ConcessionsPage: Fetching food and drinks...");
                await dispatch(fetchFoodAndDrinks());
            }

            if (!currentShowtimeId || selectedSeats.length === 0) { 
                console.warn("ConcessionsPage: Insufficient booking details (showtime or seats missing). Redirecting to dashboard.");
                navigate("/app/employee/dashboard", { replace: true });
            }
        };
        loadMissingData();
    }, [currentMovieId, currentShowtimeId, selectedMovie, selectedShowtime, selectedSeats.length, foodAndDrinks.length, navigate, dispatch, status]);

    const steps = [
        { id: "select-seats", label: "Select Seats" },
        { id: "concessions", label: "Concessions" },
        { id: "payment", label: "Payment" },
        { id: "confirmed", label: "Confirmed" },
    ];

    useEffect(() => {
        if (foodAndDrinks.length === 0) {
            dispatch(fetchFoodAndDrinks());
        }
    }, [dispatch, foodAndDrinks.length]);

    useEffect(() => {
        if (!currentShowtimeId) {
            console.warn("Showtime ID missing in ConcessionsPage. Redirecting to dashboard.");
            navigate("/app/employee/dashboard", { replace: true });
        }
    }, [currentShowtimeId, navigate]);

    const handleAddItem = (item: Concession) => {
        dispatch(addConcessionItem(item));
    };

    const handleRemoveItem = (itemId: string) => {
        dispatch(removeConcessionItem(itemId));
    };
    
    const handleProceedToPayment = () => {
        if (currentShowtimeId) {
            navigate(`/app/employee/showtimes/${currentShowtimeId}/payment`);
        }
    };

    // =================================================================
    // BƯỚC 2: HÀM NÀY ĐÃ ĐƯỢC THAY ĐỔI
    // Logic releaseHeldSeats đã được gỡ bỏ.
    // =================================================================
    const handleBackToSeats = () => {
        // Chỉ cần điều hướng, không cần dispatch releaseHeldSeats
        if (currentShowtimeId) {
            navigate(`/app/employee/showtimes/${currentShowtimeId}/seats`);
        }
    };

    const renderConcessionList = () => {
        if (isLoading && foodAndDrinks.length === 0) {
            return (
                <div className="text-center py-20">
                    <FontAwesomeIcon icon={faSpinner} spin size="3x" className="text-orange-500" />
                    <p className="mt-4 text-gray-600 dark:text-gray-400">Loading concessions...</p>
                </div>
            );
        }

        if (status === 'failed' && foodAndDrinks.length === 0) {
            return (
                <div className="text-center py-20 text-red-500 dark:text-red-400">
                    <h3 className="text-xl font-semibold mb-2">Could not load items.</h3>
                    <p>Error: {error}</p>
                </div>
            );
        }

        return (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {foodAndDrinks.map((concessionItem) => {
                    const selectedItemInCart = selectedConcessions.find(sc => sc.foodDrinkId === concessionItem.foodDrinkId);
                    const currentQuantity = selectedItemInCart ? selectedItemInCart.quantity : 0;
                    return (
                        <ConcessionItemCard
                            key={concessionItem.id}
                            item={concessionItem}
                            currentQuantity={currentQuantity}
                            onAddItem={() => handleAddItem(concessionItem)}
                            onRemoveItem={() => handleRemoveItem(concessionItem.id)}
                        />
                    );
                })}
            </div>
        );
    };

    return (
        <div className="content-section p-6 min-h-screen bg-gradient-to-br from-gray-50 via-gray-100 to-gray-200 dark:from-gray-900 dark:via-gray-800 dark:to-gray-700">
            <div className="bg-white/90 dark:bg-gray-900/90 backdrop-blur-xl shadow-md border-b border-gray-200 dark:border-gray-700">
                <div className="px-4 py-4 sm:px-6 flex items-center">
                    <button className="mr-3 p-2.5 rounded-full bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105" onClick={handleBackToSeats}>
                        <FontAwesomeIcon icon={faArrowLeft} className="text-sm" />
                    </button>
                    <div>
                        <h2 className="text-2xl sm:text-3xl font-black bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">Cinema Concessions</h2>
                        <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 font-medium">🍿 Enhance your movie experience!</p>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto">
                <div className="mb-8">
                    <ProgressSteps steps={steps} currentStepId="concessions" />
                </div>
                <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
                    <div className="xl:col-span-3">
                        <div className="mb-6">
                            <h3 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-2">🎬 Movie Theater Classics</h3>
                            <p className="text-gray-600 dark:text-gray-400">Fresh popcorn, ice-cold drinks, and unbeatable combo deals</p>
                        </div>
                        {renderConcessionList()}
                    </div>
                    <div className="xl:col-span-1">
                        <div className="sticky top-6">
                            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-100 dark:border-gray-700 overflow-hidden">
                                <div className="bg-gradient-to-r from-purple-600 via-purple-700 to-indigo-600 p-6 relative overflow-hidden">
                                    <h3 className="text-xl font-bold text-white flex items-center justify-between">
                                        <div className="flex items-center"><FontAwesomeIcon icon={faShoppingCart} className="mr-3 text-2xl" />Your Order</div>
                                    </h3>
                                </div>
                                <div className="p-6">
                                    {selectedConcessions.length > 0 ? (
                                        <div className="space-y-4 mb-6">
                                            {selectedConcessions.map((selectedItem) => (
                                                <div key={selectedItem.foodDrinkId} className="flex justify-between items-start p-3 bg-gray-50 dark:bg-gray-700 rounded-lg border border-gray-200 dark:border-gray-600">
                                                    <div className="flex-1">
                                                        <div className="font-semibold text-gray-800 dark:text-gray-200 mb-1">{selectedItem.foodDrinkName}</div>
                                                        <span className="text-sm text-gray-600 dark:text-gray-400">${selectedItem.pricePerItem.toFixed(2)} × {selectedItem.quantity}</span>
                                                    </div>
                                                    <div className="text-lg font-bold text-orange-600 dark:text-orange-400">${selectedItem.subtotal.toFixed(2)}</div>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="text-center py-8">
                                            <div className="text-6xl mb-4">🛒</div>
                                            <div className="text-gray-500 dark:text-gray-400 font-medium">Your cart is empty</div>
                                        </div>
                                    )}
                                    <div className="border-t-2 border-gray-200 dark:border-gray-600 pt-6">
                                        <div className="flex justify-between items-center p-4 bg-gradient-to-r from-orange-50 to-red-50 dark:from-orange-900/20 dark:to-red-900/20 rounded-xl border border-orange-200 dark:border-orange-800 mb-6">
                                            <span className="text-xl font-bold text-gray-800 dark:text-gray-100">Total:</span>
                                            <span className="text-2xl font-black text-orange-600 dark:text-orange-400">${totalAmount.toFixed(2)}</span>
                                        </div>
                                        <button className="w-full group bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white py-4 px-6 rounded-xl font-bold text-lg transition-all duration-300 flex items-center justify-center shadow-xl hover:shadow-2xl transform hover:scale-105" onClick={handleProceedToPayment}>
                                            <span>Continue to Payment</span>
                                            <FontAwesomeIcon icon={faChevronRight} className="ml-3 text-xl group-hover:translate-x-1 transition-transform duration-200" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            {/* <HoldTimer /> */} {/* <-- ĐÃ XÓA */}
        </div>
    );
};

export default ConcessionsPage;
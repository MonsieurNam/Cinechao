// src/features/selling/pages/PaymentPage.tsx

import { Button } from "@/components/ui/button";
import {
    faArrowLeft,
    faCheck,
    faCheckCircle,
    faClock,
    faCouch,
    faCreditCard,
    faExclamationCircle,
    faInfoCircle,
    faLock,
    faMoneyBillWave,
    faReceipt,
    faSearch,
    faShieldAlt,
    faSpinner,
    faTags,
    faTimes,
    faUserCheck,
    faUserTimes
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../../app/hooks";
import ProgressSteps from "../../../shared/components/ui/ProgressSteps";
import {
    checkPromotion,
    createSellingInvoice,
    setPaymentMethod,
    clearPromotion,
    fetchMovieDetailsAndShowtimes, 
    fetchSeatMap,
    releaseHeldSeats,
    holdSeatsForShowtime,
    updateInvoiceStatusToPaid,
    fetchVnpayUrl,
    updateSeatsToAvailable,
    updateSeatsToBooked,
    updateInventory,
    fetchCustomerAccountByPhone,
    clearCustomerAccount, 
    
} from "../sellingSlice";
import type { CreateInvoiceResponseFromAPI } from '@/services/selling';
import { toast, type Id as ToastId } from 'react-toastify'


const PaymentPage: React.FC = () => {
    const navigate = useNavigate();
    const dispatch = useAppDispatch();
    const [phoneNumber, setPhoneNumber] = useState("");
    const [promoCode, setPromoCode] = useState("");
    const { showtimeId: paramShowtimeId, movieId: paramMovieId } = useParams<{ showtimeId: string; movieId: string }>(); 
    const {
        selectedMovie,
        selectedShowtime,
        selectedSeats,
        selectedConcessions,
        totalAmount,
        appliedPromotion,
        paymentMethod,
        customerAccount,
        error,
        status,
        customerSearch,  // Add this
        promotionSearch  // Add this
    } = useAppSelector((state) => state.selling);
    const seatsSubtotal = useMemo(
        () => selectedSeats.reduce((sum, seat) => sum + seat.price, 0),
        [selectedSeats] // Chỉ tính lại khi selectedSeats thay đổi
    );

    // Sử dụng useMemo để tính tổng tiền đồ ăn/thức uống
    const concessionsSubtotal = useMemo(
        () => selectedConcessions.reduce((sum, item) => sum + item.subtotal, 0),
        [selectedConcessions] // Chỉ tính lại khi selectedConcessions thay đổi
    );

    const currentShowtimeId = selectedShowtime?.movieShowtimeId || (paramShowtimeId ? parseInt(paramShowtimeId) : undefined);
    const currentMovieId = selectedMovie?.movieId || paramMovieId; // Lấy currentMovieId
    const currentEmployeeAccountId = useAppSelector((state) => state.auth.user?.account_id);
    const steps = [
        { id: "select-seats", label: "Select Seats" },
        { id: "concessions", label: "Concessions" },
        { id: "payment", label: "Payment" },
        { id: "confirmed", label: "Confirmed" },
    ];
    const isLoading = status === 'loading';
    // NEW useEffect to fetch missing data if not available in Redux (e.g., after a refresh)
    useEffect(() => {
            const fetchDataIfNeeded = async () => {
                // LOG 10: Xem logic này có chạy không
                console.log('%c[PaymentPage] useEffect - Checking for missing data...', 'color: brown;');

                // Nếu thiếu selectedMovie HOẶC selectedShowtime
                if (currentMovieId && (!selectedMovie || !selectedShowtime)) {
                    console.log("%c[PaymentPage] Movie/Showtime details are missing. Refetching...", 'color: red; font-weight: bold;');
                    await dispatch(fetchMovieDetailsAndShowtimes(currentMovieId));
                }

                if (currentShowtimeId && selectedSeats.length === 0) {
                    // Logic này có thể không cần thiết nếu người dùng phải luôn đi từ trang ghế
                    // Nhưng nó hữu ích khi F5
                    console.log("%c[PaymentPage] Selected seats are missing. Refetching seat map...", 'color: red; font-weight: bold;');
                    await dispatch(fetchSeatMap(currentShowtimeId));
                }
            };
            fetchDataIfNeeded();
        }, [currentMovieId, currentShowtimeId, selectedMovie, selectedShowtime, selectedSeats.length, dispatch]);


    // NAVIGATION GUARD - Sẽ kích hoạt nếu dữ liệu vẫn thiếu sau khi useEffect chạy
    useEffect(() => {
        if (!selectedMovie || !selectedShowtime || selectedSeats.length === 0 || !currentEmployeeAccountId) { // selectedShowtime cần phải có vì nó chứa currentShowtimeId.
            console.warn("PaymentPage: Insufficient booking details or employee ID. Redirecting to dashboard.");
            navigate("/app/employee/dashboard", { replace: true });
        }
    }, [selectedMovie, selectedShowtime, selectedSeats.length, currentEmployeeAccountId, navigate]);


    const handleSearchCustomer = (e: React.FormEvent) => {
        e.preventDefault();
        if (phoneNumber.trim()) {
            dispatch(fetchCustomerAccountByPhone(phoneNumber.trim()));
        }
    };

    const handleClearCustomer = () => {
        dispatch(clearCustomerAccount());
        setPhoneNumber(""); // Xóa luôn SĐT đã nhập
    };
    
    // Handle promotion code submission
    const handlePromoCodeSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (promoCode.trim()) {
            dispatch(checkPromotion(promoCode.trim()));
        }
    };

    // Handle clearing the applied promotion
    const handleClearPromo = () => {
        dispatch(clearPromotion());
        setPromoCode("");
    };


     const handleCompleteBooking = async () => {
        console.log(
            '%c[PaymentPage] "Complete Booking" CLICKED! Checking conditions...', 
            'color: purple; font-weight: bold;',
            { 
                selectedMovie: !!selectedMovie,
                selectedShowtime: !!selectedShowtime,
                currentShowtimeId: currentShowtimeId,
                selectedSeatCount: selectedSeats.length,
                // Log thêm thông tin khách hàng để kiểm tra
                customerAccount: customerAccount 
            }
        );

        if (!selectedMovie || !selectedShowtime || !currentShowtimeId || selectedSeats.length === 0) {
            toast.error("Booking information is incomplete. Please check again.");
            console.error("[PaymentPage] Pre-flight check failed. Aborting.");
            return;
        }
        
        // --- Xử lý theo phương thức thanh toán ---
        
        if (paymentMethod === 'cash') {
            const bookingToastId: ToastId = toast.loading("Processing transaction...");
            let invoiceId = ''; 

            try {
                // Bước 1: Giữ ghế (Không đổi)
                toast.update(bookingToastId, { render: "Step 1/5: Holding seats..." });
                const holdAction = await dispatch(holdSeatsForShowtime({
                    showtimeId: currentShowtimeId,
                    seatIds: selectedSeats.map(s => s.seatId)
                }));
                if (holdSeatsForShowtime.rejected.match(holdAction)) {
                    throw new Error(holdAction.payload as string || 'Seats are already held.');
                }

                // Bước 2: Tạo hóa đơn PENDING
                toast.update(bookingToastId, { render: "Step 2/5: Creating invoice..." });

                // ***** THAY ĐỔI LOGIC QUAN TRỌNG *****
                const createInvoicePayload = {
                    // Nếu có customerAccount, dùng accountId của họ. Ngược lại, không gửi trường này.
                    accountId: customerAccount?.accountId || currentEmployeeAccountId, 
                    totalAmount: totalAmount,
                    useScore: 0,
                    paymentMethod: paymentMethod,
                    movieId: selectedMovie.movieId,
                    selectedSeatInfos: selectedSeats,
                    selectedConcessionInfos: selectedConcessions,
                    movieShowtimeId: selectedShowtime.movieShowtimeId,
                    status: 'pending' as const,
                    promotionId: appliedPromotion?.promotionId,
                };
                const createInvoiceAction = await dispatch(createSellingInvoice(createInvoicePayload));
                
                if (createSellingInvoice.rejected.match(createInvoiceAction)) {
                    throw new Error(createInvoiceAction.payload as string || 'Error creating invoice.');
                }
                invoiceId = createInvoiceAction.payload.invoice_id;

                // Bước 3: Cập nhật ghế -> 'booked' (Không đổi)
                toast.update(bookingToastId, { render: "Step 3/5: Confirming seats..." });
                const bookSeatsAction = await dispatch(updateSeatsToBooked(invoiceId));
                if (updateSeatsToBooked.rejected.match(bookSeatsAction)) {
                    throw new Error(bookSeatsAction.payload as string || 'Error confirming seats.');
                }

                // Bước 4: Cập nhật kho (Không đổi)
                if (selectedConcessions.length > 0) {
                    toast.update(bookingToastId, { render: "Step 4/5: Updating inventory..." });
                    const inventoryAction = await dispatch(updateInventory(invoiceId));
                    if (updateInventory.rejected.match(inventoryAction)) {
                        throw new Error(inventoryAction.payload as string || 'Error updating inventory.');
                    }
                }
                
                // Bước 5: Cập nhật trạng thái hóa đơn -> 'paid' (Không đổi)
                toast.update(bookingToastId, { render: "Step 5/5: Finalizing transaction..." });
                const updateStatusAction = await dispatch(updateInvoiceStatusToPaid(invoiceId));
                if (updateInvoiceStatusToPaid.rejected.match(updateStatusAction)) {
                    throw new Error(updateStatusAction.payload as string || 'Error finalizing invoice.');
                }
                
                // Giao dịch thành công (Không đổi)
                toast.update(bookingToastId, {
                    render: `Transaction successful!`, type: "success", isLoading: false, autoClose: 3000,
                });
                navigate(`/app/employee/confirmation?invoiceId=${invoiceId}`, { replace: true });

            } catch (error: any) {
                // Xử lý lỗi và dọn dẹp (Không đổi)
                toast.update(bookingToastId, {
                    render: `Error: ${error.message}. Attempting to recover...`, type: "error", isLoading: false, autoClose: 8000,
                });
                if (invoiceId) {
                    toast.warn("Attempting to release held seats...");
                    dispatch(updateSeatsToAvailable(invoiceId)); 
                }
            }
        }
        else if (paymentMethod === 'vnpay') {
            const bookingToastId: ToastId = toast.loading("Initializing VNPAY payment...");
            let invoiceIdForCleanup = '';

            try {
                // Bước 1: Giữ ghế (Không đổi)
                toast.update(bookingToastId, { render: "Step 1/3: Holding seats..." });
                const holdAction = await dispatch(holdSeatsForShowtime({
                    showtimeId: currentShowtimeId,
                    seatIds: selectedSeats.map(s => s.seatId)
                }));
                if (holdSeatsForShowtime.rejected.match(holdAction)) {
                    throw new Error(holdAction.payload as string || 'Seats are already held. Please choose again.');
                }

                // Bước 2: Tạo hóa đơn "PENDING"
                toast.update(bookingToastId, { render: "Step 2/3: Creating invoice..." });
                
                // ***** THAY ĐỔI LOGIC QUAN TRỌNG *****
                const createInvoicePayload = {
                    // Nếu có customerAccount, dùng accountId của họ. Ngược lại, không gửi trường này.
                    accountId: customerAccount?.accountId || currentEmployeeAccountId,
                    totalAmount: totalAmount,
                    useScore: 0,
                    paymentMethod: paymentMethod,
                    movieId: selectedMovie.movieId,
                    selectedSeatInfos: selectedSeats,
                    selectedConcessionInfos: selectedConcessions,
                    movieShowtimeId: selectedShowtime.movieShowtimeId,
                    status: 'pending' as const,
                    promotionId: appliedPromotion?.promotionId,
                    return_context: 'employee' as const,
                };
                const createInvoiceAction = await dispatch(createSellingInvoice(createInvoicePayload));

                if (createSellingInvoice.rejected.match(createInvoiceAction)) {
                    throw new Error(createInvoiceAction.payload as string || 'System error while creating invoice.');
                }
                const invoiceId = createInvoiceAction.payload.invoice_id;
                invoiceIdForCleanup = invoiceId;

                // Bước 3: Lấy URL thanh toán và chuyển hướng (Không đổi)
                toast.update(bookingToastId, { render: "Step 3/3: Getting payment link..." });
                const fetchUrlAction = await dispatch(fetchVnpayUrl(invoiceId));
                if (fetchVnpayUrl.rejected.match(fetchUrlAction)) {
                    throw new Error(fetchUrlAction.payload as string || 'Error creating VNPAY payment link.');
                }
                const { paymentUrl } = fetchUrlAction.payload;
                window.location.href = paymentUrl;

            } catch (error: any) {
                // Xử lý lỗi (Không đổi)
                toast.update(bookingToastId, {
                    render: `Error: ${error.message}`, type: "error", isLoading: false, autoClose: 7000,
                });
                if (invoiceIdForCleanup) {
                    toast.warn("Attempting to release held seats...");
                    dispatch(updateSeatsToAvailable(invoiceIdForCleanup)); 
                }
            }
        }
    };
    return (
        <div className="content-section p-6 min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
            {/* Header Section */}
            <div className="bg-white/95 dark:bg-gray-900/90 backdrop-blur-lg shadow-md border-b border-gray-200 dark:border-gray-700 mb-8 rounded-lg">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between py-4">
                        <Button
                            className="mr-3 p-2.5 rounded-full bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
                            onClick={() => navigate(-1)}
                        >
                            <FontAwesomeIcon icon={faArrowLeft} className="text-sm" />
                        </Button>
                        <div className="flex-1 min-w-0">
                            <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white truncate">
                                Payment & Review
                            </h2>
                            <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400">
                                Complete your booking securely
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content Grid (Payment Options + Order Summary) */}
            <div className="max-w-6xl mx-auto">
                {/* Progress Steps */}
                <div className="mb-8">
                    <ProgressSteps steps={steps} currentStepId="payment" />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left Column: Promotion and Payment Method Sections */}
                    <div className="lg:col-span-2 space-y-8">
                        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 dark:bg-gray-800 dark:border-gray-700 transform hover:shadow-xl transition-all duration-300">
                            <div className="bg-gradient-to-r from-indigo-500 to-indigo-600 p-6">
                                <h3 className="text-xl font-bold text-white flex items-center">
                                    <FontAwesomeIcon icon={faUserCheck} className="mr-3" />
                                    Customer Information (Optional)
                                </h3>
                                <p className="text-indigo-100 mt-1">
                                    Search for a member to apply points or promotions.
                                </p>
                            </div>
                            <div className="p-6">
                                {/* Nếu chưa có khách hàng nào được chọn, hiển thị form tìm kiếm */}
                                {!customerAccount && (
                                    <form onSubmit={handleSearchCustomer} className="flex flex-col sm:flex-row gap-3">
                                        <div className="flex-1">
                                            <input
                                                type="tel"
                                                value={phoneNumber}
                                                onChange={(e) => setPhoneNumber(e.target.value)}
                                                placeholder="Enter customer's phone number..."
                                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors duration-200 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-100 dark:placeholder-gray-400"
                                            />
                                        </div>
                                        <Button
                                            type="submit"
                                            disabled={isLoading || !phoneNumber.trim()}
                                            className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-colors duration-200 flex items-center justify-center flex-shrink-0 disabled:opacity-50"
                                        >
                                            {isLoading && status === 'loading' ? 
                                                <FontAwesomeIcon icon={faSpinner} spin className="mr-2" /> : 
                                                <FontAwesomeIcon icon={faSearch} className="mr-2" />
                                            }
                                            Search
                                        </Button>
                                    </form>
                                )}

                                {/* Hiển thị lỗi nếu tìm kiếm thất bại VÀ chưa có khách hàng nào được chọn */}
                                {customerSearch.status === 'failed' && customerSearch.error && !customerAccount && (
                                    <p className="mt-2 text-red-600 text-sm flex items-center dark:text-red-400">
                                        <FontAwesomeIcon icon={faExclamationCircle} className="mr-1" />
                                        {customerSearch.error}
                                    </p>
                                )}

                                {/* Nếu tìm thấy khách hàng thành công, hiển thị thông tin */}
                                {customerAccount && (
                                    <div className="mt-4 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-700 rounded-xl flex items-center justify-between animate-fade-in">
                                        <div className="flex items-center">
                                            <FontAwesomeIcon icon={faUserCheck} className="text-green-500 text-3xl mr-4" />
                                            <div>
                                                <p className="font-bold text-gray-800 dark:text-gray-200">{customerAccount.fullName}</p>
                                                <p className="text-sm text-gray-600 dark:text-gray-400">{customerAccount.phoneNumber}</p>
                                            </div>
                                        </div>
                                        <Button onClick={handleClearCustomer} variant="ghost" className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-600 p-2 h-auto">
                                            <FontAwesomeIcon icon={faUserTimes} className="mr-2" />
                                            Remove
                                        </Button>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Promotion Section */}
                        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden dark:bg-gray-800 dark:border-gray-700 transform hover:shadow-xl transition-all duration-300">
                            <div className="bg-gradient-to-r from-orange-500 to-orange-600 p-6">
                                <h3 className="text-xl font-bold text-white flex items-center">
                                    <FontAwesomeIcon icon={faTags} className="mr-3" />
                                    Choose Promotion
                                </h3>
                                <p className="text-orange-100 mt-1">
                                    Select an available discount or enter a promotion code
                                </p>
                            </div>
                            <div className="p-6">
                                {/* Promo Code Search Form */}
                                <div className="mb-6 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-200 dark:from-blue-900/20 dark:to-indigo-900/20 dark:border-blue-800">
                                    <h4 className="font-semibold text-gray-800 mb-3 dark:text-gray-200 flex items-center">
                                        <FontAwesomeIcon
                                            icon={faSearch}
                                            className="mr-2 text-blue-600 dark:text-blue-400"
                                        />
                                        Have a Promotion Code?
                                    </h4>
                                    <form
                                        onSubmit={handlePromoCodeSubmit}
                                        className="flex flex-col sm:flex-row gap-3"
                                    >
                                        <div className="flex-1">
                                            <input
                                                type="text"
                                                value={promoCode}
                                                onChange={(e) => setPromoCode(e.target.value)}
                                                placeholder="Enter promotion code (e.g., BUY1GET1)"
                                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200 dark:bg-gray-800 dark:border-gray-600 dark:text-gray-100 dark:placeholder-gray-400"
                                            />
                                        </div>
                                        <Button
                                            type="submit"
                                            disabled={isLoading}
                                            className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors duration-200 flex items-center justify-center flex-shrink-0"
                                        >
                                            {isLoading ?
                                                <FontAwesomeIcon icon={faSpinner} spin className="mr-2" /> :
                                                <FontAwesomeIcon icon={faCheck} className="mr-2" />
                                            }
                                            Apply
                                        </Button>
                                    </form>
                                    {promotionSearch.status === 'failed' && promotionSearch.error && !appliedPromotion && (
                                        <p className="mt-2 text-red-600 text-sm flex items-center dark:text-red-400">
                                            <FontAwesomeIcon icon={faExclamationCircle} className="mr-1" />
                                            {promotionSearch.error}
                                        </p>
                                    )}
                                    {status === 'succeeded' && appliedPromotion && (
                                        <p className="mt-2 text-green-600 text-sm flex items-center dark:text-green-400">
                                            <FontAwesomeIcon icon={faCheckCircle} className="mr-1" />
                                            Applied: <strong>{appliedPromotion.title}</strong> (Discount: ${appliedPromotion.discountLevel.toFixed(2)})
                                            <Button onClick={handleClearPromo} variant="ghost" size="sm" className="ml-2 text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-600">
                                                <FontAwesomeIcon icon={faTimes} /> Clear
                                            </Button>
                                        </p>
                                    )}
                                    <div className="mt-3 text-xs text-gray-600 dark:text-gray-400">
                                        <p>
                                            <FontAwesomeIcon
                                                icon={faInfoCircle}
                                                className="mr-1 text-blue-600 dark:text-blue-400"
                                            />
                                            <strong>Sample code:</strong> BUY1GET1
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Payment Method Section */}
                        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden dark:bg-gray-800 dark:border-gray-700 transform hover:shadow-xl transition-all duration-300">
                            <div className="bg-gradient-to-r from-blue-500 to-blue-600 p-6">
                                <h3 className="text-xl font-bold text-white flex items-center">
                                    <FontAwesomeIcon icon={faCreditCard} className="mr-3" />
                                    Payment Method
                                </h3>
                                <p className="text-blue-100 mt-1">
                                    Choose how you'd like to pay
                                </p>
                            </div>
                            <div className="p-6">
                                <div className="space-y-4" id="payment-methods-container">
                                    {/* Cash Option */}
                                    <div className="group relative">
                                        <input
                                            id="payment-cash"
                                            name="payment-method"
                                            type="radio"
                                            value="cash"
                                            className="sr-only"
                                            checked={paymentMethod === "cash"}
                                            onChange={(e) => dispatch(setPaymentMethod(e.target.value as 'cash' | 'card' | 'momo'))}
                                        />
                                        <label
                                            htmlFor="payment-cash"
                                            className={`flex items-center p-5 border-2 rounded-xl cursor-pointer transition-all duration-200 transform hover:scale-[1.02] ${
                                                paymentMethod === "cash"
                                                    ? "border-orange-500 bg-orange-50 dark:bg-orange-900/20 dark:border-orange-400 shadow-md"
                                                    : "border-gray-200 hover:border-orange-300 dark:border-gray-600 dark:hover:border-orange-500 hover:bg-gray-50 dark:hover:bg-gray-700"
                                            }`}
                                        >
                                            <div
                                                className={`flex items-center justify-center w-5 h-5 border-2 rounded-full mr-4 transition-colors duration-200 ${
                                                    paymentMethod === "cash"
                                                        ? "border-orange-500 bg-orange-500"
                                                        : "border-gray-300 dark:border-gray-600"
                                                }`}
                                            >
                                                {paymentMethod === "cash" && (
                                                    <div className="w-2 h-2 bg-white rounded-full"></div>
                                                )}
                                            </div>
                                            <div className="flex items-center">
                                                <div className="flex items-center justify-center w-10 h-10 bg-green-100 rounded-lg mr-4 dark:bg-green-900/30">
                                                    <FontAwesomeIcon
                                                        icon={faMoneyBillWave}
                                                        className="text-green-600 dark:text-green-400"
                                                    />
                                                </div>
                                                <div>
                                                    <span className="font-medium text-gray-800 dark:text-gray-200">
                                                        Cash at Counter
                                                    </span>
                                                    <p className="text-sm text-gray-600 dark:text-gray-400">
                                                        Pay with cash when you arrive
                                                    </p>
                                                </div>
                                            </div>
                                        </label>
                                    </div>

                                    <div className="group relative">
                                        <input
                                            id="payment-vnpay"
                                            name="payment-method"
                                            type="radio"
                                            value="vnpay"
                                            className="sr-only"
                                            checked={paymentMethod === "vnpay"}
                                            onChange={(e) => dispatch(setPaymentMethod(e.target.value as 'cash' | 'card' | 'momo' | 'vnpay'))}
                                        />
                                        <label
                                            htmlFor="payment-vnpay"
                                            className={`flex items-center p-5 border-2 rounded-xl cursor-pointer transition-all duration-200 transform hover:scale-[1.02] ${
                                                paymentMethod === "vnpay"
                                                    ? "border-orange-500 bg-orange-50 dark:bg-orange-900/20 dark:border-orange-400 shadow-md"
                                                    : "border-gray-200 hover:border-orange-300 dark:border-gray-600 dark:hover:border-orange-500 hover:bg-gray-50 dark:hover:bg-gray-700"
                                            }`}
                                        >
                                            <div
                                                className={`flex items-center justify-center w-5 h-5 border-2 rounded-full mr-4 transition-colors duration-200 ${
                                                    paymentMethod === "vnpay"
                                                        ? "border-orange-500 bg-orange-500"
                                                        : "border-gray-300 dark:border-gray-600"
                                                }`}
                                            >
                                                {paymentMethod === "vnpay" && (
                                                    <div className="w-2 h-2 bg-white rounded-full"></div>
                                                )}
                                            </div>
                                            <div className="flex items-center">
                                                <div className="flex items-center justify-center w-10 h-10 bg-cyan-100 rounded-lg mr-4 dark:bg-cyan-900/30">
                                                    <FontAwesomeIcon
                                                        icon={faCreditCard}
                                                        className="text-cyan-600 dark:text-cyan-400"
                                                    />
                                                </div>
                                                <div>
                                                    <span className="font-medium text-gray-800 dark:text-gray-200">
                                                        VNPAY Gateway
                                                    </span>
                                                    <p className="text-sm text-gray-600 dark:text-gray-400">
                                                        Thanh toán qua cổng VNPAY
                                                    </p>
                                                </div>
                                            </div>
                                        </label>
                                    </div>
                                </div>
                            </div>

                            {paymentMethod === "card" && (
                                <div
                                    id="payment-card-details"
                                    className="mt-6 p-6 bg-gray-50 rounded-xl border border-gray-200 dark:bg-gray-700 dark:border-gray-600 animate-fadeIn"
                                >
                                    <h4 className="font-semibold text-gray-800 mb-4 dark:text-gray-200 flex items-center">
                                        <FontAwesomeIcon
                                            icon={faLock}
                                            className="mr-2 text-green-600 dark:text-green-400"
                                        />
                                        Secure Card Details
                                    </h4>
                                    <div className="space-y-4">
                                        <div>
                                            <label
                                                htmlFor="card-number"
                                                className="block text-sm font-medium text-gray-700 mb-2 dark:text-gray-300"
                                            >
                                                Card Number
                                            </label>
                                            <input
                                                type="text"
                                                id="card-number"
                                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-colors duration-200 dark:bg-gray-800 dark:border-gray-600 dark:text-gray-100"
                                                placeholder="•••• •••• •••• ••••"
                                            />
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <label
                                                    htmlFor="expiry-date"
                                                    className="block text-sm font-medium text-gray-700 mb-2 dark:text-gray-300"
                                                >
                                                    Expiry Date
                                                </label>
                                                <input
                                                    type="text"
                                                    id="expiry-date"
                                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-colors duration-200 dark:bg-gray-800 dark:border-gray-600 dark:text-gray-100"
                                                    placeholder="MM/YY"
                                                />
                                            </div>
                                            <div>
                                                <label
                                                    htmlFor="cvv"
                                                    className="block text-sm font-medium text-gray-700 mb-2 dark:text-gray-300"
                                                >
                                                    CVV
                                                </label>
                                                <input
                                                    type="text"
                                                    id="cvv"
                                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-colors duration-200 dark:bg-gray-800 dark:border-gray-600 dark:text-gray-100"
                                                    placeholder="•••"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Right Column: Order Summary Section */}
                    <div className="lg:col-span-1">
                        {/* Sticky container for the summary */}
                        <div className="sticky top-6">
                            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden dark:bg-gray-800 dark:border-gray-700">
                                {/* Section Header */}
                                <div className="bg-gradient-to-r from-purple-500 to-purple-600 p-6">
                                    <h3 className="text-xl font-bold text-white flex items-center">
                                        <FontAwesomeIcon icon={faReceipt} className="mr-3" />
                                        Order Summary
                                    </h3>
                                </div>
                                {/* Section Content */}
                                <div className="p-6">
                                    {/* Movie, Showtime, Seats Summary */}
                                    <div className="mb-6 p-4 bg-gray-50 rounded-xl dark:bg-gray-700">
                                        {/* <h4 id="summary-movie-title" className="font-bold text-gray-800 mb-2 text-lg dark:text-gray-100">
                                            {selectedMovie?.movieNameVn || 'N/A'}
                                        </h4> */}
                                        <div className="space-y-1 text-sm">
                                            <p className="text-gray-600 dark:text-gray-400 flex items-center">
                                                <FontAwesomeIcon icon={faClock} className="mr-2 text-orange-500 dark:text-orange-400" />
                                                {selectedShowtime?.time || 'N/A'}
                                            </p>
                                            <p className="text-gray-600 dark:text-gray-400 flex items-center">
                                                <FontAwesomeIcon icon={faCouch} className="mr-2 text-orange-500 dark:text-orange-400" />
                                                Seats: {selectedSeats.map(s => s.seatCode).join(', ')}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Ticket Breakdown */}
                                    {seatsSubtotal > 0 && (
                                        <div id="summary-ticket-breakdown" className="mb-4 space-y-2">
                                            <h4 className="font-semibold text-gray-800 dark:text-gray-100">Tickets:</h4>
                                            {selectedSeats.map((seat) => (
                                                <div key={seat.seatId} className="flex justify-between items-center text-sm py-1">
                                                    <span className="text-gray-600 dark:text-gray-400">
                                                        {seat.seatCode} ({seat.type.charAt(0).toUpperCase() + seat.type.slice(1)})
                                                    </span>
                                                    <span className="font-medium text-gray-800 dark:text-gray-200">
                                                        ${(seat.price).toFixed(2)}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    {/* Concessions Breakdown */}
                                    {selectedConcessions.length > 0 && (
                                        <div id="summary-concessions-breakdown" className="mb-4 space-y-2">
                                            <h4 className="font-semibold text-gray-800 dark:text-gray-100">Concessions:</h4>
                                            {selectedConcessions.map((item) => (
                                                <div key={item.foodDrinkId} className="flex justify-between items-center text-sm py-1">
                                                    <span className="text-gray-600 dark:text-gray-400">
                                                        {item.foodDrinkName} x {item.quantity}
                                                    </span>
                                                    <span className="font-medium text-gray-800 dark:text-gray-200">
                                                        ${(item.subtotal).toFixed(2)}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    {/* Price Calculation Details */}
                                    <div className="border-t border-gray-200 pt-4 space-y-3 dark:border-gray-600">
                                        <div className="flex justify-between items-center text-sm">
                                            <span className="text-gray-600 dark:text-gray-400">Subtotal (Tickets & Concessions):</span>
                                            <span className="font-medium text-gray-800 dark:text-gray-200">
                                                ${(seatsSubtotal + concessionsSubtotal).toFixed(2)}
                                            </span>
                                        </div>
                                        {/* Discount (if promotion applied) */}
                                        {appliedPromotion && (
                                            <div className="flex justify-between items-center text-sm text-green-600 dark:text-green-400">
                                                <span>Discount ({appliedPromotion.title} )</span>
                                                <span className="font-medium">
                                                    -${((seatsSubtotal + concessionsSubtotal) * (appliedPromotion.discountLevel / 100)).toFixed(3)}
                                                </span>
                                            </div>
                                        )}
                                        {/* Final Total */}
                                        <div className="border-t border-gray-300 pt-3 mt-3 dark:border-gray-500">
                                            <div className="flex justify-between items-center">
                                                <span className="text-lg font-bold text-gray-800 dark:text-gray-100">Total:</span>
                                                <span id="summary-final-total" className="text-2xl font-bold text-orange-600 dark:text-orange-400">
                                                    ${(totalAmount).toFixed(2)}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                {/* Complete Booking Button Section */}
                                <div className="p-6 border-t border-gray-200 dark:border-gray-700">
                                    <Button
                                        id="confirm-payment-btn"
                                        className="w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white py-4 px-6 rounded-xl font-semibold text-lg shadow-lg hover:shadow-xl transform hover:scale-[1.02] transition-all duration-200 flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                                        onClick={handleCompleteBooking}
                                        disabled={isLoading || !selectedMovie || !selectedShowtime || selectedSeats.length === 0}
                                    >
                                        {isLoading ? (
                                            <><FontAwesomeIcon icon={faSpinner} spin className="mr-2" />Processing...</>
                                        ) : (
                                            <><FontAwesomeIcon icon={faLock} className="mr-2" />Complete Secure Booking<FontAwesomeIcon icon={faCheckCircle} className="ml-2" /></>
                                        )}
                                    </Button>
                                    <p className="text-xs text-gray-500 text-center mt-2 dark:text-gray-400">
                                        <FontAwesomeIcon icon={faShieldAlt} className="mr-1" />
                                        Your payment information is secured with SSL encryption
                                    </p>
                                </div>
                            </div>
                            {/* Booking Information Box */}
                            <div className="mt-6 p-4 bg-blue-50 rounded-xl border border-blue-200 dark:bg-blue-900/20 dark:border-blue-800">
                                <div className="flex items-start">
                                    <div className="flex items-center justify-center w-8 h-8 bg-blue-100 rounded-lg mr-3 flex-shrink-0 dark:bg-blue-900/40">
                                        <FontAwesomeIcon
                                            icon={faInfoCircle}
                                            className="text-blue-600 dark:text-blue-400"
                                        />
                                    </div>
                                    <div className="text-sm">
                                        <h4 className="font-semibold text-blue-800 mb-1 dark:text-blue-300">
                                            Booking Information
                                        </h4>
                                        <ul className="text-blue-700 space-y-1 dark:text-blue-400">
                                            <li>• Tickets are non-refundable after purchase</li>
                                            <li>• Please arrive 15 minutes before showtime</li>
                                            <li>• Bring a valid ID for verification</li>
                                            <li>• Food and drinks are available at concession</li>
                                        </ul>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PaymentPage;
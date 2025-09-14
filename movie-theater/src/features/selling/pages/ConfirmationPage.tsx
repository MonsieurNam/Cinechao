// src/features/selling/pages/ConfirmationPage.tsx

import { Button } from "@/components/ui/button";
import {
    faArrowLeft,
    faCalendarAlt,
    faCheckCircle,
    faClock,
    faCouch,
    faFilm,
    faInfoCircle,
    faMapMarkerAlt,
    faMugHot,
    faPlus,
    faPrint,
    faReceipt,
    faSpinner,
    faTags,
    faTicketAlt,
    faUser,
    faVideo,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import React, { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../../app/hooks";
import ProgressSteps from "../../../shared/components/ui/ProgressSteps";
import { fetchInvoiceDetailsForConfirmation, resetSellingFlow } from "../sellingSlice";

const ConfirmationPage: React.FC = () => {
    const navigate = useNavigate();
    const dispatch = useAppDispatch();
    const [searchParams] = useSearchParams();
    const invoiceId = searchParams.get("invoiceId");

    // Lấy dữ liệu và trạng thái fetch từ Redux state
    const { 
        confirmationDetails,
        status 
    } = useAppSelector((state) => state.selling);

    const steps = [
        { id: "select-seats", label: "Select Seats" },
        { id: "concessions", label: "Concessions" },
        { id: "payment", label: "Payment" },
        { id: "confirmed", label: "Confirmed" },
    ];

    // useEffect để fetch dữ liệu khi component được tải
    useEffect(() => {
        if (invoiceId) {
            // Khi có invoiceId, dispatch action để fetch dữ liệu từ API
            dispatch(fetchInvoiceDetailsForConfirmation(invoiceId));
        } else {
            // Nếu không có invoiceId trên URL, đây là truy cập bất hợp lệ
            console.warn("No invoiceId found in URL. Redirecting to dashboard.");
            navigate("/app/employee/dashboard", { replace: true });
        }

        // Cleanup function: sẽ được gọi khi component unmount (rời đi)
        // để dọn dẹp state, sẵn sàng cho giao dịch mới.
        return () => {
            dispatch(resetSellingFlow());
        };
    }, [invoiceId, dispatch, navigate]);

    const handleNewSale = () => {
        // `resetSellingFlow` sẽ được gọi trong cleanup, nhưng gọi lại để đảm bảo hành vi tức thì.
        dispatch(resetSellingFlow());
        navigate("/app/employee/dashboard");
    };
    
    const handleViewTicket = () => {
        if (confirmationDetails) {
            navigate(`/app/employee/ticket?invoiceId=${confirmationDetails.invoice.INVOICE_ID}`);
        }
    };

    const handleBackToDashboard = () => {
        navigate("/app/employee/dashboard");
    };

    // --- XỬ LÝ CÁC TRẠNG THÁI RENDER ---

    // Trạng thái 1: Đang tải dữ liệu
    if (status === 'loading') {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
                <div className="text-center">
                    <FontAwesomeIcon icon={faSpinner} spin size="3x" className="text-orange-500 mb-6" />
                    <p className="text-gray-600 dark:text-gray-400 text-lg">Loading Confirmation Details...</p>
                </div>
            </div>
        );
    }
  
    // Trạng thái 2: Lỗi hoặc không tìm thấy dữ liệu
    if (status === 'failed' || !confirmationDetails) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-red-50 dark:bg-gray-900 p-4">
                <div className="text-center bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-xl max-w-md w-full">
                    <FontAwesomeIcon icon={faInfoCircle} size="3x" className="text-red-500 mb-6" />
                    <h2 className="text-2xl font-bold mb-4 text-red-700 dark:text-red-400">Could Not Load Booking Details</h2>
                    <p className="text-gray-600 dark:text-gray-400 mb-8">The requested booking could not be found or an error occurred. Please check the invoice ID and try again.</p>
                    <Button onClick={handleBackToDashboard} className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg">
                        Back to Dashboard
                    </Button>
                </div>
            </div>
        );
    }
    
    // Trạng thái 3: Thành công, có dữ liệu để hiển thị
    // --- PHẦN HIỂN THỊ DỮ LIỆU (ĐƯỢC NÂNG CẤP) ---
    const { invoice, movie, showtime, seats, summary, food_drinks, promotion } = confirmationDetails;

    const formatDate = (dateString: string) => new Date(dateString).toLocaleDateString('vi-VN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    const formatDateTime = (dateString: string) => new Date(dateString).toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
    const formatTime = (dateString: string) => new Date(dateString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    
    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
            <div className="container mx-auto px-4 py-8">
                {/* Header */}
                <div className="flex items-center justify-between mb-8">
                    {/* ... Nút Back ... */}
                    <div className="text-sm font-mono text-gray-500 dark:text-gray-400">
                        Invoice #{invoice.INVOICE_ID}
                    </div>
                </div>

                <div className="max-w-4xl mx-auto">
                    <div className="mb-8">
                        <ProgressSteps steps={steps} currentStepId="confirmed" />
                    </div>

                    <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden dark:bg-gray-800 dark:border-gray-700 mb-8">
                        <div className="bg-gradient-to-r from-green-400 via-green-500 to-green-600 p-8 text-center text-white relative">
                            {/* ... Header thành công ... */}
                        </div>

                        <div className="p-8 space-y-8">
                            {/* --- THÔNG TIN CHUNG --- */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                {/* Cột trái: Thông tin phim & suất chiếu */}
                                <div className="bg-orange-50 dark:bg-orange-900/20 rounded-xl p-6 border border-orange-200 dark:border-orange-800/30">
                                    <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-4 flex items-center">
                                        <FontAwesomeIcon icon={faFilm} className="text-orange-500 mr-3" /> Movie Details
                                    </h3>
                                    <div className="space-y-4">
                                        <p className="font-semibold text-gray-800 dark:text-gray-200 text-lg">{movie.MOVIE_NAME_ENGLISH}</p>
                                        <p className="flex items-center text-gray-700 dark:text-gray-300"><FontAwesomeIcon icon={faCalendarAlt} className="mr-2 w-4 text-orange-500" /> {formatDate(showtime.START_TIME)}</p>
                                        <p className="flex items-center text-gray-700 dark:text-gray-300"><FontAwesomeIcon icon={faClock} className="mr-2 w-4 text-orange-500" /> {formatTime(showtime.START_TIME)}</p>
                                        <p className="flex items-center text-gray-700 dark:text-gray-300"><FontAwesomeIcon icon={faMapMarkerAlt} className="mr-2 w-4 text-orange-500" /> {showtime.ROOM_NAME}</p>
                                    </div>
                                </div>
                                
                                {/* Cột phải: Thông tin khách hàng */}
                                <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-6 border border-blue-200 dark:border-blue-800/30">
                                    <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-4 flex items-center">
                                        <FontAwesomeIcon icon={faUser} className="text-blue-500 mr-3" /> Customer Details
                                    </h3>
                                    <div className="space-y-2 text-gray-700 dark:text-gray-300">
                                        <p><strong>Name:</strong> {invoice.customer_name || 'N/A'}</p>
                                        <p><strong>Phone:</strong> {invoice.customer_phone || 'N/A'}</p>
                                        <p><strong>Email:</strong> {invoice.customer_email || 'N/A'}</p>
                                    </div>
                                </div>
                            </div>

                            {/* --- CHI TIẾT ĐẶT VÉ --- */}
                            <div className="bg-gray-50 dark:bg-gray-700/20 rounded-xl p-6 border border-gray-200 dark:border-gray-600/30">
                                <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-4 flex items-center">
                                    <FontAwesomeIcon icon={faTicketAlt} className="text-gray-500 mr-3" /> Booking Details
                                </h3>
                                <div className="space-y-4">
                                    {/* Ghế ngồi */}
                                    <div>
                                        <p className="font-semibold text-gray-700 dark:text-gray-200 mb-2 flex items-center">
                                            <FontAwesomeIcon icon={faCouch} className="mr-2 text-gray-400"/> Selected Seats ({seats.length})
                                        </p>
                                        <div className="flex flex-wrap gap-2">
                                            {seats.map((seat) => (
                                                <span key={seat.SEAT_ID} className="bg-gray-200 text-gray-800 text-sm px-3 py-1 rounded-full font-medium dark:bg-gray-600 dark:text-gray-200">
                                                    {seat.SEAT_CODE}
                                                </span>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Đồ ăn/thức uống */}
                                    {food_drinks.length > 0 && (
                                        <div>
                                            <p className="font-semibold text-gray-700 dark:text-gray-200 mb-2 flex items-center">
                                                <FontAwesomeIcon icon={faMugHot} className="mr-2 text-gray-400"/> Concessions
                                            </p>
                                            <ul className="list-disc list-inside text-gray-600 dark:text-gray-300">
                                                {food_drinks.map((item: any) => (
                                                    <li key={item.FOOD_DRINK_ID}>
                                                        {item.FOOD_DRINK_NAME} x {item.QUANTITY}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}
                                </div>
                            </div>
                            
                            {/* --- CHI TIẾT THANH TOÁN --- */}
                            <div className="bg-green-50 dark:bg-green-900/20 rounded-xl p-6 border border-green-200 dark:border-green-800/30">
                                <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-4 flex items-center">
                                    <FontAwesomeIcon icon={faReceipt} className="text-green-500 mr-3" /> Payment Details
                                </h3>
                                <div className="space-y-2 text-sm">
                                    <div className="flex justify-between"><span>Booking Date:</span> <span>{formatDateTime(invoice.BOOKING_DATE)}</span></div>
                                    <div className="flex justify-between"><span>Payment Method:</span> <span className="font-semibold capitalize">{invoice.PAYMENT_METHOD}</span></div>
                                    <hr className="border-gray-300 dark:border-gray-600 my-2"/>
                                    <div className="flex justify-between"><span>Seats Subtotal:</span> <span>${summary.total_seat_price.toFixed(2)}</span></div>
                                    <div className="flex justify-between"><span>Concessions Subtotal:</span> <span>${summary.total_food_drink_price.toFixed(2)}</span></div>
                                    {promotion && (
                                        <div className="flex justify-between text-green-600 dark:text-green-400">
                                            <span><FontAwesomeIcon icon={faTags} className="mr-1"/> Discount:</span>
                                            <span>-${summary.discount_amount.toFixed(2)}</span>
                                        </div>
                                    )}
                                    <hr className="border-gray-300 dark:border-gray-600 my-2"/>
                                    <div className="flex justify-between text-lg font-bold">
                                        <span>Total Amount Paid:</span>
                                        <span className="text-green-600 dark:text-green-400">${summary.final_amount.toFixed(2)}</span>
                                    </div>
                                    <div className="flex justify-between text-blue-600 dark:text-blue-400"><span>Points Earned:</span> <span>+{summary.score_earned}</span></div>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    {/* Action Buttons */}
                    <div className="flex flex-col sm:flex-row gap-4 justify-center max-w-2xl mx-auto">
                        <Button onClick={handleViewTicket} className="flex-1 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white py-4 px-8 rounded-xl font-semibold text-lg shadow-lg hover:shadow-xl transition-all duration-200 transform hover:-translate-y-1">
                            <FontAwesomeIcon icon={faPrint} className="mr-3" /> View / Print Ticket
                        </Button>
                        <Button onClick={handleNewSale} className="flex-1 bg-white hover:bg-gray-50 border-2 border-gray-300 hover:border-orange-400 text-gray-800 hover:text-orange-600 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-100 dark:hover:bg-gray-600 dark:hover:border-orange-500 py-4 px-8 rounded-xl font-semibold text-lg shadow-lg hover:shadow-xl transition-all duration-200 transform hover:-translate-y-1">
                            <FontAwesomeIcon icon={faPlus} className="mr-3" /> New Sale
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ConfirmationPage;
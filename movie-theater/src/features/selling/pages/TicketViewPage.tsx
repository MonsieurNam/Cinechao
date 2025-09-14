// src/features/selling/pages/TicketViewPage.tsx

import { Button } from "@/components/ui/button";
import { faArrowLeft, faSpinner, faExclamationTriangle } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import React, { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../../app/hooks";
// THAY ĐỔI: Import từ invoicesSlice
import { fetchInvoiceDetails, clearCurrentInvoiceDetails } from "../../management/bookings/invoicesSlice"; 

const TicketViewPage: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [searchParams] = useSearchParams();
  const invoiceId = searchParams.get("invoiceId");

  // THAY ĐỔI: Lấy dữ liệu từ invoicesSlice thay vì sellingSlice
  const { 
    currentInvoiceDetails: bookingDetails, 
    status,
    error 
  } = useAppSelector((state) => state.invoices);

  // useEffect để fetch dữ liệu
  useEffect(() => {
    if (invoiceId) {
      dispatch(fetchInvoiceDetails(invoiceId));
    } else {
      console.warn("No invoiceId found in URL.");
      // Có thể điều hướng về trang trước đó hoặc dashboard
      navigate(-1);
    }

    // Cleanup function
    return () => {
        dispatch(clearCurrentInvoiceDetails());
    }
  }, [invoiceId, dispatch, navigate]);

  const handleBack = () => {
    navigate(-1);
  };

  // --- XỬ LÝ CÁC TRẠNG THÁI RENDER ---
  if (status === 'loading') {
    return (
      <div className="p-6 text-center">
        <FontAwesomeIcon icon={faSpinner} spin size="2x" className="text-orange-500" />
      </div>
    );
  }

  if (status === 'failed' || !bookingDetails) {
    return (
      <div className="p-6 text-center">
        <FontAwesomeIcon icon={faExclamationTriangle} size="2x" className="text-red-500 mb-4" />
        <p className="text-red-600">Could not load ticket details.</p>
        <p className="text-sm text-gray-500">{error}</p>
        <Button onClick={handleBack} className="mt-4">Go Back</Button>
      </div>
    );
  }

  // --- RENDER DỮ LIỆU TICKET ---
  const { invoice, movie, showtime, seats, summary } = bookingDetails;

  return (
    <div className="content-section p-6 bg-gray-100 dark:bg-gray-900 min-h-screen flex items-center justify-center">
      <div className="max-w-sm mx-auto w-full">
        <div className="flex items-center mb-6">
          <Button
            type="button"
            className="mr-3 p-2.5 rounded-full bg-white text-gray-700 shadow-md hover:bg-gray-50"
            onClick={handleBack}
          >
            <FontAwesomeIcon icon={faArrowLeft} className="text-sm" />
          </Button>
          <h2 className="text-2xl font-bold text-gray-800 font-title dark:text-gray-100">
            E-Ticket
          </h2>
        </div>

        <div className="bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden dark:bg-gray-800 dark:border-gray-700">
          <div className="from-orange-500 to-red-500 bg-gradient-to-r p-6 text-white text-center">
            <h3 id="ticket-movie-title" className="font-bold text-2xl">
              {movie.MOVIE_NAME_ENGLISH}
            </h3>
            <p className="text-orange-100 mt-1">{showtime.ROOM_NAME}</p>
          </div>
          <div className="p-6 space-y-3">
            <div className="flex justify-between items-baseline">
              <p className="text-gray-500 text-sm dark:text-gray-400">Showtime:</p>
              <p id="ticket-showtime" className="text-gray-800 dark:text-gray-200 font-semibold text-lg">
                {new Date(showtime.START_TIME).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
              </p>
            </div>

            <div className="flex justify-between items-baseline">
              <p className="text-gray-500 text-sm dark:text-gray-400">Date:</p>
              <p className="text-gray-800 dark:text-gray-200 font-semibold">
                {new Date(showtime.START_TIME).toLocaleDateString()}
              </p>
            </div>
            
            <div className="flex justify-between items-baseline">
              <p className="text-gray-500 text-sm dark:text-gray-400">Seats:</p>
              <div className="flex flex-wrap gap-2 justify-end">
                {seats.map((seat) => (
                  <span
                    key={seat.SEAT_ID}
                    className="bg-orange-100 text-orange-800 text-sm font-bold px-3 py-1 rounded-full dark:bg-orange-900/40 dark:text-orange-300"
                  >
                    {seat.SEAT_CODE}
                  </span>
                ))}
              </div>
            </div>

            <div className="border-t border-gray-200 dark:border-gray-600 pt-4 mt-4 flex justify-between items-center">
              <p className="text-gray-600 text-lg font-bold dark:text-gray-300">Total Paid:</p>
              <p id="ticket-total-paid" className="text-orange-600 text-2xl font-bold dark:text-orange-400">
                ${summary.final_amount.toFixed(2)}
              </p>
            </div>

            <div className="flex justify-center pt-6 pb-2">
              <div className="w-full h-32 bg-gray-100 flex items-center justify-center text-gray-400 text-sm border border-dashed border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-gray-500">
                [ QR Code / Barcode Area ]
              </div>
            </div>
            <p className="text-gray-500 text-xs text-center dark:text-gray-400">
              Invoice ID: {invoice.INVOICE_ID}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TicketViewPage;
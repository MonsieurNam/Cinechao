/* eslint-disable react-hooks/exhaustive-deps */
import LoadingOverlay from "@/components/ui/LoadingOverlay";
import { sendPaymentUrlEmail, sendTicketDetailsEmail } from "@/services/email";
import {
  purchaseHistoryService,
  type TransformedPurchaseHistory,
} from "@/services/user/purchaseHistoryService";
import {
  ArrowLeftIcon,
  CalendarDaysIcon,
  CheckCircleIcon,
  ClockIcon,
  EnvelopeIcon,
  ExclamationTriangleIcon,
  MapPinIcon,
  ClockIcon as PendingIcon,
  StarIcon,
  TicketIcon,
} from "@heroicons/react/24/outline";
import { useEffect, useState } from "react";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

interface RecordDetailsProps {
  recordId: string;
  accountId: string;
  onBack: () => void;
}

const RecordDetails = ({ recordId, accountId, onBack }: RecordDetailsProps) => {
  const [recordDetails, setRecordDetails] =
    useState<TransformedPurchaseHistory | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sendingEmail, setSendingEmail] = useState(false);
  const [sendingTicketEmail, setSendingTicketEmail] = useState(false);

  // Fetch record details from API
  const fetchRecordDetails = async () => {
    setLoading(true);
    setError(null);

    try {
      if (!accountId) {
        setError("Account ID not found. Please log in again.");
        setLoading(false);
        return;
      }

      // Fetch purchase history first
      const result = await purchaseHistoryService.getAllUserPurchaseHistory(
        accountId
      );

      if (result.success && result.data) {
        // Find the specific record by ID
        const record = result.data.find((item) => item.id === recordId);

        if (record) {
          setRecordDetails(record);
          setError(null);
        } else {
          setError("Record not found");
          setRecordDetails(null);
        }
      } else {
        setError(result.error || "Failed to fetch record details");
        setRecordDetails(null);
      }
    } catch (error: unknown) {
      console.error("❌ Record details fetch error:", error);
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Failed to load record details";
      setError(errorMessage);
      setRecordDetails(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (recordId) {
      fetchRecordDetails();
    }
  }, [recordId]);

  const handleSendPaymentEmail = async () => {
    setSendingEmail(true);
    try {
      if (!recordDetails?.id) {
        toast.error("Invoice code not found to send email!");
        setSendingEmail(false);
        return;
      }
      const response = await sendPaymentUrlEmail(recordDetails.id);
      if (response.success) {
        toast.success(
          "Email has been sent successfully! Please check your inbox to continue payment."
        );
      } else {
        toast.error(response.message || "Unable to send email");
      }
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : "Unable to send email";
      toast.error(errorMessage);
    } finally {
      setSendingEmail(false);
    }
  };

  const handleSendTicketEmail = async () => {
    setSendingTicketEmail(true);
    try {
      if (!recordDetails?.id) {
        toast.error("Invoice code not found to send email!");
        setSendingTicketEmail(false);
        return;
      }
      const response = await sendTicketDetailsEmail(recordDetails.id);
      if (response.success) {
        toast.success(
          "Ticket information email has been sent successfully! Please check your inbox."
        );
      } else {
        toast.error(
          response.message || "Unable to send ticket information email"
        );
      }
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Unable to send ticket information email";
      toast.error(errorMessage);
    } finally {
      setSendingTicketEmail(false);
    }
  };

  if (loading) {
    return (
      <>
        <LoadingOverlay show={true} text="Loading booking ticket detail..." />
        <div className="min-h-screen bg-gray-100 dark:bg-neutral-900 flex pt-24 pb-10 px-4">
          <div className="flex-1 w-full max-w-4xl mx-auto bg-white dark:bg-neutral-800 rounded-2xl shadow-lg p-12">
            <div className="flex justify-center items-center py-12">
              <div className="text-lg text-gray-600 dark:text-gray-300">
                Loading record details...
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-100 dark:bg-neutral-900 flex pt-24 pb-10 px-4">
        <div className="flex-1 w-full max-w-4xl mx-auto bg-white dark:bg-neutral-800 rounded-2xl shadow-lg p-12">
          <button
            onClick={onBack}
            className="flex items-center mb-6 text-primary hover:underline text-sm font-medium"
          >
            <ArrowLeftIcon className="w-4 h-4 mr-2" />
            Back to Purchase History
          </button>
          <div className="flex justify-center items-center py-12">
            <div className="text-lg text-red-500">{error}</div>
          </div>
        </div>
      </div>
    );
  }

  if (!recordDetails) {
    return (
      <div className="min-h-screen bg-gray-100 dark:bg-neutral-900 flex pt-24 pb-10 px-4">
        <div className="flex-1 w-full max-w-4xl mx-auto bg-white dark:bg-neutral-800 rounded-2xl shadow-lg p-12">
          <button
            onClick={onBack}
            className="flex items-center mb-6 text-primary hover:underline text-sm font-medium"
          >
            <ArrowLeftIcon className="w-4 h-4 mr-2" />
            Back to Purchase History
          </button>
          <div className="flex justify-center items-center py-12">
            <div className="text-lg text-gray-600 dark:text-gray-300">
              Record not found
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white dark:bg-neutral-900 pt-24 pb-10 px-4">
      <ToastContainer position="top-center" autoClose={3000} />
      {/* Floating Back Button */}
      <div className="fixed top-28 left-8 z-50">
        <button
          onClick={onBack}
          className="group flex items-center px-4 py-2 bg-white/90 dark:bg-neutral-800/90 backdrop-blur-sm rounded-full shadow-lg hover:shadow-xl text-gray-700 dark:text-gray-200 hover:text-primary transition-all duration-300 border border-gray-200/50 dark:border-neutral-700/50"
        >
          <ArrowLeftIcon className="w-5 h-5 mr-2 transform group-hover:-translate-x-1 transition-transform duration-300" />
          <span className="font-medium">Back</span>
        </button>
      </div>

      <div className="max-w-6xl mx-auto">
        {/* Hero Section with Gradient Header */}
        <div className="relative mb-12 text-center">
          <div className="absolute inset-0 bg-gradient-to-r from-primary/20 via-blue-500/20 to-purple-500/20 dark:from-primary/10 dark:via-blue-500/10 dark:to-purple-500/10 rounded-3xl blur-3xl"></div>
          <div className="relative bg-white dark:bg-neutral-800 backdrop-blur-sm rounded-3xl p-8 border border-gray-200/50 dark:border-neutral-700 shadow-xl">
            <div className="flex items-center justify-center mb-4">
              <div className="p-3 bg-gradient-to-r from-primary to-blue-600 rounded-2xl shadow-lg">
                <TicketIcon className="w-8 h-8 text-white" />
              </div>
            </div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 via-primary to-blue-600 dark:from-white dark:via-primary dark:to-blue-400 bg-clip-text text-transparent mb-3">
              Ticket Details
            </h1>
            <p className="text-gray-600 dark:text-gray-300 text-lg">
              Your complete movie experience summary
            </p>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Movie Poster & Status */}
          <div className="lg:col-span-1 space-y-6">
            {/* Movie Poster Card */}
            <div className="bg-white dark:bg-neutral-800 backdrop-blur-sm rounded-3xl p-6 border border-gray-200/50 dark:border-neutral-700 shadow-xl hover:shadow-2xl transition-all duration-500">
              <div className="relative group">
                <div className="absolute -inset-2 bg-gradient-to-r from-primary/30 via-blue-500/30 to-purple-500/30 rounded-2xl blur-lg opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                <img
                  src={recordDetails.poster}
                  alt={recordDetails.movie}
                  className="relative w-full h-80 object-cover rounded-2xl shadow-lg transform group-hover:scale-105 transition-transform duration-500"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.src =
                      "https://via.placeholder.com/300x400/6366f1/ffffff?text=Movie+Poster";
                  }}
                />
                <div className="absolute top-4 right-4">
                  <div className="flex items-center gap-1 bg-yellow-500/90 backdrop-blur-sm text-white px-3 py-1 rounded-full text-sm font-semibold shadow-lg">
                    <StarIcon className="w-4 h-4" />
                    <span>Premium</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Status Card */}
            <div className="bg-white dark:bg-neutral-800 backdrop-blur-sm rounded-3xl p-6 border border-gray-200/50 dark:border-neutral-700 shadow-xl">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center">
                <div className="p-2 bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl mr-3 shadow-lg">
                  {recordDetails.status === "paid" ? (
                    <CheckCircleIcon className="w-5 h-5 text-white" />
                  ) : recordDetails.status === "pending" ? (
                    <PendingIcon className="w-5 h-5 text-white" />
                  ) : (
                    <ExclamationTriangleIcon className="w-5 h-5 text-white" />
                  )}
                </div>
                Payment Status
              </h3>
              <div className="text-center">
                <div
                  className={`inline-flex items-center px-6 py-3 rounded-2xl text-lg font-bold shadow-lg ${
                    recordDetails.status === "paid"
                      ? "bg-gradient-to-r from-green-500 to-emerald-500 text-white"
                      : recordDetails.status === "pending"
                      ? "bg-gradient-to-r from-yellow-500 to-orange-500 text-white"
                      : "bg-gradient-to-r from-red-500 to-pink-500 text-white"
                  }`}
                >
                  {recordDetails.status.charAt(0).toUpperCase() +
                    recordDetails.status.slice(1)}
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-3">
              <button
                onClick={onBack}
                className="w-full flex items-center justify-center px-6 py-4 bg-white dark:bg-neutral-700 text-gray-700 dark:text-gray-200 rounded-2xl hover:bg-gray-50 dark:hover:bg-neutral-600 transition-all duration-300 font-semibold shadow-lg hover:shadow-xl border border-gray-200 dark:border-neutral-600 transform hover:-translate-y-1"
              >
                Back to History
              </button>

              {/* Send Payment Email Button - Only show for pending invoices */}
              {recordDetails.status === "pending" && (
                <button
                  onClick={handleSendPaymentEmail}
                  disabled={sendingEmail}
                  className="w-full flex items-center justify-center px-6 py-4 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-2xl hover:from-green-600 hover:to-emerald-600 transition-all duration-300 font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-1 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <EnvelopeIcon className="w-5 h-5 mr-2" />
                  {sendingEmail
                    ? "Sending..."
                    : "Send email to continue payment"}
                </button>
              )}

              {/* Send Ticket Details Email Button - Only show for paid invoices */}
              {recordDetails.status === "paid" && (
                <button
                  onClick={handleSendTicketEmail}
                  disabled={sendingTicketEmail}
                  className="w-full flex items-center justify-center px-6 py-4 bg-gradient-to-r from-blue-500 to-indigo-500 text-white rounded-2xl hover:from-blue-600 hover:to-indigo-600 transition-all duration-300 font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-1 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <EnvelopeIcon className="w-5 h-5 mr-2" />
                  {sendingTicketEmail
                    ? "Sending..."
                    : "Send ticket details to email"}
                </button>
              )}
            </div>
          </div>

          {/* Right Column - Ticket Information */}
          <div className="lg:col-span-2 space-y-6">
            {/* Movie Title Card */}
            <div className="bg-white dark:bg-neutral-800 backdrop-blur-sm rounded-3xl p-8 border border-gray-200/50 dark:border-neutral-700 shadow-xl">
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                {recordDetails.movie}
              </h2>
            </div>

            {/* Ticket Details Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Date & Time */}
              <div className="bg-white dark:bg-neutral-800 backdrop-blur-sm rounded-3xl p-6 border border-gray-200/50 dark:border-neutral-700 shadow-xl hover:shadow-2xl transition-all duration-300">
                <div className="flex items-center mb-4">
                  <div className="p-3 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl shadow-lg mr-4">
                    <CalendarDaysIcon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                    Show Date
                  </h3>
                </div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {recordDetails.date}
                </p>
              </div>

              <div className="bg-white dark:bg-neutral-800 backdrop-blur-sm rounded-3xl p-6 border border-gray-200/50 dark:border-neutral-700 shadow-xl hover:shadow-2xl transition-all duration-300">
                <div className="flex items-center mb-4">
                  <div className="p-3 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl shadow-lg mr-4">
                    <ClockIcon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                    Show Time
                  </h3>
                </div>
                <div className="text-2xl font-bold text-gray-900 dark:text-white">
                  {recordDetails.startTime !== "N/A"
                    ? recordDetails.startTime
                    : recordDetails.time}
                  {recordDetails.endTime !== "N/A" && (
                    <span className="text-2xl font-bold text-gray-900 dark:text-white ml-2">
                      - {recordDetails.endTime}
                    </span>
                  )}
                  {recordDetails.endTime === "N/A" &&
                    recordDetails.time !== "N/A" && (
                      <span className="text-2xl font-bold text-gray-900 dark:text-white ml-2">
                        -{" "}
                        {(() => {
                          // Fallback calculation if endTime is not available from API
                          const [time, period] = recordDetails.time.split(" ");
                          const [hours, minutes] = time.split(":").map(Number);
                          let totalMinutes =
                            (period === "PM" && hours !== 12
                              ? hours + 12
                              : hours === 12 && period === "AM"
                              ? 0
                              : hours) *
                              60 +
                            minutes;
                          totalMinutes += 150; // Add 2.5 hours (150 minutes)

                          const endHours = Math.floor(totalMinutes / 60) % 24;
                          const endMinutes = totalMinutes % 60;
                          const endPeriod = endHours >= 12 ? "PM" : "AM";
                          const displayHours =
                            endHours === 0
                              ? 12
                              : endHours > 12
                              ? endHours - 12
                              : endHours;

                          return `${displayHours}:${endMinutes
                            .toString()
                            .padStart(2, "0")} ${endPeriod}`;
                        })()}
                      </span>
                    )}
                </div>
              </div>

              {/* Seat & Type */}
              <div className="bg-white dark:bg-neutral-800 backdrop-blur-sm rounded-3xl p-6 border border-gray-200/50 dark:border-neutral-700 shadow-xl hover:shadow-2xl transition-all duration-300">
                <div className="flex items-center mb-4">
                  <div className="p-3 bg-gradient-to-r from-green-500 to-teal-500 rounded-xl shadow-lg mr-4">
                    <TicketIcon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                    Seat
                  </h3>
                </div>
                <p className="text-2xl font-bold text-primary">
                  {recordDetails.seat}
                </p>
              </div>

              <div className="bg-white dark:bg-neutral-800 backdrop-blur-sm rounded-3xl p-6 border border-gray-200/50 dark:border-neutral-700 shadow-xl hover:shadow-2xl transition-all duration-300">
                <div className="flex items-center mb-4">
                  <div className="p-3 bg-gradient-to-r from-orange-500 to-red-500 rounded-xl shadow-lg mr-4">
                    <TicketIcon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                    Ticket Type
                  </h3>
                </div>
                <p className="text-lg font-semibold text-gray-900 dark:text-white">
                  {recordDetails.ticketType}
                </p>
              </div>

              {/* Cinema & Price */}
              <div className="bg-white dark:bg-neutral-800 backdrop-blur-sm rounded-3xl p-6 border border-gray-200/50 dark:border-neutral-700 shadow-xl hover:shadow-2xl transition-all duration-300">
                <div className="flex items-center mb-4">
                  <div className="p-3 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-xl shadow-lg mr-4">
                    <MapPinIcon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                    Cinema
                  </h3>
                </div>
                <p className="text-lg font-semibold text-gray-900 dark:text-white">
                  {recordDetails.cinema}
                </p>
              </div>

              <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 dark:from-blue-700 dark:via-indigo-700 dark:to-purple-700 rounded-3xl p-6 shadow-xl hover:shadow-2xl transition-all duration-300 text-white">
                <div className="flex items-center mb-4">
                  <div className="p-3 bg-white/20 backdrop-blur-sm rounded-xl shadow-lg mr-4">
                    <TicketIcon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-lg font-bold">Total Price</h3>
                </div>
                <p className="text-3xl font-bold">
                  {recordDetails.price.toString().replace(/VNĐ|VND/g, "$")}
                </p>
              </div>
            </div>

            {/* Summary Card */}
            <div className="bg-white dark:bg-neutral-800 rounded-3xl p-8 border border-gray-200/50 dark:border-neutral-700 shadow-xl">
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 text-center">
                Booking Summary
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="text-center p-6 bg-white dark:bg-neutral-700 backdrop-blur-sm rounded-2xl shadow-lg">
                  <div className="text-3xl font-bold text-primary mb-2">
                    {recordDetails.seat}
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-300 font-medium">
                    Seat Assignment
                  </div>
                </div>

                <div className="text-center p-6 bg-white dark:bg-neutral-700 backdrop-blur-sm rounded-2xl shadow-lg">
                  <div className="text-2xl font-bold text-primary mb-2">
                    {recordDetails.ticketType}
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-300 font-medium">
                    Ticket Category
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

export default RecordDetails;

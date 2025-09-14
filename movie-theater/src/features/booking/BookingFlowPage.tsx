import LoadingOverlay from "@/components/ui/LoadingOverlay";
import MiniLoadingOverlay from "@/components/ui/MiniLoadingOverlay";
import { cn } from "@/lib/utils";
import apiClient from "@/services/api";
import { bookingService } from "@/services/booking";
import { userService } from "@/services/user";
import type { Seat, UiSuggestion } from "@/types";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Check, Clock, Film, Star, Users } from "lucide-react";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import SuggestionNotification from "../shared/components/seat/SuggestionNotification";
import { getSmartSuggestion } from "../shared/utils/seatValidationUtils";
import BookingSummary from "./BookingSummary";
import PaymentPage from "./payment/pages/PaymentPage";
import SeatSelectionPage from "./SeatSelectionPage";
import SnackSelectionPage from "./selectSnack/pages/SnackSelectionPage";

interface MovieData {
  movie_id: string;
  movie_name_english: string;
  poster_url: string;
  from_date: string;
  to_date: string;
  banner_url: string;
  trailer_url: string;
  director: string;
  actor: string;
  content: string;
  rating?: number;
  duration: number;
  age_rating: string;
  genres: string[];
  product_company_name: string;
  version_name: string;
}

const MovieInfo = ({ movie }: { movie: MovieData | null }) => {
  const navigate = useNavigate();

  if (!movie) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="relative bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-4 sm:p-6 md:p-8 mb-6 sm:mb-8 min-h-[200px] border border-gray-100 dark:border-gray-700"
      >
        <MiniLoadingOverlay show={true} />
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-4 sm:p-6 md:p-8 mb-6 sm:mb-8 border border-gray-100 dark:border-gray-700 transition-all duration-200 hover:shadow-2xl"
    >
      <div className="flex items-center justify-between mb-6 sm:mb-8">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-gray-600 dark:text-gray-300 hover:text-orange-500 dark:hover:text-orange-400 transition-colors duration-200 px-3 sm:px-4 py-2 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 text-sm sm:text-base"
          type="button"
        >
          <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
          Back
        </motion.button>
      </div>

      <div className="flex flex-col lg:flex-row gap-4 sm:gap-6 md:gap-8">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="flex-shrink-0 flex justify-center lg:justify-start"
        >
          <img
            src={movie.poster_url}
            alt={movie.movie_name_english}
            className="w-24 h-36 sm:w-32 sm:h-48 md:w-40 md:h-60 object-cover rounded-2xl shadow-lg transition-transform duration-200 hover:scale-105"
          />
        </motion.div>
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="flex-1 min-w-0"
        >
          <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold mb-3 sm:mb-4 text-gray-900 dark:text-white leading-tight">
            {movie.movie_name_english}
          </h1>
          <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs sm:text-sm text-gray-600 dark:text-gray-300 mb-4 sm:mb-6">
            <motion.span
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.4 }}
              className="bg-gray-100 dark:bg-gray-700 px-2 sm:px-3 py-1.5 sm:py-2 rounded-xl flex items-center gap-1.5 sm:gap-2"
            >
              <Clock className="w-3 h-3 sm:w-4 sm:h-4" />
              {movie.duration} min
            </motion.span>
            {movie.rating && movie.rating > 0 && (
              <motion.span
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.5 }}
                className="bg-yellow-100 dark:bg-yellow-900/50 text-yellow-800 dark:text-yellow-200 px-2 sm:px-3 py-1.5 sm:py-2 rounded-xl flex items-center gap-1.5 sm:gap-2"
              >
                <Star className="w-3 h-3 sm:w-4 sm:h-4" />
                {movie.rating}/5
              </motion.span>
            )}
            <motion.span
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.6 }}
              className="bg-green-100 dark:bg-green-900/50 text-green-800 dark:text-green-200 px-2 sm:px-3 py-1.5 sm:py-2 rounded-xl flex items-center gap-1.5 sm:gap-2"
            >
              <Users className="w-3 h-3 sm:w-4 sm:h-4" />
              Age: {movie.age_rating}
            </motion.span>
            <motion.span
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.7 }}
              className="bg-purple-100 dark:bg-purple-900/50 text-purple-800 dark:text-purple-200 px-2 sm:px-3 py-1.5 sm:py-2 rounded-xl flex items-center gap-1.5 sm:gap-2"
            >
              <Film className="w-3 h-3 sm:w-4 sm:h-4" />
              {movie.version_name}
            </motion.span>
          </div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className="flex flex-wrap gap-1.5 sm:gap-2 mb-4 sm:mb-6"
          >
            {movie.genres.map((genre, index) => (
              <motion.span
                key={index}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.9 + index * 0.1 }}
                className="px-2 sm:px-3 py-1.5 sm:py-2 bg-orange-100 dark:bg-orange-900/50 text-orange-800 dark:text-orange-200 rounded-xl text-xs sm:text-sm font-medium transition-all duration-200 hover:bg-orange-200 dark:hover:bg-orange-900/70"
              >
                {genre}
              </motion.span>
            ))}
          </motion.div>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.0 }}
            className="text-gray-700 dark:text-gray-300 text-xs sm:text-sm leading-relaxed"
          >
            {movie.content}
          </motion.p>
        </motion.div>
      </div>
    </motion.div>
  );
};

const BookingSteps = ({
  currentStep,
  onStepClick,
  selectedSeatsCount,
}: {
  currentStep: number;
  onStepClick: (step: number) => void;
  selectedSeatsCount: number;
}) => {
  const steps = [
    {
      id: 1,
      name: "Select Seats",
      icon: "🪑",
      description: "Choose your preferred seats",
    },
    {
      id: 2,
      name: "Choose Snacks",
      icon: "🍿",
      description: "Add drinks and snacks",
    },
    {
      id: 3,
      name: "Payment",
      icon: "💳",
      description: "Complete your booking",
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl px-4 sm:px-6 md:px-8 py-4 sm:py-6 mb-6 sm:mb-10 border border-gray-100 dark:border-gray-700"
    >
      <div className="flex items-center justify-between w-full">
        {steps.map((step, index) => {
          const isActive = currentStep === step.id;
          const isCompleted = currentStep > step.id;
          const isDisabled =
            (step.id === 2 || step.id === 3) && selectedSeatsCount === 0;

          return (
            <div key={step.id} className="flex items-center flex-1">
              <div className="flex flex-col items-center flex-1">
                <motion.button
                  whileHover={{ scale: isDisabled ? 1 : 1.1 }}
                  whileTap={{ scale: isDisabled ? 1 : 0.95 }}
                  onClick={() => !isDisabled && onStepClick(step.id)}
                  disabled={isDisabled}
                  className={cn(
                    "relative flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 rounded-xl sm:rounded-2xl transition-all duration-300 border-2",
                    "focus:outline-none focus:ring-2 focus:ring-offset-2",
                    isActive &&
                      "bg-gradient-to-r from-blue-500 to-purple-500 border-blue-500 text-white shadow-lg scale-110",
                    isCompleted &&
                      "bg-gradient-to-r from-green-500 to-emerald-500 border-green-500 text-white shadow-md",
                    isDisabled &&
                      "bg-gray-100 dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-400 dark:text-gray-500 cursor-not-allowed",
                    !isActive &&
                      !isCompleted &&
                      !isDisabled &&
                      "bg-gray-100 dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 hover:border-gray-400 dark:hover:border-gray-500"
                  )}
                >
                  {isCompleted ? (
                    <Check className="w-5 h-5 sm:w-6 sm:h-6" />
                  ) : (
                    <span className="text-lg sm:text-xl">{step.icon}</span>
                  )}
                </motion.button>

                <div className="mt-3 sm:mt-4 text-center w-full">
                  <div
                    className={cn(
                      "text-xs sm:text-sm font-semibold transition-colors mb-1",
                      isActive && "text-blue-600 dark:text-blue-400",
                      isCompleted && "text-green-600 dark:text-green-400",
                      isDisabled && "text-gray-400 dark:text-gray-500",
                      !isActive &&
                        !isCompleted &&
                        !isDisabled &&
                        "text-gray-600 dark:text-gray-400"
                    )}
                  >
                    {step.name}
                  </div>
                  <div
                    className={cn(
                      "text-xs mt-0.5 sm:mt-1 transition-colors hidden sm:block leading-tight",
                      isActive && "text-blue-500 dark:text-blue-300",
                      isCompleted && "text-green-500 dark:text-green-300",
                      isDisabled && "text-gray-400 dark:text-gray-500",
                      !isActive &&
                        !isCompleted &&
                        !isDisabled &&
                        "text-gray-500 dark:text-gray-400"
                    )}
                  >
                    {step.description}
                  </div>
                </div>
              </div>

              {index < steps.length - 1 && (
                <div className="flex-1 mx-2 sm:mx-4 flex items-center">
                  <motion.div
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ delay: 0.5 + index * 0.2 }}
                    className={cn(
                      "h-0.5 sm:h-1 rounded-full transition-all duration-300 origin-left flex-1",
                      isCompleted
                        ? "bg-gradient-to-r from-green-500 to-emerald-500"
                        : "bg-gray-300 dark:bg-gray-600"
                    )}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Progress indicator */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
        className="mt-6 sm:mt-8"
      >
        <div className="flex items-center justify-between text-xs sm:text-sm text-gray-500 dark:text-gray-400 mb-2">
          <span>
            Step {currentStep} of {steps.length}
          </span>
          <span>
            {Math.round((currentStep / steps.length) * 100)}% Complete
          </span>
        </div>
        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 sm:h-3 overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${(currentStep / steps.length) * 100}%` }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 sm:h-3 rounded-full"
          />
        </div>
      </motion.div>
    </motion.div>
  );
};

interface PromotionInfo {
  promotion_id: string;
  promotion_code: string;
  title: string;
  discount_level: number;
  detail: string;
  start_time: string;
  end_time: string;
  image: string;
  quantity: number;
}

// Interface cho snack items
interface FoodDrink {
  food_drink_id: number;
  food_drink_name: string;
  quantity: number;
  price: number;
  type: string;
  status: number;
  food_drink_url: string;
}
const VALIDATION_ERROR_TOAST_ID = "validation-error-toast";
const SELECTION_REQUIRED_TOAST_ID = "selection-required-toast";
const BookingFlowPage: React.FC = () => {
  const { movieId, showtimeId } = useParams<{
    movieId: string;
    showtimeId: string;
  }>();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [movie, setMovie] = useState<MovieData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedSeatsCount, setSelectedSeatsCount] = useState(0);

  // State cho snacks
  const [selectedSnacks, setSelectedSnacks] = useState<Record<number, number>>(
    {}
  );
  const [snackList, setSnackList] = useState<FoodDrink[]>([]); // Lưu danh sách sản phẩm để tính tổng tiền

  // State cho ghế
  const [selectedSeats, setSelectedSeats] = useState<Seat[]>([]);
  const [allSeats, setAllSeats] = useState<Seat[]>([]); // State để lưu toàn bộ ghế
  const [uiSuggestion, setUiSuggestion] = useState<UiSuggestion | null>(null);

  const [totalSeatPrice, setTotalSeatPrice] = useState(0);

  // State cho promotion và payment
  const [promotionCode, setPromotionCode] = useState("");
  const [promotionInfo, setPromotionInfo] = useState<PromotionInfo | null>(
    null
  );
  const [selectedPaymentMethod, setSelectedPaymentMethod] =
    useState<string>("");
  const [discount, setDiscount] = useState(0);
  const [loadingPayment, setLoadingPayment] = useState(false);
  const [isReloading, setIsReloading] = useState(false);
  const handleSeatsFetched = useCallback((fetchedSeats: Seat[]) => {
    setAllSeats(fetchedSeats);
  }, []);

  // Tính tổng tiền snacks
  const totalSnackPrice = useMemo(() => {
    const total = snackList.reduce((sum, item) => {
      const qty = selectedSnacks[item.food_drink_id] || 0;
      return sum + item.price * qty;
    }, 0);
    return total;
  }, [selectedSnacks, snackList]);

  // Tính tổng tiền sau giảm giá
  const totalAmount = useMemo(() => {
    const total = totalSeatPrice + totalSnackPrice;
    if (discount > 0) {
      return total * (1 - discount / 100);
    }
    return total;
  }, [totalSeatPrice, totalSnackPrice, discount]);

  // Check login trước khi render
  useEffect(() => {
    const token = localStorage.getItem("accessToken");
    if (!token) {
      // Save current booking URL to localStorage for redirect after login
      const currentUrl = window.location.pathname + window.location.search;
      localStorage.setItem("redirectAfterLogin", currentUrl);
      window.location.href = "/login";
    }
  }, []);

  // Fetch movie data
  useEffect(() => {
    const fetchMovie = async () => {
      if (!movieId) return;
      try {
        setLoading(true);
        const res = await apiClient.get(`/booking/movies/${movieId}`);
        const data = res.data;
        if (data.success) {
          setMovie(data.data);
        } else {
          setError(data.error || "Failed to load movie data");
        }
      } catch (err: unknown) {
        console.error("Error fetching movie:", err);

        // Xử lý lỗi kết nối
        if (
          err &&
          typeof err === "object" &&
          "code" in err &&
          err.code === "ERR_NETWORK"
        ) {
          setError(
            "Cannot connect to server. Please check your internet connection and try again."
          );
        } else if (
          err &&
          typeof err === "object" &&
          "response" in err &&
          err.response
        ) {
          const response = err.response as { status?: number };
          const status = response.status;
          if (status === 404) {
            setError("Movie not found. Please check the URL and try again.");
          } else if (status === 401) {
            setError("Please login again to continue.");
            // Redirect to login
            window.location.href = "/login";
            return;
          } else {
            setError("Error loading movie data. Please try again later.");
          }
        } else {
          setError("Error loading movie data. Please try again later.");
        }
      } finally {
        setLoading(false);
      }
    };
    fetchMovie();
  }, [movieId]);

  // Tự động cuộn lên đầu khi chuyển step
  useEffect(() => {
    setTimeout(() => {
      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    }, 100);
  }, [step]);

  const handleStepClick = (stepNumber: number) => {
    // Chặn chuyển đến step 2 nếu chưa chọn ghế
    if (stepNumber === 2 && selectedSeats.length === 0) {
      if (!toast.isActive(SELECTION_REQUIRED_TOAST_ID)) {
        toast.warning("Please select at least one seat before proceeding.", {
          toastId: SELECTION_REQUIRED_TOAST_ID,
        });
      }
      return;
    }
    if (
      step === 1 &&
      stepNumber > 1 &&
      uiSuggestion &&
      uiSuggestion.type === "error"
    ) {
      if (!toast.isActive(VALIDATION_ERROR_TOAST_ID)) {
        toast.error(uiSuggestion.message, {
          toastId: VALIDATION_ERROR_TOAST_ID,
        });
      }
      return;
    }
    // Chặn chuyển đến step 3 nếu chưa chọn ghế
    if (stepNumber === 3 && selectedSeats.length === 0) {
      toast.warning(
        "Please select at least one seat before proceeding to payment."
      );
      return;
    }
    setStep(stepNumber as 1 | 2 | 3);
  };

  const handleNextFromSeats = () => {
    if (selectedSeats.length === 0) {
      // Chỉ hiển thị toast nếu chưa có toast nào cùng ID
      if (!toast.isActive(SELECTION_REQUIRED_TOAST_ID)) {
        toast.warning("Please select at least one seat before proceeding.", {
          toastId: SELECTION_REQUIRED_TOAST_ID,
        });
      }
      return;
    }

    if (uiSuggestion && uiSuggestion.type === "error") {
      // Chỉ hiển thị toast nếu chưa có toast nào cùng ID
      if (!toast.isActive(VALIDATION_ERROR_TOAST_ID)) {
        toast.error(uiSuggestion.message, {
          toastId: VALIDATION_ERROR_TOAST_ID,
        });
      }
      return;
    }

    setStep(2);
  };

  useEffect(() => {
    // Chỉ chạy khi có dữ liệu ghế
    if (allSeats.length > 0) {
      // Gọi hàm điều phối chính `getSmartSuggestion`
      // Nó sẽ tự xử lý trường hợp selectedSeats rỗng
      const suggestion = getSmartSuggestion(
        allSeats,
        selectedSeats,
        "customer"
      );
      setUiSuggestion(suggestion);
    } else {
      // Đảm bảo không có gợi ý nào nếu chưa có dữ liệu ghế
      setUiSuggestion(null);
    }
  }, [selectedSeats, allSeats]);

  // Step 1: truyền props cho SeatSelectionPage
  const handleSeatSelect = (seat: Seat) => {
    const isSelected = selectedSeats.some((s) => s.id === seat.id);
    let newSelectedSeats: Seat[];
    if (isSelected) {
      newSelectedSeats = selectedSeats.filter((s) => s.id !== seat.id);
    } else {
      newSelectedSeats = [...selectedSeats, seat];
    }
    setSelectedSeats(newSelectedSeats);
    setTotalSeatPrice(newSelectedSeats.reduce((sum, s) => sum + s.price, 0));
    setSelectedSeatsCount(newSelectedSeats.length);
  };

  // Hàm fetch promotion
  const handleApplyPromotion = async (code: string) => {
    setPromotionCode(code);
    if (!code) {
      setPromotionInfo(null);
      setDiscount(0);
      return;
    }
    try {
      const res = await apiClient.get(`/booking/promotions/${code}`);
      const data = res.data;
      if (data.success) {
        const promo = data.data;
        const now = new Date();
        const end = new Date(promo.end_time);
        if (end < now) {
          setPromotionInfo(null);
          setDiscount(0);
          toast.warning("Promotion code has expired.", {
            autoClose: 4000,
            position: "top-right",
          });
        } else {
          setPromotionInfo(promo);
          setDiscount(promo.discount_level || 0);
          toast.success("Promotion applied successfully!", {
            autoClose: 2000,
            position: "top-right",
          });
        }
      } else {
        setPromotionInfo(null);
        setDiscount(0);
        toast.error(data.error || "Promotion code not found", {
          autoClose: 4000,
          position: "top-right",
        });
      }
    } catch (err: unknown) {
      setPromotionInfo(null);
      setDiscount(0);
      if (
        err &&
        typeof err === "object" &&
        "response" in err &&
        err.response &&
        typeof err.response === "object" &&
        "data" in err.response &&
        err.response.data &&
        typeof err.response.data === "object" &&
        "error" in err.response.data
      ) {
        toast.error(
          (err.response as { data?: { error?: string } }).data?.error ||
            "Promotion code not found",
          { autoClose: 4000, position: "top-right" }
        );
      } else {
        toast.error("Promotion code not found", {
          autoClose: 4000,
          position: "top-right",
        });
      }
    }
  };

  // Xác nhận thanh toán VNPAY
  const handleConfirmPayment = async () => {
    // Kiểm tra xem có ghế nào được chọn không
    if (selectedSeats.length === 0) {
      toast.error(
        "Please select at least one seat before proceeding to payment."
      );
      return;
    }

    // Lưu flag có chọn snack vào localStorage để PaymentResultPage biết
    const hasSnack = Object.values(selectedSnacks).some((qty) => qty > 0);
    if (hasSnack) {
      localStorage.setItem("bookingHasSnack", "true");
    } else {
      localStorage.removeItem("bookingHasSnack");
    }
    setLoadingPayment(true);
    try {
      // 1. Lấy account_id
      const userRes = await userService.getAccountProfile();
      if (!userRes.success || !userRes.data?.account_id) {
        toast.error("Cannot get user profile. Please login again.");
        setLoadingPayment(false);
        return;
      }
      const account_id: string = userRes.data.account_id;

      // 2. Chuẩn bị req body tạo invoice
      const seat_ids: string[] = selectedSeats.map((s) => String(s.id));
      const food_drink_items: { food_drink_id: string; quantity: number }[] =
        Object.entries(selectedSnacks)
          .filter(([, qty]) => qty > 0)
          .map(([id, qty]) => ({ food_drink_id: id, quantity: qty }));
      // Đảm bảo totalAmount là số hợp lệ
      const safeTotalAmount = Number(totalAmount);
      if (isNaN(safeTotalAmount) || safeTotalAmount < 0) {
        toast.error(
          "Tổng tiền không hợp lệ. Vui lòng kiểm tra lại ghế và snack."
        );
        setLoadingPayment(false);
        return;
      }
      console.log("DEBUG totalAmount gửi backend:", safeTotalAmount);
      const invoiceBody = {
        account_id,
        total_amount: safeTotalAmount,
        use_score: 0,
        promotion_id: promotionInfo?.promotion_id || null,
        payment_method: selectedPaymentMethod,
        movie_id: movie?.movie_id || "",
        seat_ids,
        movie_showtime_id: showtimeId || "",
        status: "pending" as const,
        ...(food_drink_items.length > 0 ? { food_drink_items } : {}),
      };

      // 3. HOLD GHẾ TRƯỚC (thay đổi thứ tự)
      try {
        const holdRes = await bookingService.holdSeats(
          invoiceBody.movie_showtime_id,
          seat_ids.map((id) => Number(id))
        );

        if (!holdRes.success) {
          // Kiểm tra nếu là lỗi ghế đã được đặt
          if (
            holdRes.errorType === "SEATS_ALREADY_BOOKED" ||
            (holdRes.message &&
              holdRes.message.includes("have been booked before"))
          ) {
            // Hiển thị toastify ngay lập tức
            toast.error(
              holdRes.message ||
                "Seats have been booked before. Please select different seats."
            );

            // Bắt đầu reload sau khi toastify hiển thị
            setTimeout(() => {
              setIsReloading(true);

              // Reload trang sau 2 giây để user có thể đọc toastify
              setTimeout(() => {
                window.location.reload();
              }, 2000);
            }, 500);

            setLoadingPayment(false);
            return;
          }

          toast.error("Failed to hold seats. Please try again.");
          setLoadingPayment(false);
          return;
        }
      } catch (error: unknown) {
        // Xử lý lỗi từ API
        const errorMessage =
          error &&
          typeof error === "object" &&
          "response" in error &&
          error.response &&
          typeof error.response === "object" &&
          "data" in error.response &&
          error.response.data &&
          typeof error.response.data === "object" &&
          "message" in error.response.data
            ? (error.response.data as { message?: string }).message ||
              "Seats have been booked before. Please select different seats."
            : error && typeof error === "object" && "message" in error
            ? (error as { message?: string }).message ||
              "Seats have been booked before. Please select different seats."
            : "Seats have been booked before. Please select different seats.";

        if (errorMessage.includes("have been booked before")) {
          // Hiển thị toastify ngay lập tức
          toast.error(errorMessage);

          // Bắt đầu reload sau khi toastify hiển thị
          setTimeout(() => {
            setIsReloading(true);

            // Reload trang sau 2 giây để user có thể đọc toastify
            setTimeout(() => {
              window.location.reload();
            }, 2000);
          }, 500);

          setLoadingPayment(false);
          return;
        }

        toast.error("Failed to hold seats. Please try again.");
        setLoadingPayment(false);
        return;
      }

      // 4. TẠO INVOICE SAU KHI HOLD GHẾ THÀNH CÔNG
      const invoiceRes = await bookingService.createInvoice(invoiceBody);
      if (!invoiceRes.success || !invoiceRes.data?.invoice_id) {
        // Nếu tạo invoice thất bại, cần release ghế đã hold
        try {
          await bookingService.releaseSeats(seat_ids.map((id) => Number(id)));
        } catch (releaseError) {
          console.error(
            "Failed to release seats after invoice creation failed:",
            releaseError
          );
        }

        toast.error("Failed to create invoice. Please try again.");
        setLoadingPayment(false);
        return;
      }
      const invoice_id = invoiceRes.data.invoice_id;

      // 5. Tạo link thanh toán VNPAY
      const vnpayRes = await bookingService.createVnpayPayment(invoice_id);
      if (!vnpayRes.success || !vnpayRes.data?.paymentUrl) {
        // Nếu tạo payment link thất bại, cần release ghế đã hold
        try {
          await bookingService.releaseSeats(seat_ids.map((id) => Number(id)));
        } catch (releaseError) {
          console.error(
            "Failed to release seats after payment link creation failed:",
            releaseError
          );
        }

        toast.error("Failed to create payment link. Please try again.");
        setLoadingPayment(false);
        return;
      }

      // 6. Lưu seat IDs vào localStorage để PaymentResultPage có thể release nếu cần
      const seatIdsForStorage = seat_ids.map((id) => Number(id));
      localStorage.setItem(
        "booking_seat_ids",
        JSON.stringify(seatIdsForStorage)
      );

      // 7. Redirect đến VNPAY
      window.location.href = vnpayRes.data.paymentUrl;
    } catch (err: unknown) {
      console.error("Error in handleConfirmPayment:", err);

      // Nếu có lỗi tổng quát, cần release ghế đã hold (nếu đã hold thành công)
      const seatIdsForRelease = selectedSeats.map((s) => Number(s.id));
      if (seatIdsForRelease.length > 0) {
        try {
          await bookingService.releaseSeats(seatIdsForRelease);
        } catch (releaseError) {
          console.error(
            "Failed to release seats after general error:",
            releaseError
          );
        }
      }

      toast.error("An error occurred during payment. Please try again.");
      setLoadingPayment(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 dark:from-gray-900 dark:to-blue-900/20 px-3 sm:px-4 md:px-10">
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 sm:h-16 sm:w-16 border-b-2 border-blue-500 mx-auto mb-4"></div>
            <p className="text-base sm:text-lg text-gray-600 dark:text-gray-400">
              Loading booking experience...
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-red-50 dark:from-gray-900 dark:to-red-900/20 px-3 sm:px-4 md:px-10">
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="text-red-500 text-4xl sm:text-6xl mb-4">⚠️</div>
            <h2 className="text-xl sm:text-2xl font-bold text-red-600 dark:text-red-400 mb-2">
              Error
            </h2>
            <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400">
              {error}
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Step 2: truyền props cho SnackSelectionPage và BookingSummary
  return (
    <>
      <LoadingOverlay
        show={isReloading}
        text="Redirecting to seat selection..."
      />
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 dark:from-gray-900 dark:to-blue-900/20 px-3 sm:px-4 md:px-6 lg:px-8 xl:px-10 py-6 sm:py-8">
        <MovieInfo movie={movie} />

        <BookingSteps
          currentStep={step}
          onStepClick={handleStepClick}
          selectedSeatsCount={selectedSeatsCount}
        />

        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step-1"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.3 }}
              className="flex flex-col xl:flex-row gap-4 sm:gap-6 max-w-7xl mx-auto"
            >
              <div className="flex-1 min-w-0">
                <SeatSelectionPage
                  selectedSeats={selectedSeats}
                  onSeatSelect={handleSeatSelect}
                  // Thêm props mới
                  allSeats={allSeats} // Truyền toàn bộ ghế xuống để render
                  onSeatsFetched={handleSeatsFetched} // Truyền callback để nhận dữ liệu lên
                  problematicSeatIds={uiSuggestion?.problematicSeatIds || []}
                  recommendedSeatIds={uiSuggestion?.recommendedSeatIds || []}
                />
              </div>
              <div className="w-full xl:w-80 xl:min-w-80 xl:max-w-80">
                <div className="sticky top-4 sm:top-6">
                  <BookingSummary
                    movie={movie}
                    selectedSeats={selectedSeats}
                    totalSeatPrice={totalSeatPrice}
                    onNext={handleNextFromSeats}
                    canProceed={selectedSeats.length > 0}
                    currentStep={1}
                  />
                  {uiSuggestion && (
                    <SuggestionNotification suggestion={uiSuggestion} />
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step-2"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.3 }}
              className="flex flex-col xl:flex-row gap-4 sm:gap-6 max-w-7xl mx-auto"
            >
              <div className="flex-1 min-w-0">
                <SnackSelectionPage
                  onPrev={() => setStep(1)}
                  selectedSnacks={selectedSnacks}
                  setSelectedSnacks={setSelectedSnacks}
                  setSnackList={setSnackList}
                />
              </div>
              <div className="w-full xl:w-80 xl:min-w-80 xl:max-w-80">
                <div className="sticky top-4 sm:top-6">
                  <BookingSummary
                    movie={movie}
                    selectedSeats={selectedSeats}
                    totalSeatPrice={totalSeatPrice}
                    selectedSnacks={selectedSnacks}
                    totalSnackPrice={totalSnackPrice}
                    onNext={() => {
                      if (selectedSeats.length === 0) {
                        toast.warning(
                          "Please select at least one seat before proceeding to payment."
                        );
                        return;
                      }
                      setStep(3);
                    }}
                    canProceed={selectedSeats.length > 0}
                    currentStep={2}
                    snackList={snackList}
                    onClearSnacks={() => setSelectedSnacks({})}
                  />
                </div>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="step-3"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.3 }}
              className="flex flex-col xl:flex-row gap-4 sm:gap-6 max-w-7xl mx-auto"
            >
              <div className="flex-1 min-w-0">
                <PaymentPage
                  promotionCode={promotionCode}
                  setPromotionCode={setPromotionCode}
                  promotionInfo={promotionInfo}
                  onApplyPromotion={handleApplyPromotion}
                  selectedPaymentMethod={selectedPaymentMethod}
                  setSelectedPaymentMethod={setSelectedPaymentMethod}
                  totalAmount={totalAmount}
                  onConfirmPayment={() => {
                    if (selectedSeats.length === 0) {
                      toast.error(
                        "Cannot proceed to payment without selecting seats."
                      );
                      return;
                    }
                    handleConfirmPayment();
                  }}
                  loading={loadingPayment}
                  hasSelectedSeats={selectedSeats.length > 0}
                />
              </div>
              <div className="w-full xl:w-80 xl:min-w-80 xl:max-w-80">
                <div className="sticky top-4 sm:top-6">
                  <BookingSummary
                    movie={movie}
                    selectedSeats={selectedSeats}
                    totalSeatPrice={totalSeatPrice}
                    selectedSnacks={selectedSnacks}
                    totalSnackPrice={totalSnackPrice}
                    promotionInfo={promotionInfo}
                    discount={discount}
                    totalAmount={totalAmount}
                    onNext={() => {}}
                    canProceed={selectedSeats.length > 0}
                    currentStep={3}
                    snackList={snackList}
                    onClearSnacks={() => setSelectedSnacks({})}
                  />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <ToastContainer
          position="top-right"
          autoClose={3000}
          toastClassName="rounded-xl shadow-lg"
          progressClassName="bg-gradient-to-r from-blue-500 to-purple-500"
        />
      </div>
    </>
  );
};

export default BookingFlowPage;

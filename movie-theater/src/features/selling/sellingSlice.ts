// src/app/feature/selling/sellingSlice.ts

import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';
import sellingService from '@/services/selling';

// Import các kiểu dữ liệu
import type {
  Film,
  Concession,
  Seat as CleanSeat,
  Showtime,
  SelectedSeatInfo,
  SelectedConcessionInfo,
  MovieDetails,
  CleanPromotion,
  CleanCustomerAccount,
  UiSuggestion,
} from '../../types';

import type {
  FoodDrinkFromAPI,
  MovieDetailsFromAPI,
  ShowtimeShortFromAPI,
  SeatFromAPI,
  CreateInvoicePayload,
  CreateInvoiceResponseFromAPI,
  CreateVnpayUrlResponse,
  PromotionFromAPI,
  CustomerAccountFromAPI, // <-- Import kiểu này
  HoldSeatsPayload,
  MovieWithShowtimesTodayFromAPI,
  HeldSeatFromAPI,
  UpdateInvoiceStatusResponse, 
  ConfirmationDetails,
  BookingDetailsFromAPI
} from '../../services/selling';
import type { RootState } from '@/app/store';

// --- Interface cho State của Slice ---
export interface SellingState {
  movies: Film[];
  foodAndDrinks: Concession[];
  customerAccount: CleanCustomerAccount | null; // <-- Đảm bảo là null
  selectedMovie: MovieDetails | null;
  seatMap: SeatFromAPI[];
  cleanSeatLayout: CleanSeat[];
  showtimes: Showtime[];
  selectedShowtime: Showtime | null;
  selectedSeats: SelectedSeatInfo[];
  selectedConcessions: SelectedConcessionInfo[];
  appliedPromotion: CleanPromotion | null;
  paymentMethod: 'cash' | 'card' | 'momo'| 'vnpay';
  totalAmount: number;
  invoiceResult: CreateInvoiceResponseFromAPI | null;
  validationSuggestion: UiSuggestion | null;
  heldSeats: CleanSeat[];
  holdExpiresAt: string | null;
  confirmationDetails: BookingDetailsFromAPI | null; 
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
  customerSearch: {
    status: 'idle' | 'loading' | 'succeeded' | 'failed';
    error: string | null;
  };
  promotionSearch: {
    status: 'idle' | 'loading' | 'succeeded' | 'failed';
    error: string | null;
  };
}

const initialState: SellingState = {
  movies: [],
  foodAndDrinks: [],
  customerAccount: null, // <-- Khởi tạo là null
  selectedMovie: null,
  showtimes: [],
  selectedShowtime: null,
  seatMap: [],
  cleanSeatLayout: [],
  selectedSeats: [],
  selectedConcessions: [],
  appliedPromotion: null,
  paymentMethod: 'cash',
  totalAmount: 0,
  invoiceResult: null,
  validationSuggestion: null,
  confirmationDetails: null, 
  heldSeats: [],
  holdExpiresAt: null,
  status: 'idle',
  error: null,
  customerSearch: {
    status: 'idle',
    error: null
  },
  promotionSearch: {
    status: 'idle',
    error: null
  }
};

const getCinemaRoomNameById = (roomId: number): string => {
    const roomMap: { [key: number]: string } = {
        1: "Room 1",
        2: "Room 2",
        3: "Room 3",
        4: "Room 4",
        5: "Room 5",
        6: "Room 6",
        // Thêm các phòng khác nếu hệ thống có
    };
    return roomMap[roomId] || `Unknown Room`; // Trả về tên mặc định nếu không tìm thấy ID
};

// --- Helper Function: Tính toán lại toàn bộ tổng tiền ---
const calculateTotals = (state: SellingState) => {
    const seatsTotal = state.selectedSeats.reduce((sum, seat) => sum + seat.price, 0);
    const concessionsTotal = state.selectedConcessions.reduce((sum, item) => sum + item.subtotal, 0);

    const subtotalBeforeDiscount = seatsTotal + concessionsTotal;
    let discountAmount = 0;

    if (state.appliedPromotion) {
        discountAmount = (subtotalBeforeDiscount * state.appliedPromotion.discountLevel) / 100;
        discountAmount = Math.min(discountAmount, subtotalBeforeDiscount); // Đảm bảo không giảm quá tổng phụ
    }

    const finalTotal = Math.max(0, subtotalBeforeDiscount - discountAmount);

    state.totalAmount = parseFloat(finalTotal.toFixed(2));
};

export const fetchInvoiceDetailsForConfirmation = createAsyncThunk(
  'selling/fetchInvoiceDetailsForConfirmation',
  async (invoiceId: string, { rejectWithValue }) => {
    try {
      // Giả sử bạn có hàm getInvoiceDetails trong sellingService
      const response = await sellingService.getBookingDetails(invoiceId);
      if (response.success) {
        return response.data as ConfirmationDetails; // Trả về toàn bộ object data
      }
      throw new Error(response.message || 'Failed to fetch invoice details.');
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch invoice details.');
    }
  }
);
// THUNK MỚI: Lấy danh sách phim kèm suất chiếu hôm nay
export const fetchMoviesWithShowtimesToday = createAsyncThunk(
    'selling/fetchMoviesWithShowtimesToday',
    async (_, { rejectWithValue }) => {
        try {
            const response = await sellingService.getMoviesWithShowtimesToday();
            if (response.success) {
                return response.data; // Trả về MovieWithShowtimesTodayFromAPI[]
            }
            throw new Error(response.message || 'Failed to fetch movies with showtimes.');
        } catch (err: any) {
            return rejectWithValue(err.response?.data?.message || 'Failed to fetch movies with showtimes.');
        }
    }
);

export const fetchVnpayUrl = createAsyncThunk(
  'selling/fetchVnpayUrl',
  /**
   * Thunk để lấy URL thanh toán VNPAY từ backend.
   * @param {string} invoiceId - ID của hóa đơn vừa được tạo.
   * @returns {Promise<CreateVnpayUrlResponse>} - Object chứa URL thanh toán.
   */
  async (invoiceId: string, { rejectWithValue }) => {
    try {
      const response = await sellingService.createVnpayPaymentUrl({ invoiceId });
      // response.data ở đây sẽ có kiểu { paymentUrl: '...' }
      return response.data;
    } catch (err: any) {
      return rejectWithValue(
        err.response?.data?.message || 'Failed to create VNPAY payment URL.'
      );
    }
  }
);

export const fetchMovieDetailsAndShowtimes = createAsyncThunk(
    'selling/fetchDetailsAndShowtimes',
    async (movieId: string, { rejectWithValue }) => {
        try {
            const [detailsRes, showtimesRes] = await Promise.all([
                sellingService.getSellingMovieDetails(movieId),
                sellingService.getShowtimesForSellingMovie(movieId)
            ]);
            if (detailsRes.success && showtimesRes.success) {
                return { details: detailsRes.data, showtimes: showtimesRes.data };
            }
            throw new Error(detailsRes.message || showtimesRes.message || 'Failed to fetch movie details or showtimes.');
        } catch (err: any) {
            return rejectWithValue(err.message || 'An unknown error occurred.');
        }
    }
);

export const fetchSeatMap = createAsyncThunk(
    'selling/fetchSeatMap',
    async (showtimeId: number, { rejectWithValue }) => {
        try {
            const response = await sellingService.getSeatMap(showtimeId);
            if (response.success) {
                return response.data; // payload will be SeatFromAPI[]
            }
            throw new Error(response.message || 'Failed to fetch seat map.');
        } catch (err: any) {
            return rejectWithValue(err.message || 'Failed to fetch seat map.');
        }
    }
);

export const fetchFoodAndDrinks = createAsyncThunk(
    'selling/fetchFoodAndDrinks',
    async (_, { rejectWithValue }) => {
        try {
            const response = await sellingService.getFoodAndDrinks();
            if (response.success) {
                return response.data as FoodDrinkFromAPI[];
            }
            throw new Error(response.message || 'Failed to fetch food and drinks.');
        } catch (err: any) {
            return rejectWithValue(err.response?.data?.message || 'Failed to fetch food and drinks.');
        }
    }
);

export const checkPromotion = createAsyncThunk(
    'selling/checkPromotion',
    async (promoCode: string, { rejectWithValue }) => {
        try {
            const response = await sellingService.getPromotionByCode(promoCode);
            if (response.success) {
                return response.data;
            }
            throw new Error(response.message || 'Invalid promotion code.');
        } catch (err: any) {
            return rejectWithValue(err.response?.data?.message || 'Invalid promotion code.');
        }
    }
);

export const fetchCustomerAccountByPhone = createAsyncThunk(
    'selling/fetchCustomerAccountByPhone',
    async (phoneNumber: string, { rejectWithValue }) => {
        try {
            const response = await sellingService.getAccountByPhone(phoneNumber);
            if (response.success) {
                return response.data;
            }
            throw new Error(response.message || 'Account not found or error fetching.');
        } catch (err: any) {
            return rejectWithValue(err.response?.data?.message || 'Account not found or error fetching.');
        }
    }
);

export const holdSeatsForShowtime = createAsyncThunk(
    'selling/holdSeats',
    async ({ showtimeId, seatIds }: { showtimeId: number; seatIds: number[] }, { rejectWithValue }) => {
        try {
            const response = await sellingService.holdSeats(showtimeId, seatIds);
            
            if (response.success && response.data) {
                return response.data;
            }
            throw new Error(response.message || 'Failed to hold seats.');
        } catch (err: any) {
            return rejectWithValue(err.response?.data?.message || 'Failed to hold seats.');
        }
    }
);

export const updateInvoiceStatusToPaid = createAsyncThunk(
    'selling/updateInvoiceStatusToPaid',
    /**
     * Thunk để cập nhật trạng thái hóa đơn thành 'paid'.
     * @param {string} invoiceId - ID của hóa đơn.
     * @returns {Promise<UpdateInvoiceStatusResponse>}
     */
    async (invoiceId: string, { rejectWithValue }) => {
        try {
            const payload = { status: 'paid' as const }; 
            const response = await sellingService.updateInvoiceStatus(invoiceId, payload);
            return response.data;
        } catch (err: any) {
            return rejectWithValue(err.response?.data?.message || 'Failed to update invoice status.');
        }
    }
);


export const releaseHeldSeats = createAsyncThunk(
    'selling/releaseHeldSeats',
    async (_, { getState, rejectWithValue }) => {
        const state = getState() as RootState;
        const { heldSeats } = state.selling;

        if (heldSeats.length === 0) {
            return { releasedSeatIds: [] };
        }

        const seatIdsToRelease = heldSeats.map(seat => seat.seatId);

        try {
            const releasePromises = seatIdsToRelease.map(seatId => 
                sellingService.releaseSingleSeat(seatId)
            );
            await Promise.all(releasePromises);
            return { releasedSeatIds: seatIdsToRelease };
        } catch (err: any) {
            return rejectWithValue({ 
                errorMessage: err.response?.data?.message || 'Failed to release some seats.',
                seatIdsAttempted: seatIdsToRelease 
            });
        }
    }
);

export const createSellingInvoice = createAsyncThunk(
    'selling/createInvoice',
    // Đảm bảo kiểu dữ liệu cho payload cho phép các mảng có thể là undefined
    async (payloadData: {
      accountId?: string| null;
      totalAmount: number;
      useScore?: number;
      promotionId?: string;
      paymentMethod: 'cash' | 'card' | 'momo' | 'vnpay';
      movieId: string;
      selectedSeatInfos?: SelectedSeatInfo[];
      selectedConcessionInfos?: SelectedConcessionInfo[];
      movieShowtimeId: number;
      status: 'pending';
    }, { rejectWithValue, getState }) => { // Thêm getState nếu bạn cần truy cập state hiện tại
        try {
            // === BEGIN: SỬA LỖI - KHAI BÁO BIẾN TRƯỚC KHI SỬ DỤNG ===
            // Lấy các mảng từ payload, nếu không có thì gán giá trị mặc định là mảng rỗng
            const seatInfos = payloadData.selectedSeatInfos || [];
            const concessionInfos = payloadData.selectedConcessionInfos || [];
            // === END: SỬA LỖI ===

            // Bây giờ các biến `seatInfos` và `concessionInfos` đã tồn tại
            const finalPayload: CreateInvoicePayload = {
                account_id: payloadData.accountId ?? null,
                total_amount: payloadData.totalAmount,
                use_score: payloadData.useScore || 0,
                promotion_id: payloadData.promotionId,
                payment_method: payloadData.paymentMethod,
                movie_id: payloadData.movieId,
                
                // Sử dụng các biến đã được khai báo an toàn ở trên
                seat_ids: seatInfos.map(s => s.seatId.toString()),
                food_drink_items: concessionInfos.map(c => ({
                    food_drink_id: c.foodDrinkId.toString(),
                    quantity: c.quantity,
                })),

                movie_showtime_id: payloadData.movieShowtimeId.toString(),
                status: payloadData.status,
            };
            
            // Gọi API với payload đã được chuẩn bị kỹ lưỡng
            const response = await sellingService.createInvoice(finalPayload);
            
            if (response.success) {
                return response.data;
            } else {
                // Ném lỗi nếu API trả về { success: false }
                throw new Error(response.message || 'Failed to create invoice.');
            }
        } catch (err: any) {
            // Bắt lỗi và reject
            return rejectWithValue(err.message || err.response?.data?.message || 'An unknown error occurred during invoice creation.');
        }
    }
);


export const updateSeatsToBooked = createAsyncThunk(
  'selling/updateSeatsToBooked',
  async (invoiceId: string, { rejectWithValue }) => {
    try {
      const response = await sellingService.updateSeatsToBooked(invoiceId);
      return response.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || 'Failed to book seats.');
    }
  }
);

export const updateSeatsToAvailable = createAsyncThunk(
  'selling/updateSeatsToAvailable',
  async (invoiceId: string, { rejectWithValue }) => {
    try {
      const response = await sellingService.updateSeatsToAvailable(invoiceId);
      return response.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || 'Failed to release seats.');
    }
  }
);

export const updateInventory = createAsyncThunk(
  'selling/updateInventory',
  async (invoiceId: string, { rejectWithValue }) => {
    try {
      const response = await sellingService.updateInventory(invoiceId);
      return response.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || 'Failed to update inventory.');
    }
  }
);

export const logScoreTransaction = createAsyncThunk(
  'selling/logScoreTransaction',
  async (invoiceId: string, { rejectWithValue }) => {
    try {
      const response = await sellingService.logScoreTransaction(invoiceId);
      return response.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || 'Failed to log score.');
    }
  }
);

// --- Redux Slice ---
const sellingSlice = createSlice({
  name: 'selling',
  initialState,
  
  reducers: {
    selectShowtime: (state, action: PayloadAction<Showtime | null>) => {
      state.selectedShowtime = action.payload;
      state.seatMap = [];
      state.cleanSeatLayout = [];
      state.selectedSeats = [];
      state.selectedConcessions = [];
      state.heldSeats = [];
      state.holdExpiresAt = null;
      state.appliedPromotion = null;
      state.validationSuggestion = null;
      calculateTotals(state);
    },
    toggleSeat: (state, action: PayloadAction<SelectedSeatInfo>) => {
      const { seatId } = action.payload;
      const clickedCleanSeat = state.cleanSeatLayout.find(s => s.seatId === seatId);
      if (!clickedCleanSeat || clickedCleanSeat.status === 'booked' || clickedCleanSeat.status === 'held') {
          return;
      }
      const seatIndex = state.selectedSeats.findIndex(s => s.seatId === seatId);
      if (seatIndex > -1) {
        state.selectedSeats.splice(seatIndex, 1);
      } else {
        state.selectedSeats.push(action.payload);
      }
      calculateTotals(state);
    },
    addConcessionItem: (state, action: PayloadAction<Concession>) => {
      const newItem = action.payload;
      const existingItem = state.selectedConcessions.find(c => c.foodDrinkId === newItem.foodDrinkId);
      if (existingItem) {
        existingItem.quantity++;
        existingItem.subtotal = existingItem.quantity * newItem.price;
      } else {
        state.selectedConcessions.push({
          foodDrinkId: newItem.foodDrinkId,
          foodDrinkName: newItem.name,
          quantity: 1,
          pricePerItem: newItem.price,
          subtotal: newItem.price,
        });
      }
      calculateTotals(state);
    },
    removeConcessionItem: (state, action: PayloadAction<string>) => {
      const itemIdToRemove = parseInt(action.payload);
      const itemIndex = state.selectedConcessions.findIndex(c => c.foodDrinkId === itemIdToRemove);
      if (itemIndex > -1) {
        const item = state.selectedConcessions[itemIndex];
        item.quantity--;
        if (item.quantity <= 0) {
          state.selectedConcessions.splice(itemIndex, 1);
        } else {
          item.subtotal = item.quantity * item.pricePerItem;
        }
      }
      calculateTotals(state);
    },
    setPaymentMethod: (state, action: PayloadAction<'cash' | 'card' | 'momo'| 'vnpay'>) => {
        state.paymentMethod = action.payload;
    },
    setSeatSuggestion: (state, action: PayloadAction<UiSuggestion | null>) => {
      state.validationSuggestion = action.payload;
    },
    clearCustomerAccount: (state) => {
      state.customerAccount = null;
      state.error = null; // Xóa luôn thông báo lỗi cũ nếu có
      if (state.status === 'failed') {
          state.status = 'idle'; // Đưa trạng thái về bình thường nếu đang lỗi
      }
    },
    clearPromotion: (state) => {
        state.appliedPromotion = null;
        calculateTotals(state);
    },
    resetSellingFlow: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMoviesWithShowtimesToday.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchMoviesWithShowtimesToday.fulfilled, (state, action: PayloadAction<MovieWithShowtimesTodayFromAPI[]>) => {
        state.status = 'succeeded';
        state.movies = action.payload.map((item): Film => {
            const movieData = item.movie;
            const showtimesData = item.showtimes;
            return {
                id: movieData.movieId,
                title: movieData.movieNameEnglish,
                poster: movieData.poster_url,
                duration: movieData.duration,
                pg: movieData.age_rating,
                genres: Array.isArray(movieData.genres) ? movieData.genres.map(g => g.genresName.trim()) : [],
                rating: movieData.rating,
                synopsis: movieData.content,
                showtimes: showtimesData.map((st, index): Showtime => ({
                    // API này thiếu movieShowtimeId, đây là vấn đề cần lưu ý
                    id: index, 
                    movieShowtimeId: -1, // Đánh dấu là ID không hợp lệ
                    startTime: st.startTime,
                    cinemaRoomId: st.cinemaRoom.cinemaRoomId,
                    cinemaRoomName: st.cinemaRoom.cinemaRoomName, // Lấy tên phòng chiếu
                    time: new Date(st.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }),
                    movieId: movieData.movieId
                })),
            };
        });
      })
      .addCase(fetchMoviesWithShowtimesToday.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload as string || 'Failed to fetch movies.';
      })
      .addCase(fetchFoodAndDrinks.pending, (state) => { state.status = 'loading'; })
      .addCase(fetchFoodAndDrinks.fulfilled, (state, action: PayloadAction<FoodDrinkFromAPI[]>) => {
        state.status = 'succeeded';

        // action.payload bây giờ là FoodDrinkFromAPI[]
        const foodDrinksFromApi = action.payload || [];

        // Áp dụng bộ lọc an toàn để loại bỏ các item không hợp lệ
        state.foodAndDrinks = foodDrinksFromApi
            .filter((apiFood: FoodDrinkFromAPI) => 
                apiFood && 
                typeof apiFood.foodDrinkId === 'number' &&
                apiFood.foodDrinkName &&
                apiFood.status === 1
            )
            .map((apiFood: FoodDrinkFromAPI): Concession => ({
              // Chuyển đổi từ kiểu API sang kiểu Concession của Frontend
              id: apiFood.foodDrinkId.toString(), // id (string) cho React key
              foodDrinkId: apiFood.foodDrinkId, // foodDrinkId (number) để xử lý logic
              name: apiFood.foodDrinkName,
              price: apiFood.price,
              quantity: apiFood.quantity, // Số lượng tồn kho
              imageUrl: apiFood.food_drink_url || '', // Dùng food_drink_url
            }));
      })
      .addCase(fetchFoodAndDrinks.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload as string || 'Failed to fetch food and drinks.';
      })

      .addCase(fetchMovieDetailsAndShowtimes.pending, (state) => { state.status = 'loading'; })
      .addCase(fetchMovieDetailsAndShowtimes.fulfilled, (state, action) => {
        state.status = 'succeeded';
        const detailsFromApi = action.payload.details;
        const showtimesFromApi = action.payload.showtimes;
        const currentMovieId = detailsFromApi.movie_id;
        
        state.selectedMovie = {
            id: detailsFromApi.movie_id,
            movieId: detailsFromApi.movie_id,
            title: detailsFromApi.movie_name_english,
            movieNameVn: detailsFromApi.movie_name_vn,
            poster: detailsFromApi.poster_url,
            duration: detailsFromApi.duration,
            pg: detailsFromApi.age_rating,
            genres: Array.isArray(detailsFromApi.genres) ? detailsFromApi.genres.map(g => g.trim()) : [],
            rating: detailsFromApi.rating,
            director: detailsFromApi.director,
            actor: detailsFromApi.actor,
            content: detailsFromApi.content,
            synopsis: detailsFromApi.content,
            trailerUrl: detailsFromApi.trailer_url,
            fromDate: detailsFromApi.from_date,
            toDate: detailsFromApi.to_date,
            bannerUrl: detailsFromApi.banner_url || '',
            productCompanyName: detailsFromApi.product_company_name || '',
            versionName: detailsFromApi.version_name || '',
        };

        // --- START: LOGIC GỘP DỮ LIỆU ---
        state.showtimes = showtimesFromApi.map((stFromApi: ShowtimeShortFromAPI): Showtime => {
          return {
            id: stFromApi.movie_showtime_id,
            movieShowtimeId: stFromApi.movie_showtime_id,
            startTime: stFromApi.start_time,
            cinemaRoomId: stFromApi.cinema_room_id,
            // SỬ DỤNG HÀM HELPER ĐỂ MAP TÊN PHÒNG TỪ ID
            cinemaRoomName: getCinemaRoomNameById(stFromApi.cinema_room_id),
            time: new Date(stFromApi.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }),
            movieId: currentMovieId,
          };
        });

        if (state.showtimes.length > 0 && !state.selectedShowtime) {
            state.selectedShowtime = state.showtimes[0];
        } else if (state.selectedShowtime && !state.showtimes.some(s => s.movieShowtimeId === state.selectedShowtime?.movieShowtimeId)) {
            state.selectedShowtime = state.showtimes.length > 0 ? state.showtimes[0] : null;
        }
      })
      .addCase(fetchMovieDetailsAndShowtimes.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload as string || 'Failed to fetch movie details or showtimes.';
      })

      .addCase(fetchSeatMap.pending, (state) => { 
        state.status = 'loading'; 
        state.error = null;
      })
      .addCase(fetchSeatMap.fulfilled, (state, action: PayloadAction<SeatFromAPI[]>) => {
        state.status = 'succeeded';
        const seatsFromApi = action.payload; 
        if (!seatsFromApi || seatsFromApi.length === 0) {
          state.seatMap = [];
          state.cleanSeatLayout = [];
          return;
        }
        state.seatMap = seatsFromApi;
        
        state.cleanSeatLayout = action.payload.map((seatFromApi: SeatFromAPI): CleanSeat => {
            const colNumberMatch = seatFromApi.seat_code.match(/[A-Z]?(\d+)/); 
            const seatNumber = colNumberMatch ? parseInt(colNumberMatch[1], 10) : -1;
            let position: CleanSeat['position'] = 'normal';
            const rowLetter = seatFromApi.seat_code[0];
            if (rowLetter >= 'A' && rowLetter <= 'J') {
                if (seatNumber === 3) position = 'aisle-right';
                else if (seatNumber === 11) position = 'aisle-right';
            }
            return {
                id: seatFromApi.seat_id.toString(),
                seatId: seatFromApi.seat_id,
                code: seatFromApi.seat_code,
                type: seatFromApi.seat_type_name === 'normal' ? 'standard' : (seatFromApi.seat_type_name.toLowerCase() as 'vip' | 'couple'),
                status: seatFromApi.status,
                price: seatFromApi.price,
                position: position,
            };
        });
      })
      .addCase(fetchSeatMap.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload as string || 'Failed to fetch seat map.';
      })
      
      .addCase(releaseHeldSeats.fulfilled, (state, action) => {
          const { releasedSeatIds } = action.payload;
          if (!releasedSeatIds || releasedSeatIds.length === 0) return;
          const releasedIdsSet = new Set(releasedSeatIds);
          state.cleanSeatLayout = state.cleanSeatLayout.map(seat =>
              releasedIdsSet.has(seat.seatId)
                  ? { ...seat, status: 'available' }
                  : seat
          );
          state.heldSeats = [];
          state.holdExpiresAt = null;
          state.selectedSeats = [];
          calculateTotals(state);
      })
      .addCase(releaseHeldSeats.rejected, (state, action) => {
          const payload = action.payload as { seatIdsAttempted?: number[] };
          const seatIdsAttempted = payload?.seatIdsAttempted || [];
          if (seatIdsAttempted.length > 0) {
              const attemptedIdsSet = new Set(seatIdsAttempted);
              state.cleanSeatLayout = state.cleanSeatLayout.map(seat =>
                  attemptedIdsSet.has(seat.seatId)
                      ? { ...seat, status: 'available' }
                      : seat
              );
          }
          state.heldSeats = [];
          state.holdExpiresAt = null;
          state.selectedSeats = [];
          calculateTotals(state);
          state.error = "Failed to release all seats. Please try again.";
      })
      .addCase(checkPromotion.pending, (state) => { 
        state.promotionSearch.status = 'loading'; 
        state.promotionSearch.error = null; })
      .addCase(checkPromotion.fulfilled, (state, action: PayloadAction<PromotionFromAPI>) => {
        state.promotionSearch.status = 'succeeded';
        const apiPromo = action.payload;
        state.appliedPromotion = {
            promotionId: apiPromo.promotion_id,
            promotionCode: apiPromo.promotion_code,
            title: apiPromo.title,
            discountLevel: apiPromo.discount_level,
            detail: apiPromo.detail,
            startTime: apiPromo.start_time,
            endTime: apiPromo.end_time,
            image: apiPromo.image,
            quantity: apiPromo.quantity,
        };
        calculateTotals(state);
      })
      .addCase(checkPromotion.rejected, (state, action) => {
        state.promotionSearch.status = 'failed';
        state.promotionSearch.error = action.payload as string || 'Invalid promotion code.';
      })
      .addCase(holdSeatsForShowtime.pending, (state) => { state.status = 'loading'; })
      .addCase(holdSeatsForShowtime.fulfilled, (state, action: PayloadAction<HeldSeatFromAPI[]>) => {
          state.status = 'succeeded';
          const heldSeatsFromApi = action.payload;
          if (heldSeatsFromApi.length === 0) {
              state.error = "Could not hold any seats.";
              state.status = 'failed';
              return;
          }
          state.holdExpiresAt = heldSeatsFromApi[0].expire_time;
          state.heldSeats = heldSeatsFromApi.map((apiSeat): CleanSeat => ({
              id: apiSeat.seat_id.toString(),
              seatId: apiSeat.seat_id,
              code: apiSeat.seat_code,
              type: apiSeat.seat_type_name === 'normal' ? 'standard' : apiSeat.seat_type_name.toLowerCase() as 'vip' | 'couple',
              price: apiSeat.price,
              status: 'held',
              position: 'normal',
          }));
          const heldSeatIds = new Set(heldSeatsFromApi.map(s => s.seat_id));
          state.cleanSeatLayout = state.cleanSeatLayout.map(seat => 
              heldSeatIds.has(seat.seatId)
                  ? { ...seat, status: 'held' }
                  : seat
          );
      })
      .addCase(holdSeatsForShowtime.rejected, (state, action) => {
        state.status = 'failed';
        state.error = (action.payload as string) || 'Failed to hold seats.';
      })
      .addCase(createSellingInvoice.pending, (state) => { state.status = 'loading'; })
      .addCase(createSellingInvoice.fulfilled, (state, action: PayloadAction<CreateInvoiceResponseFromAPI>) => {
        state.status = 'succeeded';
        state.invoiceResult = action.payload;
        state.cleanSeatLayout = state.cleanSeatLayout.map(seat => 
            state.selectedSeats.some(s => s.seatId === seat.seatId)
                ? { ...seat, status: 'booked' }
                : seat
        );
        calculateTotals(state);
      })
      .addCase(createSellingInvoice.rejected, (state, action) => {
        state.status = 'failed';
        state.error = (action.payload as string) || 'Failed to create invoice.';
        state.cleanSeatLayout = state.cleanSeatLayout.map(seat => 
            state.selectedSeats.some(s => s.seatId === seat.seatId) && seat.status === 'held'
                ? { ...seat, status: 'available' }
                : seat
        );
      })
      .addCase(updateInvoiceStatusToPaid.pending, (state) => {
            state.status = 'loading';
            state.error = null;
        })
      .addCase(updateInvoiceStatusToPaid.fulfilled, (state, action: PayloadAction<UpdateInvoiceStatusResponse>) => {
          state.status = 'succeeded';
          if (state.invoiceResult && state.invoiceResult.invoice_id === action.payload.invoice_id) {
              // Lấy trạng thái mới trực tiếp từ response của API
              state.invoiceResult.status = action.payload.new_status;
          }
          console.log("Invoice status updated:", action.payload);
      })
      .addCase(updateInvoiceStatusToPaid.rejected, (state, action) => {
          state.status = 'failed';
          state.error = action.payload as string;
      })
      .addCase(fetchVnpayUrl.pending, (state) => {
          state.status = 'loading';
          state.error = null;
      })
      .addCase(fetchVnpayUrl.fulfilled, (state, action: PayloadAction<CreateVnpayUrlResponse>) => {
          // Khi lấy URL thành công, không cần làm gì nhiều ở state,
          // chỉ cần cập nhật status. Component sẽ xử lý việc chuyển hướng.
          state.status = 'succeeded';
      })
      .addCase(fetchVnpayUrl.rejected, (state, action) => {
          state.status = 'failed';
          state.error = (action.payload as string) || 'An error occurred while fetching VNPAY URL.';
      })
      .addCase(fetchInvoiceDetailsForConfirmation.pending, (state) => {
        state.status = 'loading';
        state.error = null;
        state.confirmationDetails = null; // Xóa dữ liệu cũ khi bắt đầu tải
      })
      .addCase(fetchInvoiceDetailsForConfirmation.fulfilled, (state, action: PayloadAction<ConfirmationDetails>) => {
        state.status = 'succeeded';
        state.confirmationDetails = action.payload; // Lưu dữ liệu mới vào state
      })
      .addCase(fetchInvoiceDetailsForConfirmation.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload as string;
      })
      .addCase(fetchCustomerAccountByPhone.pending, (state) => {
        state.customerSearch.status = 'loading';
        state.customerAccount = null;
        state.customerSearch.error = null;
      })
      .addCase(fetchCustomerAccountByPhone.fulfilled, (state, action: PayloadAction<CustomerAccountFromAPI>) => {
        state.customerSearch.status = 'succeeded';
        state.customerAccount = {
            accountId: action.payload.account_id,
            fullName: action.payload.full_name,
            phoneNumber: action.payload.phone_number,
            email: action.payload.email,
        };
      })
      .addCase(fetchCustomerAccountByPhone.rejected, (state, action) => {
        state.customerSearch.status = 'failed';
        state.customerAccount = null;
        state.customerSearch.error = action.payload as string || 'Customer not found.';
      });
  },
});

export const {
  selectShowtime,
  toggleSeat,
  addConcessionItem,
  removeConcessionItem,
  setPaymentMethod,
  setSeatSuggestion,
  clearPromotion,
  resetSellingFlow,
  clearCustomerAccount, 
  
} = sellingSlice.actions;

export default sellingSlice.reducer;
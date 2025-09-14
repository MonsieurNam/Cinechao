import { render, screen, waitFor, within } from "@testing-library/react";
import BookingSuccessPage from "@/features/booking/BookingSuccessPage";
import { useParams, useNavigate } from "react-router-dom";
import * as bookingService from "@/services/booking";
import { toast } from "sonner";

// Mocks
jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useParams: jest.fn(),
  useNavigate: jest.fn(),
}));

jest.mock("@/services/booking", () => ({
  bookingService: {
    getInvoiceDetails: jest.fn(),
  },
    getInvoiceDetails: jest.fn(),
}));

jest.mock("sonner", () => ({
  toast: {
    info: jest.fn(),
  },
}));

const mockUseParams = useParams as jest.Mock;
const mockUseNavigate = useNavigate as jest.Mock;
const mockGetInvoiceDetails = bookingService.bookingService.getInvoiceDetails as jest.Mock;

const mockInvoiceDetails = {
  invoice: {
    INVOICE_ID: "INV12345",
    BOOKING_DATE: "2025-07-22T15:30:00Z",
    PAYMENT_METHOD: "Credit Card",
    TOTAL_AMOUNT: 500,
    STATUS: "paid",
    customer_name: "John Doe",
    customer_email: "john@example.com",
    customer_phone: "1234567890",
  },
  movie: {
    MOVIE_NAME_ENGLISH: "Inception",
    DURATION: 148,
    RATING: 4.8,
    AGE_RATING: "PG-13",
    VERSION_NAME: "IMAX 3D",
    DIRECTOR: "Christopher Nolan",
    ACTOR: "Leonardo DiCaprio",
    POSTER_URL: "poster.jpg",
  },
  showtime: {
    START_TIME: "2025-07-23T19:00:00Z",
    ROOM_NAME: "Room A",
    ROOM_TYPE: "IMAX",
  },
  seats: [
    { SEAT_ID: "S1", SEAT_CODE: "A1", SEAT_TYPE_NAME: "VIP", PRICE: 200 },
    { SEAT_ID: "S2", SEAT_CODE: "A2", SEAT_TYPE_NAME: "normal", PRICE: 150 },
  ],
  food_drinks: [],
  promotion: null,
  genres: [{ GENRES_ID: 1, GENRES_NAME: "Sci-Fi" }],
  summary: {
    total_seat_price: 350,
    total_food_drink_price: 0,
    subtotal: 350,
    final_amount: 500,
    score_used: 10,
    score_earned: 50,
  },
};

beforeEach(() => {
  jest.clearAllMocks();
});

test("TC01 - displays loading screen while fetching invoice details", async () => {
  mockUseParams.mockReturnValue({ invoiceId: "abc123" });
  mockUseNavigate.mockReturnValue(jest.fn());
  mockGetInvoiceDetails.mockReturnValue(new Promise(() => {}));

  render(<BookingSuccessPage />);
  expect(screen.getByText("Loading your booking details...")).toBeInTheDocument();
});

test("TC02 - shows error screen when invoiceId is missing", async () => {
  mockUseParams.mockReturnValue({});
  mockUseNavigate.mockReturnValue(jest.fn());

  render(<BookingSuccessPage />);
  await waitFor(() => {
    expect(screen.getByText("Something went wrong")).toBeInTheDocument();
    expect(screen.getByText("Invalid Invoice ID")).toBeInTheDocument();
  });
});

test("TC03 - shows error screen when fetching invoice fails", async () => {
  mockUseParams.mockReturnValue({ invoiceId: "xyz456" });
  mockUseNavigate.mockReturnValue(jest.fn());
  mockGetInvoiceDetails.mockRejectedValue(new Error("Network error"));

  render(<BookingSuccessPage />);
  await waitFor(() => {
    expect(screen.getByText("Something went wrong")).toBeInTheDocument();
    expect(
      screen.getByText("An error occurred while loading information")
    ).toBeInTheDocument();
  });
});

test("TC04 - displays booking success message when invoiceDetails is fetched", async () => {
  mockUseParams.mockReturnValue({ invoiceId: "INV12345" });
  mockUseNavigate.mockReturnValue(jest.fn());
  mockGetInvoiceDetails.mockResolvedValue({ success: true, data: mockInvoiceDetails });

  render(<BookingSuccessPage />);
  expect(await screen.findByText("Booking Successful!")).toBeInTheDocument();
});

test("TC06 - displays movie information correctly", async () => {
  mockUseParams.mockReturnValue({ invoiceId: "INV12345" });
  mockUseNavigate.mockReturnValue(jest.fn());
  mockGetInvoiceDetails.mockResolvedValue({ success: true, data: mockInvoiceDetails });

  render(<BookingSuccessPage />);

  expect(await screen.findByText("Movie Information")).toBeInTheDocument();
  expect(screen.getByText("Inception")).toBeInTheDocument();
  expect(screen.getByText("148 min")).toBeInTheDocument();
  expect(screen.getByText("⭐ 4.8/5")).toBeInTheDocument();
  expect(screen.getByText("PG-13")).toBeInTheDocument();
  expect(screen.getByText("IMAX 3D")).toBeInTheDocument();
  expect(screen.getByText("Christopher Nolan")).toBeInTheDocument();
  expect(screen.getByText("Leonardo DiCaprio")).toBeInTheDocument();
});

test("TC06b - does not display rating when rating is 0 or invalid", async () => {
  const movieWithoutRating = {
    ...mockInvoiceDetails,
    movie: {
      ...mockInvoiceDetails.movie,
      RATING: 0,
    },
  };

  mockUseParams.mockReturnValue({ invoiceId: "INV12345" });
  mockUseNavigate.mockReturnValue(jest.fn());
  mockGetInvoiceDetails.mockResolvedValue({ success: true, data: movieWithoutRating });

  render(<BookingSuccessPage />);

  expect(await screen.findByText("Movie Information")).toBeInTheDocument();
  expect(screen.getByText("Inception")).toBeInTheDocument();
  expect(screen.getByText("148 min")).toBeInTheDocument();
  expect(screen.queryByText("⭐ 0/5")).not.toBeInTheDocument();
  expect(screen.getByText("PG-13")).toBeInTheDocument();
  expect(screen.getByText("IMAX 3D")).toBeInTheDocument();
});

test("TC07 - displays selected seats with correct quantity and price", async () => {
  mockUseParams.mockReturnValue({ invoiceId: "INV12345" });
  mockUseNavigate.mockReturnValue(jest.fn());
  mockGetInvoiceDetails.mockResolvedValue({ success: true, data: mockInvoiceDetails });

  render(<BookingSuccessPage />);

  expect(await screen.findByText(/Selected Seats \(2 seats\)/)).toBeInTheDocument();
  expect(screen.getByText("A1")).toBeInTheDocument();
  expect(screen.getByText("A2")).toBeInTheDocument();
  expect(screen.getByText("VIP")).toBeInTheDocument();
  expect(screen.getByText("normal")).toBeInTheDocument();
  expect(screen.getByText("$200.00")).toBeInTheDocument();
  expect(screen.getByText("$150.00")).toBeInTheDocument();
});

test("TC08 - does not display Food & Beverages section when food_drinks is empty", async () => {
  mockUseParams.mockReturnValue({ invoiceId: "INV12345" });
  mockUseNavigate.mockReturnValue(jest.fn());
  mockGetInvoiceDetails.mockResolvedValue({ success: true, data: mockInvoiceDetails });

  render(<BookingSuccessPage />);

  await waitFor(() => {
    expect(screen.queryByText(/Food & Beverages/)).not.toBeInTheDocument();
  });
});

test("TC09 - displays promotion information when available", async () => {
  const promoData = {
    ...mockInvoiceDetails,
    promotion: {
      PROMOTION_NAME: "Summer Sale",
      DESCRIPTION: "Get 10% off your booking!",
      DISCOUNT_PERCENT: 10,
    },
  };

  mockUseParams.mockReturnValue({ invoiceId: "INV12345" });
  mockUseNavigate.mockReturnValue(jest.fn());
  mockGetInvoiceDetails.mockResolvedValue({ success: true, data: promoData });

  render(<BookingSuccessPage />);

  expect(await screen.findByText("Applied Promotion")).toBeInTheDocument();
  expect(screen.getByText("Summer Sale")).toBeInTheDocument();
  expect(screen.getByText("Get 10% off your booking!")).toBeInTheDocument();
  expect(screen.getByText(/10% Discount Applied/)).toBeInTheDocument();
});

test("TC10 - displays payment summary correctly", async () => {
  render(<BookingSuccessPage />);

  const paymentCard = await screen.findByText("Payment Summary");
  const cardSection = paymentCard.closest("div")?.parentElement?.parentElement;
  const scoped = within(cardSection as HTMLElement);

  // Tìm theo label và scope vào block tương ứng
  const seatTotalRow = scoped.getByText("Seat Total:").closest("div")!;
  const subtotalRow = scoped.getByText("Subtotal:").closest("div")!;
  const foodRow = scoped.getByText("Food & Beverages:").closest("div")!;
  const totalRow = scoped.getByText("Total:").closest("div")!;

  // Scoped query theo row
  expect(within(seatTotalRow).getByText("$350.00")).toBeInTheDocument();
  expect(within(foodRow).getByText("$0.00")).toBeInTheDocument();
  expect(within(subtotalRow).getByText("$350.00")).toBeInTheDocument();
  expect(within(totalRow).getByText("$500.00")).toBeInTheDocument();
});

test("TC11 - displays customer information correctly", async () => {
  mockUseParams.mockReturnValue({ invoiceId: "INV12345" });
  mockUseNavigate.mockReturnValue(jest.fn());
  mockGetInvoiceDetails.mockResolvedValue({ success: true, data: mockInvoiceDetails });

  render(<BookingSuccessPage />);

  expect(await screen.findByText("Customer Details")).toBeInTheDocument();
  expect(screen.getByText("John Doe")).toBeInTheDocument();
  expect(screen.getByText("john@example.com")).toBeInTheDocument();
  expect(screen.getByText("1234567890")).toBeInTheDocument();
});

test("TC12 - displays important information notes", async () => {
  mockUseParams.mockReturnValue({ invoiceId: "INV12345" });
  mockUseNavigate.mockReturnValue(jest.fn());
  mockGetInvoiceDetails.mockResolvedValue({ success: true, data: mockInvoiceDetails });

  render(<BookingSuccessPage />);

  expect(await screen.findByText("Important Information")).toBeInTheDocument();
  expect(screen.getByText(/Please arrive at least 15 minutes/)).toBeInTheDocument();
  expect(screen.getByText(/Bring valid ID/)).toBeInTheDocument();
  expect(screen.getByText(/Tickets are non-refundable/)).toBeInTheDocument();
  expect(screen.getByText(/Please silence your phone/)).toBeInTheDocument();
});

test("TC13 - clicking Back to Home navigates to '/'", async () => {
  const mockNavigate = jest.fn();
  mockUseParams.mockReturnValue({ invoiceId: "INV12345" });
  mockUseNavigate.mockReturnValue(mockNavigate);
  mockGetInvoiceDetails.mockResolvedValue({ success: true, data: mockInvoiceDetails });

  render(<BookingSuccessPage />);
  const button = await screen.findByRole("button", { name: /Back to Home/i });
  button.click();

  expect(mockNavigate).toHaveBeenCalledWith("/");
});

test("TC14 - clicking View Booking History triggers toast", async () => {
  mockUseParams.mockReturnValue({ invoiceId: "INV12345" });
  mockUseNavigate.mockReturnValue(jest.fn());
  mockGetInvoiceDetails.mockResolvedValue({ success: true, data: mockInvoiceDetails });

  render(<BookingSuccessPage />);
  const button = await screen.findByRole("button", { name: /View Booking History/i });
  button.click();

  expect(toast.info).toHaveBeenCalledWith(
    "Booking history feature is under development. Coming soon!",
    expect.objectContaining({
      description: expect.any(String),
      duration: 4000,
    })
  );
});

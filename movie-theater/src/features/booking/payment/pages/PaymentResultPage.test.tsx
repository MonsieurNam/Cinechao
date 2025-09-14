import { render, screen, waitFor, act, fireEvent } from "@testing-library/react";
import PaymentResultPage from "@/features/booking/payment/pages/PaymentResultPage";
import { createMemoryHistory } from "history";
import { Router } from "react-router-dom";
import * as bookingService from "@/services/booking";
import { toast } from "react-toastify";

// Mocks
jest.mock("@/services/booking");
jest.mock("react-toastify", () => ({
  toast: {
    success: jest.fn(),
    error: jest.fn(),
    isActive: jest.fn(),
  },
}));

const mockSetSeatsBooked = bookingService.bookingService.setSeatsBooked as jest.Mock;
const mockSetSeatsAvailable = bookingService.bookingService.setSeatsAvailable as jest.Mock;
const mockUpdateInventory = bookingService.bookingService.updateInventory as jest.Mock;
const mockUpdateInvoiceStatus = bookingService.bookingService.updateInvoiceStatus as jest.Mock;

const renderWithRouter = (route: string) => {
  const history = createMemoryHistory();
  history.push(route);
  return render(
    <Router location={history.location} navigator={history}>
      <PaymentResultPage />
    </Router>
  );
};

beforeEach(() => {
  jest.clearAllMocks();
  localStorage.clear();
  jest.useFakeTimers();
  
});

afterEach(() => {
  jest.runOnlyPendingTimers();
  jest.useRealTimers();

   // Default resolve để không cần lặp lại
  mockSetSeatsBooked.mockResolvedValue({});
  mockUpdateInvoiceStatus.mockResolvedValue({});
  mockUpdateInventory.mockResolvedValue({});
});

describe("PaymentResultPage", () => {
  test("TC01: No invoice_id or orderId in URL", () => {
    renderWithRouter("/payment-result");
    expect(screen.getByText("Loading...")).toBeInTheDocument();
  });

  test("TC02: success=false with invoice_id", async () => {
    renderWithRouter("/payment-result?success=false&invoice_id=inv999");

    await waitFor(() => {
      expect(mockUpdateInvoiceStatus).toHaveBeenCalledWith("inv999", "failed");
    });
    expect(mockSetSeatsAvailable).toHaveBeenCalledWith("inv999");
    expect(toast.error).toHaveBeenCalled();
  });

  test("TC03: success=false with error message", async () => {
    renderWithRouter("/payment-result?success=false&invoice_id=inv123&message=Payment%20timeout");

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith("Payment timeout");
    });
  });

  test("TC04: bookingHasSnack exists in localStorage", () => {
    localStorage.setItem("bookingHasSnack", "true");
    renderWithRouter("/payment-result?success=true&invoice_id=abc123");
    expect(localStorage.getItem("bookingHasSnack")).toBe("true");
  });

  test("TC05: 'Go to Homepage' button works", async () => {
    renderWithRouter("/payment-result?success=false&invoice_id=abc123");
    const homeButton = await screen.findByText("🏠 Go to Homepage");
    fireEvent.click(homeButton);
    // Should navigate to home route
  });

  test("TC06: 'Try Again' button works", async () => {
    window.history.back = jest.fn();
    renderWithRouter("/payment-result?success=false&invoice_id=abc123");
    const tryAgain = await screen.findByText("🔄 Try Again");
    fireEvent.click(tryAgain);
    expect(window.history.back).toHaveBeenCalled();
  });

  test("TC07: Show animated UI while processing", async () => {
    renderWithRouter("/payment-result?success=true&invoice_id=abc123");
    expect(screen.getByText("Processing Payment")).toBeInTheDocument();
    expect(screen.getByText("Processing payment...")).toBeInTheDocument();
  });

  test("TC08: Catch block called", async () => {
    mockSetSeatsBooked.mockImplementationOnce(() => {
      throw new Error("Unexpected");
    });

    renderWithRouter("/payment-result?success=true&invoice_id=abc123");
    await act(async () => {
      jest.advanceTimersByTime(3000);
  });

    expect(toast.error).toHaveBeenCalled();
  });

  test("TC09: toast.isActive returns true → toast.success not called", async () => {
    (toast.isActive as jest.Mock).mockReturnValue(true);
    renderWithRouter("/payment-result?success=true&invoice_id=abc123");
    await act(async () => {
     jest.advanceTimersByTime(3000);
  });

    expect(toast.success).not.toHaveBeenCalled();
  });

  test("TC10: Already handled → skip handleResult", () => {
    const { rerender } = renderWithRouter("/payment-result?success=true&invoice_id=abc123");
    rerender(
      <Router location={{ pathname: "/payment-result", search: "" }} navigator={createMemoryHistory()}>
        <PaymentResultPage />
      </Router>
    );
    // Nothing should crash or run again
  });

  test("TC11: Missing 'success=true/false' → loading only", () => {
    renderWithRouter("/payment-result?invoice_id=abc123");
    expect(screen.getByText("Loading...")).toBeInTheDocument();
  });
});

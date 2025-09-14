import { render, screen, waitFor } from "@testing-library/react";
import SeatSelectionPage from "./SeatSelectionPage";
import { useParams } from "react-router-dom";

// Global mock biến
let latestLayoutProps: any = {};

// 🧩 Mocks
jest.mock("@/components/ui/MiniLoadingOverlay", () => ({
  __esModule: true,
  default: ({ show }: { show: boolean }) => (
    <div data-testid="mini-loading">{show ? "Loading..." : "Hidden"}</div>
  ),
}));

jest.mock("@/features/shared/components/seat/SeatBookingLayout", () => ({
  __esModule: true,
  default: (props: any) => {
    latestLayoutProps = props;
    return <div data-testid="seat-booking-layout">Seats Layout</div>;
  },
}));

jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useParams: jest.fn(),
}));

// ⚙️ Helper props mặc định
const defaultProps = {
  selectedSeats: [],
  onSeatSelect: jest.fn(),
};

// ♻️ Reset sau mỗi test
beforeEach(() => {
  jest.clearAllMocks();
  localStorage.clear();
  latestLayoutProps = {};
});

//
// ─── TC01 ─────────────────────────────────────────────
//
test("TC01 - Show loading while fetching data", async () => {
  (useParams as jest.Mock).mockReturnValue({ showtimeId: "123" });
  global.fetch = jest.fn(() => new Promise(() => {})) as jest.Mock;

  render(<SeatSelectionPage {...defaultProps} />);
  expect(screen.getByTestId("mini-loading")).toHaveTextContent("Loading...");
});

//
// ─── TC02 ─────────────────────────────────────────────
//
test("TC02 - Show error if showtimeId is not available", async () => {
  (useParams as jest.Mock).mockReturnValue({ showtimeId: undefined });

  render(<SeatSelectionPage {...defaultProps} />);
  await waitFor(() => {
    expect(screen.getByText("Error")).toBeInTheDocument();
    expect(screen.getByText("Showtime ID is required")).toBeInTheDocument();
  });
});

//
// ─── TC03 ─────────────────────────────────────────────
//
test("TC03 - Show error if fetch returns HTTP error", async () => {
  (useParams as jest.Mock).mockReturnValue({ showtimeId: "123" });

  global.fetch = jest.fn().mockResolvedValue({ ok: false, status: 500 });

  render(<SeatSelectionPage {...defaultProps} />);
  await waitFor(() => {
    expect(screen.getByText("Error")).toBeInTheDocument();
    expect(screen.getByText("Error loading seats data")).toBeInTheDocument();
  });
});

//
// ─── TC04 ─────────────────────────────────────────────
//
test("TC04 - Show error if API returns success: false", async () => {
  (useParams as jest.Mock).mockReturnValue({ showtimeId: "123" });

  global.fetch = jest.fn().mockResolvedValue({
    ok: true,
    json: async () => ({ success: false, data: [] }),
  });

  render(<SeatSelectionPage {...defaultProps} />);
  await waitFor(() => {
    expect(screen.getByText("Error")).toBeInTheDocument();
    expect(screen.getByText("Failed to load seats data")).toBeInTheDocument();
  });
});

//
// ─── TC05 ─────────────────────────────────────────────
//
test("TC05 - Call the correct API with showtimeId from useParams", async () => {
  (useParams as jest.Mock).mockReturnValue({ showtimeId: "456" });

  const mockFetch = jest.fn().mockResolvedValue({
    ok: true,
    json: async () => ({ success: true, data: [] }),
  });

  global.fetch = mockFetch;
  render(<SeatSelectionPage {...defaultProps} />);
  await waitFor(() => {
    expect(mockFetch).toHaveBeenCalledWith(
      "http://localhost:8080/api/booking/showtimes/456/seats",
      expect.any(Object)
    );
  });
});

//
// ─── TC06 ─────────────────────────────────────────────
//
test("TC06 - Add Authorization header if token is present", async () => {
  localStorage.setItem("token", "mocked-token");
  (useParams as jest.Mock).mockReturnValue({ showtimeId: "789" });

  const mockFetch = jest.fn().mockResolvedValue({
    ok: true,
    json: async () => ({ success: true, data: [] }),
  });

  global.fetch = mockFetch;
  render(<SeatSelectionPage {...defaultProps} />);
  await waitFor(() => {
    expect(mockFetch).toHaveBeenCalledWith(
      expect.stringContaining("/showtimes/789/seats"),
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: "Bearer mocked-token",
        }),
      })
    );
  });
});

//
// ─── TC07 ─────────────────────────────────────────────
//
test("TC07 - Do not add Authorization header if there is no token", async () => {
  (useParams as jest.Mock).mockReturnValue({ showtimeId: "101" });

  const mockFetch = jest.fn().mockResolvedValue({
    ok: true,
    json: async () => ({ success: true, data: [] }),
  });

  global.fetch = mockFetch;
  render(<SeatSelectionPage {...defaultProps} />);
  await waitFor(() => {
    const headers = mockFetch.mock.calls[0][1]?.headers;
    expect(headers.Authorization).toBeUndefined();
  });
});

//
// ─── TC08 ─────────────────────────────────────────────
//
test("TC08 - The seat data is mapped and passed to the layout.", async () => {
  (useParams as jest.Mock).mockReturnValue({ showtimeId: "102" });

  const mockAPIData = [
    {
      seat_id: 1,
      seat_code: "A1",
      seat_type_name: "VIP",
      price: 100,
      status: "available",
    },
  ];

  global.fetch = jest.fn().mockResolvedValue({
    ok: true,
    json: async () => ({ success: true, data: mockAPIData }),
  });

  render(<SeatSelectionPage {...defaultProps} />);
  await waitFor(() => {
    expect(screen.getByTestId("seat-booking-layout")).toBeInTheDocument();
  });
});

//
// ─── TC09 ─────────────────────────────────────────────
//
test("TC09 - SeatBookingLayout receives correct props", async () => {
  (useParams as jest.Mock).mockReturnValue({ showtimeId: "103" });

  const mockSeat = {
    seat_id: 2,
    seat_code: "B1",
    seat_type_name: "couple",
    price: 200,
    status: "hold",
  };

  global.fetch = jest.fn().mockResolvedValue({
    ok: true,
    json: async () => ({ success: true, data: [mockSeat] }),
  });

  const selectedSeats = [
    {
      id: "2",
      seatId: 2,
      code: "B1",
      type: "couple" as "couple",
      status: "held" as "held",
      price: 200,
    },
  ];

  render(
    <SeatSelectionPage selectedSeats={selectedSeats} onSeatSelect={jest.fn()} />
  );

  await waitFor(() => {
    expect(latestLayoutProps.seats.length).toBe(1);
    expect(latestLayoutProps.selectedSeatIds).toEqual(["2"]);
    expect(typeof latestLayoutProps.onSelect).toBe("function");
  });
});

//
// ─── TC10 ─────────────────────────────────────────────
//
test("TC10 - Call onSeatSelect if the seat status is available", async () => {
  (useParams as jest.Mock).mockReturnValue({ showtimeId: "201" });

  const mockSeat = {
    seat_id: 10,
    seat_code: "C1",
    seat_type_name: "standard",
    price: 50,
    status: "available",
  };

  global.fetch = jest.fn().mockResolvedValue({
    ok: true,
    json: async () => ({ success: true, data: [mockSeat] }),
  });

  const onSeatSelectMock = jest.fn();

  render(
    <SeatSelectionPage selectedSeats={[]} onSeatSelect={onSeatSelectMock} />
  );

  await waitFor(() => {
    latestLayoutProps.onSelect("10");
  });

  expect(onSeatSelectMock).toHaveBeenCalledWith({
    id: "10",
    seatId: 10,
    code: "C1",
    type: "standard",
    status: "available",
    price: 50,
  });
});

//
// ─── TC11 ─────────────────────────────────────────────
//
test.each([
  ["booked", "booked"],
  ["held", "hold"],
])("TC11 - Do not call onSeatSelect if seat status is %s", async (_, seatStatus) => {
  (useParams as jest.Mock).mockReturnValue({ showtimeId: "202" });

  const mockSeat = {
    seat_id: 11,
    seat_code: "C2",
    seat_type_name: "vip",
    price: 100,
    status: seatStatus,
  };

  global.fetch = jest.fn().mockResolvedValue({
    ok: true,
    json: async () => ({ success: true, data: [mockSeat] }),
  });

  const onSeatSelectMock = jest.fn();

  render(
    <SeatSelectionPage selectedSeats={[]} onSeatSelect={onSeatSelectMock} />
  );

  await waitFor(() => {
    latestLayoutProps.onSelect("11");
  });

  expect(onSeatSelectMock).not.toHaveBeenCalled();
});

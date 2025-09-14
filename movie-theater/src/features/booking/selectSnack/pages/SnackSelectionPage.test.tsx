import { render, screen, fireEvent, waitFor, within } from "@testing-library/react";
import SnackSelectionPage from '@/features/booking/selectSnack/pages/SnackSelectionPage';
import apiClient from "@/services/api";
import "@testing-library/jest-dom";
import userEvent from "@testing-library/user-event";
import { act } from "react-dom/test-utils";

// ✅ Mock API
jest.mock("@/services/api");
const mockedApiClient = apiClient as jest.Mocked<typeof apiClient>;

const mockSnacks = [
  {
    food_drink_id: 1,
    food_drink_name: "Coke",
    quantity: 10,
    price: 1.5,
    type: "drink",
    status: 1,
    food_drink_url: "url1.jpg",
  },
  {
    food_drink_id: 2,
    food_drink_name: "Pizza",
    quantity: 5,
    price: 3.5,
    type: "food",
    status: 1,
    food_drink_url: "url2.jpg",
  },
];

describe("SnackSelectionPage", () => {
  const defaultProps = {
    onPrev: jest.fn(),
    selectedSnacks: {},
    setSelectedSnacks: jest.fn(),
    setSnackList: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
    localStorage.clear();
  });

  test("TC01: Displays loading spinner when loading", () => {
    render(<SnackSelectionPage {...defaultProps} />);
    expect(screen.getByText(/Đang tải danh sách snack/i)).toBeInTheDocument();
  });

  test("TC02: Displays error when API fails", async () => {
    mockedApiClient.get.mockRejectedValueOnce(new Error("API failed"));

    await act(async () => {
      render(<SnackSelectionPage {...defaultProps} />);
    });

    await waitFor(() =>
      expect(screen.getByText(/Lỗi khi tải dữ liệu bắp nước/i)).toBeInTheDocument()
    );
  });

  test("TC03: Renders main UI after loading", async () => {
    mockedApiClient.get.mockResolvedValueOnce({ data: { success: true, data: mockSnacks } });

    render(<SnackSelectionPage {...defaultProps} />);

    expect(await screen.findByText("Snack Selection")).toBeInTheDocument();
    expect(await screen.findByText("Coke")).toBeInTheDocument();
  });

  test("TC04: Renders tabs for each snack type", async () => {
    mockedApiClient.get.mockResolvedValueOnce({ data: { success: true, data: mockSnacks } });

    render(<SnackSelectionPage {...defaultProps} />);

    expect(await screen.findByText("drink")).toBeInTheDocument();
    expect(screen.getByText("food")).toBeInTheDocument();
  });

  test("TC05: Switches tab on click", async () => {
    mockedApiClient.get.mockResolvedValueOnce({ data: { success: true, data: mockSnacks } });

    render(<SnackSelectionPage {...defaultProps} />);

    const foodTab = await screen.findByText("food");
    userEvent.click(foodTab);

    expect(await screen.findByText("Pizza")).toBeInTheDocument();
  });

  test("TC06: Displays snack card with name, price and quantity", async () => {
    mockedApiClient.get.mockResolvedValueOnce({ data: { success: true, data: mockSnacks } });

    render(<SnackSelectionPage {...defaultProps} />);

    expect(await screen.findByText("Coke")).toBeInTheDocument();
    expect(screen.getByText("$1.50")).toBeInTheDocument();
    expect(screen.getByText(/Còn lại:/i)).toBeInTheDocument();
  });

  test("TC07: Click + button increases quantity", async () => {
    const setSelectedSnacks = jest.fn();

    mockedApiClient.get.mockResolvedValueOnce({ data: { success: true, data: mockSnacks } });

    render(<SnackSelectionPage {...defaultProps} setSelectedSnacks={setSelectedSnacks} />);

    const plusButtons = await screen.findAllByRole("button", { name: "" });
    fireEvent.click(plusButtons[1]);
    expect(setSelectedSnacks).toHaveBeenCalled();
  });

  test("TC08: Click - button decreases quantity", async () => {
    const setSelectedSnacks = jest.fn();

    mockedApiClient.get.mockResolvedValueOnce({ data: { success: true, data: mockSnacks } });

    render(
      <SnackSelectionPage
        {...defaultProps}
        selectedSnacks={{ 1: 2 }}
        setSelectedSnacks={setSelectedSnacks}
      />
    );

    const minusButtons = await screen.findAllByRole("button", { name: "" });
    fireEvent.click(minusButtons[0]);
    expect(setSelectedSnacks).toHaveBeenCalled();
  });

  test("TC09: Disables + button when quantity is >= 8", async () => {
    // Giả lập API trả về dữ liệu 1 combo
    mockedApiClient.get.mockResolvedValueOnce({
        data: { success: true, data: [mockSnacks[0]] },
    });

    // Render page với combo đầu tiên đã có số lượng là 8
    render(
        <SnackSelectionPage
        {...defaultProps}
        selectedSnacks={{ 1: 8 }} // mock combo ID 1 đã có 8 cái
        />
    );

    // Tìm tiêu đề combo "Coke" (mockSnacks[0].name)
    const snackTitle = await screen.findByText("Coke");

    // Tìm thẻ bao quanh chứa snack "Coke"
    const snackCard = snackTitle.closest("div");
    expect(snackCard).toBeInTheDocument();

    // Tìm tất cả nút trong thẻ snackCard
    const buttons = within(snackCard!).getAllByRole("button");

    // Dựa trên cấu trúc UI, nút "+" là button cuối cùng trong card
    const plusButton = buttons[buttons.length - 1];

    // Kiểm tra nút "+" bị disable khi quantity = 8
    expect(plusButton).toBeDisabled();
    });


  test("TC10: Disables - when quantity == 0", async () => {
    // Giả lập dữ liệu trả về 1 combo
    mockedApiClient.get.mockResolvedValueOnce({
        data: { success: true, data: [mockSnacks[0]] },
    });

    // Render với combo ID 1 có số lượng 0
    render(
        <SnackSelectionPage
        {...defaultProps}
        selectedSnacks={{ 1: 0 }}
        />
    );

    // Tìm thẻ chứa tiêu đề snack (Coke)
    const snackTitle = await screen.findByText("Coke");
    const snackCard = snackTitle.closest("div");
    expect(snackCard).toBeInTheDocument();

    // Lấy các button bên trong combo
    const buttons = within(snackCard!).getAllByRole("button");

    // Giả sử thứ tự là: [-], [quantity], [+]
    const minusButton = buttons[0];

    // ✅ Kiểm tra nút trừ (–) phải bị disable khi quantity == 0
    expect(minusButton).toBeDisabled();
    });

    test("TC11: Increases quantity from 0 to 1 when '+' is clicked", async () => {
      const setSelectedSnacks = jest.fn();

      // Giả lập dữ liệu trả về combo Coke
      mockedApiClient.get.mockResolvedValueOnce({
        data: { success: true, data: [mockSnacks[0]] },
      });

      // Render với combo chưa chọn gì (selectedSnacks = {})
      render(
        <SnackSelectionPage
          {...defaultProps}
          selectedSnacks={{}}
          setSelectedSnacks={setSelectedSnacks}
        />
      );

      // Tìm thẻ chứa combo Coke
      const snackTitle = await screen.findByText("Coke");
      const snackCard = snackTitle.closest("div");
      expect(snackCard).toBeInTheDocument();

      // Lấy tất cả các nút trong combo card
      const buttons = within(snackCard!).getAllByRole("button");
      const plusButton = buttons[buttons.length - 1]; // nút +

      // Click nút +
      fireEvent.click(plusButton);

      // Đảm bảo hàm setSelectedSnacks được gọi
      expect(setSelectedSnacks).toHaveBeenCalled();

      // ✅ Giả lập apply callback được truyền
      const updateFn = setSelectedSnacks.mock.calls[0][0];
      const result = updateFn({}); // giả sử ban đầu chưa có gì
      expect(result).toEqual({ 1: 1 }); // quantity tăng từ 0 → 1
    });


  test("TC12: Decreases quantity when '−' is clicked after incrementing", async () => {
    let selectedSnacksState = {}; // tracked s
    // tate manually
    const setSelectedSnacks = jest.fn((updater) => {
      selectedSnacksState = updater(selectedSnacksState);
    });

    mockedApiClient.get.mockResolvedValueOnce({
      data: { success: true, data: [mockSnacks[0]] },
    });

    render(
      <SnackSelectionPage
        {...defaultProps}
        selectedSnacks={selectedSnacksState}
        setSelectedSnacks={setSelectedSnacks}
      />
    );

    const snackTitle = await screen.findByText("Coke");
    const snackCard = snackTitle.closest("div")!;
    const buttons = within(snackCard).getAllByRole("button");

    const minusButton = buttons[0];
    const plusButton = buttons[buttons.length - 1];

    // Click "+"
    fireEvent.click(plusButton);
    expect(selectedSnacksState).toEqual({ 1: 1 });

    // Click "−"
    fireEvent.click(minusButton);
    expect(selectedSnacksState).toEqual({}); // Đã xóa vì về 0
  });
});

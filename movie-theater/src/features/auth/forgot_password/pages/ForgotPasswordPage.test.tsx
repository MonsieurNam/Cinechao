import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ForgotPasswordPage from './ForgotPasswordPage';
import { BrowserRouter } from 'react-router-dom';

const mockNavigate = jest.fn();

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

const renderWithRouter = () => {
  render(
    <BrowserRouter>
      <ForgotPasswordPage />
    </BrowserRouter>
  );
};

describe('ForgotPasswordPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('TC01 - Renders forgot password form correctly', () => {
    renderWithRouter();
    expect(screen.getByText(/Quên mật khẩu/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Nhập email của bạn/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Gửi email đặt lại/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Quay lại đăng nhập/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Quay về trang chủ/i })).toBeInTheDocument();
  });

  test('TC02 - Allows user to input email', () => {
    renderWithRouter();
    const input = screen.getByPlaceholderText(/Nhập email của bạn/i);
    fireEvent.change(input, { target: { value: 'user@example.com' } });
    expect(input).toHaveValue('user@example.com');
  });

  test('TC03 - Prevents submit with empty email (required)', () => {
    renderWithRouter();
    const input = screen.getByPlaceholderText(/Nhập email của bạn/i);
    fireEvent.change(input, { target: { value: '' } });
    fireEvent.click(screen.getByRole('button', { name: /Gửi email đặt lại/i }));
    expect(screen.queryByText(/Email đã được gửi!/i)).not.toBeInTheDocument();
  });

  test('TC04 - Submit valid email shows success message', () => {
    renderWithRouter();
    const input = screen.getByPlaceholderText(/Nhập email của bạn/i);
    fireEvent.change(input, { target: { value: 'user@example.com' } });
    fireEvent.click(screen.getByRole('button', { name: /Gửi email đặt lại/i }));
    expect(screen.getByText(/Email đã được gửi!/i)).toBeInTheDocument();
    expect(screen.getByText(/user@example.com/i)).toBeInTheDocument();
  });

  test('TC05 - Click "Back to Login" from success view navigates to login', () => {
    renderWithRouter();
    fireEvent.change(screen.getByPlaceholderText(/Nhập email của bạn/i), {
      target: { value: 'user@example.com' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Gửi email đặt lại/i }));
    fireEvent.click(screen.getByRole('button', { name: /Quay lại đăng nhập/i }));
    expect(mockNavigate).toHaveBeenCalledWith('/login');
  });

  test('TC06 - Click "Resend Email" returns to form', () => {
    renderWithRouter();
    fireEvent.change(screen.getByPlaceholderText(/Nhập email của bạn/i), {
      target: { value: 'user@example.com' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Gửi email đặt lại/i }));
    fireEvent.click(screen.getByRole('button', { name: /Gửi lại email/i }));
    expect(screen.getByText(/Quên mật khẩu/i)).toBeInTheDocument();
  });

  test('TC07 - Click "Back to Login" from form view navigates to login', () => {
    renderWithRouter();
    fireEvent.click(screen.getByRole('button', { name: /Quay lại đăng nhập/i }));
    expect(mockNavigate).toHaveBeenCalledWith('/login');
  });

  test('TC08 - Click "Back to Home" navigates to home', () => {
    renderWithRouter();
    fireEvent.click(screen.getByRole('button', { name: /Quay về trang chủ/i }));
    expect(mockNavigate).toHaveBeenCalledWith('/');
  });

  test('TC09 - Submit by "Enter" button', async () => {
    renderWithRouter();
    const input = screen.getByPlaceholderText(/Nhập email của bạn/i);
    await userEvent.type(input, 'user@example.com{enter}');

    expect(screen.getByText(/Email đã được gửi!/i)).toBeInTheDocument();
  });

  test('TC10 - Send the email again while keeping the original email entered.', () => {
    renderWithRouter();

    const emailInput = screen.getByPlaceholderText(/Nhập email của bạn/i);
    fireEvent.change(emailInput, { target: { value: 'old@example.com' } });
    fireEvent.click(screen.getByRole('button', { name: /Gửi email đặt lại/i }));

    fireEvent.click(screen.getByRole('button', { name: /Gửi lại email/i }));

    expect(screen.getByPlaceholderText(/Nhập email của bạn/i)).toHaveValue('old@example.com');
  });

  test('TC11 - Change email after returning from the confirmation page', () => {
    renderWithRouter();

    const input = screen.getByPlaceholderText(/Nhập email của bạn/i);
    fireEvent.change(input, { target: { value: 'first@example.com' } });
    fireEvent.click(screen.getByRole('button', { name: /Gửi email đặt lại/i }));

    fireEvent.click(screen.getByRole('button', { name: /Gửi lại email/i }));

    const newInput = screen.getByPlaceholderText(/Nhập email của bạn/i);
    fireEvent.change(newInput, { target: { value: 'new@example.com' } });

    expect(newInput).toHaveValue('new@example.com');
  });
});

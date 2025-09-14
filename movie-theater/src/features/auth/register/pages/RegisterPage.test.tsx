import { render, screen, fireEvent } from '@testing-library/react';
import RegisterPage from './RegisterPage';
import { BrowserRouter } from 'react-router-dom';

const mockNavigate = jest.fn();

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

global.alert = jest.fn();

const renderWithRouter = () => {
  render(
    <BrowserRouter>
      <RegisterPage />
    </BrowserRouter>
  );
};

describe('RegisterPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('TC01 - Renders all form fields and buttons', () => {
    renderWithRouter();
    expect(screen.getByPlaceholderText(/Nhập họ và tên/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Nhập email/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Nhập số điện thoại/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Nhập mật khẩu/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Nhập lại mật khẩu/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Đăng ký/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Đăng nhập ngay/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Quay về trang chủ/i })).toBeInTheDocument();
  });

  test('TC02 - Allows user to enter input', () => {
    renderWithRouter();
    fireEvent.change(screen.getByPlaceholderText(/Nhập họ và tên/i), {
      target: { value: 'Nguyễn Văn A' },
    });
    fireEvent.change(screen.getByPlaceholderText(/Nhập email/i), {
      target: { value: 'a@example.com' },
    });
    fireEvent.change(screen.getByPlaceholderText(/Nhập số điện thoại/i), {
      target: { value: '0912345678' },
    });
    fireEvent.change(screen.getByPlaceholderText(/Nhập mật khẩu/i), {
      target: { value: 'password' },
    });
    fireEvent.change(screen.getByPlaceholderText(/Nhập lại mật khẩu/i), {
      target: { value: 'password' },
    });

    expect(screen.getByPlaceholderText(/Nhập họ và tên/i)).toHaveValue('Nguyễn Văn A');
    expect(screen.getByPlaceholderText(/Nhập email/i)).toHaveValue('a@example.com');
    expect(screen.getByPlaceholderText(/Nhập số điện thoại/i)).toHaveValue('0912345678');
    expect(screen.getByPlaceholderText(/Nhập mật khẩu/i)).toHaveValue('password');
    expect(screen.getByPlaceholderText(/Nhập lại mật khẩu/i)).toHaveValue('password');
  });

  test('TC03 - Submits form and navigates to /login', () => {
    renderWithRouter();
    fireEvent.change(screen.getByPlaceholderText(/Nhập họ và tên/i), {
      target: { value: 'Nguyễn Văn A' },
    });
    fireEvent.change(screen.getByPlaceholderText(/Nhập email/i), {
      target: { value: 'a@example.com' },
    });
    fireEvent.change(screen.getByPlaceholderText(/Nhập số điện thoại/i), {
      target: { value: '0912345678' },
    });
    fireEvent.change(screen.getByPlaceholderText(/Nhập mật khẩu/i), {
      target: { value: 'password123' },
    });
    fireEvent.change(screen.getByPlaceholderText(/Nhập lại mật khẩu/i), {
      target: { value: 'password123' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Đăng ký/i }));
    expect(global.alert).toHaveBeenCalledWith('Đăng ký thành công! Chuyển đến trang đăng nhập.');
    expect(mockNavigate).toHaveBeenCalledWith('/login');
  });

  test('TC04 - Navigates to /login when login button clicked', () => {
    renderWithRouter();
    fireEvent.click(screen.getByRole('button', { name: /Đăng nhập ngay/i }));
    expect(mockNavigate).toHaveBeenCalledWith('/login');
  });

  test('TC05 - Navigates to home page when home button clicked', () => {
    renderWithRouter();
    fireEvent.click(screen.getByRole('button', { name: /Quay về trang chủ/i }));
    expect(mockNavigate).toHaveBeenCalledWith('/');
  });

  test('TC06 - Prevent submission if required field is empty', () => {
    renderWithRouter();
    fireEvent.change(screen.getByPlaceholderText(/Nhập họ và tên/i), {
      target: { value: '' },
    });
    fireEvent.change(screen.getByPlaceholderText(/Nhập email/i), {
      target: { value: 'test@example.com' },
    });
    fireEvent.change(screen.getByPlaceholderText(/Nhập số điện thoại/i), {
      target: { value: '0398765432' },
    });
    fireEvent.change(screen.getByPlaceholderText(/Nhập mật khẩu/i), {
      target: { value: 'password' },
    });
    fireEvent.change(screen.getByPlaceholderText(/Nhập lại mật khẩu/i), {
      target: { value: 'password' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Đăng ký/i }));

    expect(global.alert).not.toHaveBeenCalled();
    expect(mockNavigate).not.toHaveBeenCalled();
  });

  test('TC07 - Accepts valid Vietnamese phone number', () => {
    renderWithRouter();
    fireEvent.change(screen.getByPlaceholderText(/Nhập họ và tên/i), {
      target: { value: 'Nguyen Van A' },
    });
    fireEvent.change(screen.getByPlaceholderText(/Nhập email/i), {
      target: { value: 'test@example.com' },
    });
    fireEvent.change(screen.getByPlaceholderText(/Nhập số điện thoại/i), {
      target: { value: '0398765432' },
    });
    fireEvent.change(screen.getByPlaceholderText(/Nhập mật khẩu/i), {
      target: { value: 'password123' },
    });
    fireEvent.change(screen.getByPlaceholderText(/Nhập lại mật khẩu/i), {
      target: { value: 'password123' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Đăng ký/i }));

    expect(global.alert).toHaveBeenCalled();
    expect(mockNavigate).toHaveBeenCalledWith('/login');
  });

  test('TC08 - Rejects invalid email format (basic HTML constraint)', () => {
    renderWithRouter();
    const emailInput = screen.getByPlaceholderText(/Nhập email/i) as HTMLInputElement;
    fireEvent.change(emailInput, { target: { value: 'abc@' } });
    expect(emailInput.checkValidity()).toBe(false);
  });

  test('TC09 - Shows alert on successful registration', () => {
    renderWithRouter();
    fireEvent.change(screen.getByPlaceholderText(/Nhập họ và tên/i), {
      target: { value: 'Nguyen Van A' },
    });
    fireEvent.change(screen.getByPlaceholderText(/Nhập email/i), {
      target: { value: 'test@example.com' },
    });
    fireEvent.change(screen.getByPlaceholderText(/Nhập số điện thoại/i), {
      target: { value: '0987654321' },
    });
    fireEvent.change(screen.getByPlaceholderText(/Nhập mật khẩu/i), {
      target: { value: 'password123' },
    });
    fireEvent.change(screen.getByPlaceholderText(/Nhập lại mật khẩu/i), {
      target: { value: 'password123' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Đăng ký/i }));

    expect(global.alert).toHaveBeenCalledWith('Đăng ký thành công! Chuyển đến trang đăng nhập.');
    expect(mockNavigate).toHaveBeenCalledWith('/login');
  });

test('TC10 - Prevent submission if email is empty', () => {
    renderWithRouter();
    fireEvent.change(screen.getByPlaceholderText(/Nhập họ và tên/i), {
      target: { value: 'Nguyen Van A' },
    });
    fireEvent.change(screen.getByPlaceholderText(/Nhập email/i), {
      target: { value: '' },
    });
    fireEvent.change(screen.getByPlaceholderText(/Nhập số điện thoại/i), {
      target: { value: '0987654321' },
    });
    fireEvent.change(screen.getByPlaceholderText(/Nhập mật khẩu/i), {
      target: { value: 'password123' },
    });
    fireEvent.change(screen.getByPlaceholderText(/Nhập lại mật khẩu/i), {
      target: { value: 'password123' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Đăng ký/i }));

    expect(global.alert).not.toHaveBeenCalled();
    expect(mockNavigate).not.toHaveBeenCalled();
  });

});

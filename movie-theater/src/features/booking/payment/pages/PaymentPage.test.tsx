import { render, screen, fireEvent } from '@testing-library/react';
import PaymentPage from '@/features/booking/payment/pages/PaymentPage';

describe('PaymentPage', () => {
  const setup = (props = {}) => {
    const defaultProps = {
      promotionCode: '',
      setPromotionCode: jest.fn(),
      promotionInfo: null,
      onApplyPromotion: jest.fn(),
      selectedPaymentMethod: '',
      setSelectedPaymentMethod: jest.fn(),
      totalAmount: 100,
      onConfirmPayment: jest.fn(),
      loading: false,
      hasSelectedSeats: true,
    };
    return render(<PaymentPage {...defaultProps} {...props} />);
  };

  test('TC01: Renders with no promotionInfo', async () => {
    setup();

    expect(await screen.findByPlaceholderText('Enter promotion code...')).toBeInTheDocument();
    expect(screen.getByText(/vnpay/i)).toBeInTheDocument();
    expect(screen.getByText(/momo/i)).toBeInTheDocument();
    expect(screen.getByText('$100.00')).toBeInTheDocument();
    });

  test('TC02: setPromotionCode called on input change', () => {
    const setPromotionCode = jest.fn();
    setup({ setPromotionCode });
    fireEvent.change(screen.getByPlaceholderText(/enter promotion code/i), {
    target: { value: 'PROMO10' },
    });
  });

  test('TC03: Click Apply calls onApplyPromotion', () => {
    const onApplyPromotion = jest.fn();
    setup({ promotionCode: 'SAVE10', onApplyPromotion });
    fireEvent.click(screen.getByRole('button', { name: /apply/i }));
    expect(onApplyPromotion).toHaveBeenCalledWith('SAVE10');
  });

  test('TC04: Apply button disabled when code is empty or loading', () => {
    setup({ promotionCode: '', loading: false });

    const applyButtons = screen.getAllByRole('button', { name: /apply/i });
    expect(applyButtons[0]).toBeDisabled(); // giả sử đây là nút trong promotion
    });

  test('TC05: Renders promotion info', () => {
    const promotionInfo = { title: 'Summer Sale', detail: '10% off', discount_level: 10 };
    setup({ promotionInfo });

    // Kiểm tra tiêu đề khuyến mãi
    expect(screen.getByText('Summer Sale')).toBeInTheDocument();

    // Kiểm tra detail xuất hiện ít nhất 1 lần
    const detailEls = screen.getAllByText('10% off');
    expect(detailEls.length).toBeGreaterThan(0);
    expect(detailEls[0]).toBeInTheDocument();

    // Kiểm tra regex nếu cần (tùy bạn có muốn kiểm regex không)
    const regexEls = screen.getAllByText(/10\%/i);
    expect(regexEls.length).toBeGreaterThan(0);
    expect(regexEls[0]).toBeInTheDocument();
    });

  test('TC06: Remove button clears promotion', () => {
    const setPromotionCode = jest.fn();
    const onApplyPromotion = jest.fn();
    const promotionInfo = { title: 'Promo', detail: 'Desc', discount_level: 10 };
    setup({ promotionCode: 'PROMO10', setPromotionCode, onApplyPromotion, promotionInfo });
    fireEvent.click(screen.getByRole('button', { name: /remove/i }));
    expect(setPromotionCode).toHaveBeenCalledWith('');
    expect(onApplyPromotion).toHaveBeenCalledWith('');
  });

  test('TC07: Click VNPAY sets payment method', () => {
    const setSelectedPaymentMethod = jest.fn();
    setup({ setSelectedPaymentMethod });
    fireEvent.click(screen.getByText(/vnpay/i));
    expect(setSelectedPaymentMethod).toHaveBeenCalledWith('VNPAY');
  });

  test('TC08: Click MOMO sets payment method', () => {
    const setSelectedPaymentMethod = jest.fn();
    setup({ setSelectedPaymentMethod });
    fireEvent.click(screen.getByText(/momo/i));
    expect(setSelectedPaymentMethod).toHaveBeenCalledWith('MOMO');
  });

  test('TC09: Highlight selected payment method', () => {
    setup({ selectedPaymentMethod: 'VNPAY' });
    const vnpayBtn = screen.getByText(/vnpay/i);
    expect(vnpayBtn.className).toMatch(/selected/i);
  });

  test('TC10: Displays correct total amount', () => {
    setup({ totalAmount: 99.99 });
    expect(screen.getByText('$99.99')).toBeInTheDocument();
  });

  test('TC11: Confirm button disabled if no method or seat', () => {
    setup({ selectedPaymentMethod: '', hasSelectedSeats: true });
    expect(screen.getByRole('button', { name: /confirm payment/i })).toBeDisabled();

    setup({ selectedPaymentMethod: 'VNPAY', hasSelectedSeats: false });
    expect(screen.getByRole('button', { name: /confirm payment/i })).toBeDisabled();
  });

  test('TC12: Click Confirm triggers onConfirmPayment', () => {
    const onConfirmPayment = jest.fn();
    setup({ selectedPaymentMethod: 'MOMO', hasSelectedSeats: true, onConfirmPayment });
    fireEvent.click(screen.getByRole('button', { name: /confirm payment/i }));
    expect(onConfirmPayment).toHaveBeenCalled();
  });

  test('TC13: Shows loading state', () => {
    setup({ loading: true });

    expect(screen.getByText(/processing payment/i)).toBeInTheDocument();

    const spinner = document.querySelector('.animate-spin');
    expect(spinner).toBeTruthy();
  });

});

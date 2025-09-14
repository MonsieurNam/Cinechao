import { apiClient } from "../api";

export interface EmailEligibilityResponse {
  success: boolean;
  data: {
    canSendEmail: boolean;
    isExpired: boolean;
    hasPaymentUrl: boolean;
    isPending: boolean;
    timeRemaining: number; // Thời gian còn lại (phút)
    createdAt: string;
  };
}

export interface SendEmailResponse {
  success: boolean;
  message: string;
  data?: {
    invoiceId: string;
    customerEmail: string;
    messageId: string;
  };
  error?: string;
}

/**
 * Kiểm tra xem có thể gửi email thanh toán không
 * @param invoiceId - ID của hóa đơn
 * @returns Promise với thông tin eligibility
 */
export const checkPaymentEmailEligibility = async (
  invoiceId: string
): Promise<EmailEligibilityResponse> => {
  try {
    const response = await apiClient.get(
      `/email/payment-url/check/${invoiceId}`
    );
    return response.data;
  } catch (error: unknown) {
    console.error("Error checking email eligibility:", error);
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
        ? (error.response.data as { message?: string }).message
        : "Cannot check email eligibility";
    throw new Error(errorMessage);
  }
};

/**
 * Gửi email với URL thanh toán
 * @param invoiceId - ID của hóa đơn
 * @returns Promise với kết quả gửi email
 */
export const sendPaymentUrlEmail = async (
  invoiceId: string
): Promise<SendEmailResponse> => {
  try {
    const response = await apiClient.post(`/email/payment-url/${invoiceId}`);
    return response.data;
  } catch (error: unknown) {
    console.error("Error sending payment URL email:", error);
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
        ? (error.response.data as { message?: string }).message
        : "Cannot sent email";
    throw new Error(errorMessage);
  }
};

/**
 * Gửi email thông tin vé (cho invoice đã thanh toán thành công)
 * @param invoiceId - ID của hóa đơn
 * @returns Promise với kết quả gửi email
 */
export const sendTicketDetailsEmail = async (
  invoiceId: string
): Promise<SendEmailResponse> => {
  try {
    const response = await apiClient.post(`/email/ticket-details/${invoiceId}`);
    return response.data;
  } catch (error: unknown) {
    console.error("Error sending ticket details email:", error);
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
        ? (error.response.data as { message?: string }).message
        : "Cannot send ticket details email";
    throw new Error(errorMessage);
  }
};

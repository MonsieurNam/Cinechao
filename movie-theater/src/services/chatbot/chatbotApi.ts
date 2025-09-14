// src/services/chatbot/chatbotApi.ts

// Định nghĩa kiểu dữ liệu cho response từ API
interface ChatbotResponse {
  success: boolean;
  answer: {
    sqlQuery: string;
    result: any[];
    message: string;
  };
}

// Hàm gửi câu hỏi đến chatbot
const ask = async (message: string): Promise<ChatbotResponse> => {
  try {
    const response = await fetch('/api/chatbot/ask', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ message }),
    });

    if (!response.ok) {
      // Xử lý các lỗi HTTP như 4xx, 5xx
      const errorData = await response.json();
      throw new Error(errorData.message || 'Có lỗi xảy ra khi kết nối với AI assistant.');
    }

    return await response.json();
  } catch (error: any) {
    // Xử lý các lỗi mạng hoặc lỗi từ server
    console.error("Chatbot API error:", error);
    // Ném lỗi để component có thể bắt và hiển thị cho người dùng
    throw new Error(error.message || 'Không thể gửi câu hỏi đến chatbot.');
  }
};

export const chatbotApi = {
  ask,
};
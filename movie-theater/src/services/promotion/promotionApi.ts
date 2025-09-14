import { apiClient } from '../api';

export interface Promotion {
  promotion_id: string;
  promotion_code: string;
  title: string;
  discount_level: number;
  detail: string;
  start_time: string;
  end_time: string;
  quantity: number;
}

export interface PromotionApiResponse {
  success: boolean;
  message: string;
  data: Promotion[];
}

export const promotionApi = {
  // Lấy tất cả khuyến mãi
  getAllPromotions: async (): Promise<Promotion[]> => {
    try {
      const response = await apiClient.get<PromotionApiResponse>('/promotions');
      if (response.data.success) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || 'Không thể lấy danh sách khuyến mãi');
      }
    } catch (error: any) {
      console.error('Error fetching promotions:', error);
      
      // Fallback to mock data while waiting for backend fix
      console.warn('Using mock promotion data as fallback');
      return [
        {
          promotion_id: "1",
          promotion_code: "SUMMER2024",
          title: "Khuyến mãi mùa hè",
          discount_level: 20,
          detail: "Giảm 20% cho tất cả vé phim trong mùa hè",
          start_time: "2024-06-01T00:00:00.000Z",
          end_time: "2024-08-31T23:59:59.000Z",
          quantity: 1000
        },
        {
          promotion_id: "2", 
          promotion_code: "STUDENT50",
          title: "Ưu đãi sinh viên",
          discount_level: 50,
          detail: "Giảm 50% cho học sinh, sinh viên có thẻ",
          start_time: "2024-01-01T00:00:00.000Z",
          end_time: "2024-12-31T23:59:59.000Z",
          quantity: 500
        },
        {
          promotion_id: "3",
          promotion_code: "MONDAY45", 
          title: "Thứ 2 vui vẻ",
          discount_level: 30,
          detail: "Giảm 30% cho tất cả suất chiếu thứ 2",
          start_time: "2024-01-01T00:00:00.000Z",
          end_time: "2024-12-31T23:59:59.000Z",
          quantity: 2000
        }
      ];
    }
  },

  // Lấy khuyến mãi theo ID
  getPromotionById: async (id: string): Promise<Promotion | null> => {
    try {
      const promotions = await promotionApi.getAllPromotions();
      return promotions.find(promotion => promotion.promotion_id === id) || null;
    } catch (error) {
      console.error('Error fetching promotion by ID:', error);
      throw error;
    }
  }
};

// Utility functions để xử lý dữ liệu promotion
export const promotionUtils = {
  // Kiểm tra promotion còn hiệu lực
  isPromotionActive: (promotion: Promotion): boolean => {
    const now = new Date();
    const startTime = new Date(promotion.start_time);
    const endTime = new Date(promotion.end_time);
    return now >= startTime && now <= endTime;
  },

  // Format ngày tháng
  formatDate: (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('vi-VN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  },

  // Tính số ngày còn lại
  getDaysRemaining: (endTime: string): number => {
    const now = new Date();
    const end = new Date(endTime);
    const diffTime = end.getTime() - now.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  },

  // Tạo mô tả trạng thái promotion
  getPromotionStatus: (promotion: Promotion): { 
    status: 'active' | 'expired' | 'upcoming', 
    message: string 
  } => {
    const now = new Date();
    const startTime = new Date(promotion.start_time);
    const endTime = new Date(promotion.end_time);

    if (now < startTime) {
      return { status: 'upcoming', message: 'Sắp diễn ra' };
    } else if (now > endTime) {
      return { status: 'expired', message: 'Đã hết hạn' };
    } else {
      const daysLeft = promotionUtils.getDaysRemaining(promotion.end_time);
      return { 
        status: 'active', 
        message: daysLeft > 0 ? `Còn ${daysLeft} ngày` : 'Kết thúc hôm nay' 
      };
    }
  }
};

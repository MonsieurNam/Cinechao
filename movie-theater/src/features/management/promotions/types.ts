// Promotion types for CRUD, matching backend API

export interface Promotion {
  promotion_id: string;
  promotion_code: string;
  title: string;
  discount_level: number;
  detail?: string;
  start_time: string; // ISO string, formatted from BE
  end_time: string; // ISO string, formatted from BE
  image?: string;
  quantity: number;
}

export interface CreatePromotionRequest {
  promotion_code: string;
  title: string;
  discount_level: number;
  detail?: string;
  start_time: string;
  end_time: string;
  image?: string;
  quantity: number;
}

export interface UpdatePromotionRequest {
  promotion_code?: string;
  title?: string;
  discount_level?: number;
  detail?: string;
  start_time?: string;
  end_time?: string;
  image?: string;
  quantity?: number;
}

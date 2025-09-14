import type { ApiResponse } from "../api";
import { apiClient } from "../api";

// Types cho cinema room theo API mới
export interface CinemaRoom {
  cinema_room_id: number;
  cinema_room_name: string;
}

export interface SeatType {
  seat_type_id: number;
  seat_type_name: string;
  price: number;
}

export interface CreateCinemaRoomRequest {
  cinema_room_name: string;
}

export interface UpdateSeatTypePriceRequest {
  price: number;
}

export interface UpdateCinemaRoomRequest {
  cinema_room_name: string;
}

// Cinema Room Service theo API mới
export const cinemaService = {
  // Lấy danh sách tất cả phòng chiếu
  getCinemaRooms: async (): Promise<ApiResponse<CinemaRoom[]>> => {
    const response = await apiClient.get("/cinemas");
    return response.data;
  },

  // Tạo phòng chiếu mới
  createCinemaRoom: async (
    data: CreateCinemaRoomRequest
  ): Promise<ApiResponse<CinemaRoom>> => {
    const response = await apiClient.post("/cinemas", data);
    return response.data;
  },

  // Cập nhật tên phòng chiếu
  updateCinemaRoom: async (
    roomId: number,
    data: UpdateCinemaRoomRequest
  ): Promise<ApiResponse<CinemaRoom>> => {
    const response = await apiClient.put(`/cinemas/${roomId}`, data);
    return response.data;
  },

  // Lấy danh sách tất cả loại ghế
  getSeatTypes: async (): Promise<ApiResponse<SeatType[]>> => {
    const response = await apiClient.get("/cinemas/seat-types");
    return response.data;
  },

  // Cập nhật giá loại ghế
  updateSeatTypePrice: async (
    seatTypeId: number,
    data: UpdateSeatTypePriceRequest
  ): Promise<ApiResponse<void>> => {
    const response = await apiClient.put(
      `/cinemas/seat-types/${seatTypeId}/price`,
      data
    );
    return response.data;
  },
};

export default cinemaService;

import type {
  CinemaRoom,
  CinemaRoomFilters,
  CinemaRoomResponse,
  CreateCinemaRoomRequest,
  UpdateCinemaRoomRequest,
} from "./index";
import { allMockCinemaRooms } from "./mockCinemaRooms";

// Utility function to simulate API delay
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export const cinemaRoomAPI = {
  // Get all cinema rooms with filters and pagination
  getCinemaRooms: async (
    filters: CinemaRoomFilters = {},
    page: number = 1,
    limit: number = 10
  ): Promise<CinemaRoomResponse> => {
    await delay(500);

    let filteredRooms = [...allMockCinemaRooms];

    // Apply filters
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filteredRooms = filteredRooms.filter(
        (room) =>
          room.roomId.toLowerCase().includes(searchLower) ||
          room.name.toLowerCase().includes(searchLower) ||
          room.screenType.toLowerCase().includes(searchLower)
      );
    }

    if (filters.status && filters.status !== "all") {
      filteredRooms = filteredRooms.filter(
        (room) => room.status === filters.status
      );
    }

    if (filters.screenType && filters.screenType !== "all") {
      filteredRooms = filteredRooms.filter(
        (room) => room.screenType === filters.screenType
      );
    }

    if (filters.capacityMin) {
      filteredRooms = filteredRooms.filter(
        (room) => room.capacity >= filters.capacityMin!
      );
    }

    if (filters.capacityMax) {
      filteredRooms = filteredRooms.filter(
        (room) => room.capacity <= filters.capacityMax!
      );
    }

    if (filters.floor) {
      filteredRooms = filteredRooms.filter(
        (room) => room.location.floor === filters.floor
      );
    }

    // Pagination
    const totalPages = Math.ceil(filteredRooms.length / limit);
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedRooms = filteredRooms.slice(startIndex, endIndex);

    return {
      data: paginatedRooms,
      total: filteredRooms.length,
      page,
      limit,
      totalPages,
    };
  },

  // Get single cinema room by ID
  getCinemaRoomById: async (id: string): Promise<CinemaRoom | null> => {
    await delay(300);
    return allMockCinemaRooms.find((room) => room.id === id) || null;
  },

  // Create new cinema room
  createCinemaRoom: async (
    roomData: CreateCinemaRoomRequest
  ): Promise<CinemaRoom> => {
    await delay(600);

    const newRoom: CinemaRoom = {
      id: (allMockCinemaRooms.length + 1).toString(),
      roomId: `ROOM-${(allMockCinemaRooms.length + 1)
        .toString()
        .padStart(2, "0")}`,
      features: [],
      ...roomData,
      status: "under_construction",
      equipment:
        roomData.equipment?.map((eq, index) => ({
          ...eq,
          id: `eq_${Date.now()}_${index}`,
        })) || [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    allMockCinemaRooms.push(newRoom);
    return newRoom;
  },

  // Update cinema room
  updateCinemaRoom: async (
    id: string,
    updateData: UpdateCinemaRoomRequest
  ): Promise<CinemaRoom | null> => {
    await delay(500);

    const roomIndex = allMockCinemaRooms.findIndex((room) => room.id === id);
    if (roomIndex === -1) return null;

    const updatedRoom: CinemaRoom = {
      ...allMockCinemaRooms[roomIndex],
      ...updateData,
      equipment:
        updateData.equipment?.map((eq, index) => ({
          ...eq,
          id: `eq_${Date.now()}_${index}`,
        })) || allMockCinemaRooms[roomIndex].equipment,
      updatedAt: new Date().toISOString(),
    };

    allMockCinemaRooms[roomIndex] = updatedRoom;
    return updatedRoom;
  },

  // Delete cinema room (soft delete - set status to inactive)
  deleteCinemaRoom: async (id: string): Promise<boolean> => {
    await delay(400);

    const roomIndex = allMockCinemaRooms.findIndex((room) => room.id === id);
    if (roomIndex === -1) return false;

    allMockCinemaRooms[roomIndex] = {
      ...allMockCinemaRooms[roomIndex],
      status: "inactive",
      updatedAt: new Date().toISOString(),
    };

    return true;
  },

  // Get cinema room statistics
  getCinemaRoomStats: async () => {
    await delay(300);

    const totalRooms = allMockCinemaRooms.filter(
      (r) => r.status !== "inactive"
    ).length;
    const activeRooms = allMockCinemaRooms.filter(
      (r) => r.status === "active"
    ).length;
    const maintenanceRooms = allMockCinemaRooms.filter(
      (r) => r.status === "maintenance"
    ).length;
    const underConstructionRooms = allMockCinemaRooms.filter(
      (r) => r.status === "under_construction"
    ).length;

    const totalCapacity = allMockCinemaRooms
      .filter((r) => r.status === "active")
      .reduce((sum, room) => sum + room.capacity, 0);

    const screenTypeStats = {
      standard: allMockCinemaRooms.filter(
        (r) => r.screenType === "standard" && r.status !== "inactive"
      ).length,
      premium: allMockCinemaRooms.filter(
        (r) => r.screenType === "premium" && r.status !== "inactive"
      ).length,
      imax: allMockCinemaRooms.filter(
        (r) => r.screenType === "imax" && r.status !== "inactive"
      ).length,
      "4dx": allMockCinemaRooms.filter(
        (r) => r.screenType === "4dx" && r.status !== "inactive"
      ).length,
      dolby_atmos: allMockCinemaRooms.filter(
        (r) => r.screenType === "dolby_atmos" && r.status !== "inactive"
      ).length,
    };

    const floorStats = {
      floor1: allMockCinemaRooms.filter(
        (r) => r.location.floor === 1 && r.status !== "inactive"
      ).length,
      floor2: allMockCinemaRooms.filter(
        (r) => r.location.floor === 2 && r.status !== "inactive"
      ).length,
      floor3: allMockCinemaRooms.filter(
        (r) => r.location.floor === 3 && r.status !== "inactive"
      ).length,
    };

    return {
      totalRooms,
      activeRooms,
      maintenanceRooms,
      underConstructionRooms,
      totalCapacity,
      screenTypeStats,
      floorStats,
      averageCapacity: Math.round(totalCapacity / activeRooms) || 0,
    };
  },

  // Get seat layout for a specific room
  getSeatLayout: async (
    roomId: string
  ): Promise<CinemaRoom["seatLayout"] | null> => {
    await delay(200);
    const room = allMockCinemaRooms.find((r) => r.id === roomId);
    return room?.seatLayout || null;
  },

  // Update seat layout
  updateSeatLayout: async (
    roomId: string,
    seatLayout: CinemaRoom["seatLayout"]
  ): Promise<boolean> => {
    await delay(400);

    const roomIndex = allMockCinemaRooms.findIndex((r) => r.id === roomId);
    if (roomIndex === -1) return false;

    allMockCinemaRooms[roomIndex] = {
      ...allMockCinemaRooms[roomIndex],
      seatLayout,
      updatedAt: new Date().toISOString(),
    };

    return true;
  },
};

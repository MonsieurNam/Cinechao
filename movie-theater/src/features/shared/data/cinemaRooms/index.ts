export interface CinemaRoom {
  id: string;
  roomId: string; // Format: ROOM-01, ROOM-02...
  name: string;
  capacity: number;
  screenType: "standard" | "premium" | "imax" | "4dx" | "dolby_atmos";
  status: "active" | "maintenance" | "inactive" | "under_construction";
  seatLayout: SeatLayout;
  equipment: Equipment[];
  location: {
    floor: number;
    section: string;
  };
  dimensions: {
    width: number; // meters
    height: number; // meters
    depth: number; // meters
  };
  features: string[]; // ['air_conditioning', 'wheelchair_accessible', 'premium_sound', etc.]
  lastMaintenanceDate?: string;
  nextMaintenanceDate?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SeatLayout {
  rows: number;
  seatsPerRow: number[];
  seatTypes: {
    [seatId: string]: "standard" | "premium" | "vip" | "wheelchair" | "couple";
  };
  aisles: number[]; // Row numbers where aisles are located
}

export interface Equipment {
  id: string;
  name: string;
  type: "projector" | "sound_system" | "screen" | "lighting" | "hvac" | "other";
  brand: string;
  model: string;
  installDate: string;
  warrantyExpiry?: string;
  lastServiceDate?: string;
  status: "working" | "needs_service" | "broken";
}

export interface CinemaRoomFilters {
  search?: string;
  status?: string;
  screenType?: string;
  capacityMin?: number;
  capacityMax?: number;
  floor?: number;
}

export interface CinemaRoomResponse {
  data: CinemaRoom[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface CreateCinemaRoomRequest {
  name: string;
  capacity: number;
  screenType: CinemaRoom["screenType"];
  seatLayout: SeatLayout;
  location: CinemaRoom["location"];
  dimensions: CinemaRoom["dimensions"];
  features?: string[];
  equipment?: Omit<Equipment, "id">[];
}

export interface UpdateCinemaRoomRequest
  extends Partial<CreateCinemaRoomRequest> {
  status?: CinemaRoom["status"];
  notes?: string;
  lastMaintenanceDate?: string;
  nextMaintenanceDate?: string;
}

// Screen type configuration for UI
export const SCREEN_TYPES = {
  standard: {
    label: "Standard",
    icon: "FaTv",
    color: "blue",
    description: "Regular digital projection",
  },
  premium: {
    label: "Premium",
    icon: "FaStar",
    color: "purple",
    description: "Enhanced audio-visual experience",
  },
  imax: {
    label: "IMAX",
    icon: "FaExpand",
    color: "red",
    description: "Large format immersive experience",
  },
  "4dx": {
    label: "4DX",
    icon: "FaGamepad",
    color: "green",
    description: "Motion seats and environmental effects",
  },
  dolby_atmos: {
    label: "Dolby Atmos",
    icon: "FaVolumeUp",
    color: "orange",
    description: "Object-based surround sound",
  },
} as const;

// Room features
export const ROOM_FEATURES = [
  "air_conditioning",
  "wheelchair_accessible",
  "premium_sound",
  "reclining_seats",
  "cup_holders",
  "usb_charging",
  "wifi",
  "emergency_exits",
  "fire_safety",
  "security_cameras",
] as const;

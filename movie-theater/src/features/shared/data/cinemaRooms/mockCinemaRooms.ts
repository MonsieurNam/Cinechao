import type { CinemaRoom, Equipment, SeatLayout } from "./index";

// Helper function to generate seat layout
const generateSeatLayout = (capacity: number): SeatLayout => {
  const estimatedRows = Math.ceil(Math.sqrt(capacity / 12)); // Rough estimation
  const seatsPerRow: number[] = [];
  let remainingSeats = capacity;

  for (let i = 0; i < estimatedRows; i++) {
    const seatsInThisRow = Math.min(
      Math.ceil(remainingSeats / (estimatedRows - i)),
      20
    );
    seatsPerRow.push(seatsInThisRow);
    remainingSeats -= seatsInThisRow;
  }

  const seatTypes: {
    [seatId: string]: "standard" | "premium" | "vip" | "wheelchair" | "couple";
  } = {};

  // Generate seat IDs and types
  for (let row = 0; row < seatsPerRow.length; row++) {
    for (let seat = 1; seat <= seatsPerRow[row]; seat++) {
      const seatId = `${String.fromCharCode(65 + row)}${seat}`;

      // Assign seat types based on position
      if (row === 0) {
        seatTypes[seatId] = "wheelchair"; // First row for accessibility
      } else if (row >= seatsPerRow.length - 3) {
        seatTypes[seatId] = "premium"; // Last 3 rows are premium
      } else if (seat <= 2 || seat >= seatsPerRow[row] - 1) {
        seatTypes[seatId] = "couple"; // Side seats for couples
      } else {
        seatTypes[seatId] = "standard";
      }
    }
  }

  return {
    rows: seatsPerRow.length,
    seatsPerRow,
    seatTypes,
    aisles: [Math.floor(seatsPerRow.length / 2)], // Middle aisle
  };
};

// Standard equipment sets
const getStandardEquipment = (
  screenType: CinemaRoom["screenType"]
): Equipment[] => {
  const baseEquipment: Equipment[] = [
    {
      id: "1",
      name: "Digital Projector",
      type: "projector",
      brand: "Christie",
      model: "CP2230",
      installDate: "2023-01-15",
      warrantyExpiry: "2026-01-15",
      lastServiceDate: "2024-01-10",
      status: "working",
    },
    {
      id: "2",
      name: "Sound System",
      type: "sound_system",
      brand: "JBL",
      model: "Professional Series",
      installDate: "2023-01-15",
      warrantyExpiry: "2025-01-15",
      lastServiceDate: "2024-01-05",
      status: "working",
    },
    {
      id: "3",
      name: "Cinema Screen",
      type: "screen",
      brand: "Harkness",
      model: "Matt Plus",
      installDate: "2023-01-10",
      status: "working",
    },
  ];

  // Add specific equipment based on screen type
  if (screenType === "imax") {
    baseEquipment.push({
      id: "4",
      name: "IMAX Projector System",
      type: "projector",
      brand: "IMAX",
      model: "GT Laser",
      installDate: "2023-02-01",
      warrantyExpiry: "2028-02-01",
      status: "working",
    });
  }

  if (screenType === "4dx") {
    baseEquipment.push({
      id: "5",
      name: "4DX Motion System",
      type: "other",
      brand: "CJ 4DPLEX",
      model: "Motion Chair System",
      installDate: "2023-03-01",
      warrantyExpiry: "2026-03-01",
      status: "working",
    });
  }

  return baseEquipment;
};

export const mockCinemaRooms: CinemaRoom[] = [
  {
    id: "1",
    roomId: "1",
    name: "Cinema Room 1",
    capacity: 120,
    screenType: "standard",
    status: "active",
    seatLayout: generateSeatLayout(120),
    equipment: getStandardEquipment("standard"),
    location: { floor: 1, section: "A" },
    dimensions: { width: 15, height: 8, depth: 20 },
    features: [
      "air_conditioning",
      "wheelchair_accessible",
      "cup_holders",
      "emergency_exits",
    ],
    lastMaintenanceDate: "2024-01-15",
    nextMaintenanceDate: "2024-04-15",
    createdAt: "2023-01-01T00:00:00Z",
    updatedAt: "2024-01-15T10:00:00Z",
  },
  {
    id: "2",
    roomId: "2",
    name: "Cinema Room 2",
    capacity: 50,
    screenType: "standard",
    status: "active",
    seatLayout: generateSeatLayout(50),
    equipment: getStandardEquipment("standard"),
    location: { floor: 2, section: "B" },
    dimensions: { width: 12, height: 8, depth: 15 },
    features: [
      "air_conditioning",
      "wheelchair_accessible",
      "premium_sound",
      "reclining_seats",
      "usb_charging",
      "wifi",
    ],
    lastMaintenanceDate: "2024-01-10",
    nextMaintenanceDate: "2024-04-10",
    createdAt: "2023-01-15T00:00:00Z",
    updatedAt: "2024-01-10T14:00:00Z",
  },
  {
    id: "3",
    roomId: "3",
    name: "Cinema Room 3",
    capacity: 100,
    screenType: "standard",
    status: "maintenance",
    seatLayout: generateSeatLayout(100),
    equipment: getStandardEquipment("standard").map((eq) =>
      eq.type === "sound_system"
        ? { ...eq, status: "needs_service" as const }
        : eq
    ),
    location: { floor: 1, section: "A" },
    dimensions: { width: 14, height: 8, depth: 18 },
    features: ["air_conditioning", "wheelchair_accessible", "cup_holders"],
    lastMaintenanceDate: "2024-01-20",
    nextMaintenanceDate: "2024-02-01",
    notes: "Sound system requires calibration",
    createdAt: "2023-02-01T00:00:00Z",
    updatedAt: "2024-01-20T09:00:00Z",
  },
  {
    id: "4",
    roomId: "4",
    name: "Cinema Room 4",
    capacity: 200,
    screenType: "standard",
    status: "active",
    seatLayout: generateSeatLayout(200),
    equipment: getStandardEquipment("standard"),
    location: { floor: 3, section: "C" },
    dimensions: { width: 25, height: 12, depth: 30 },
    features: [
      "air_conditioning",
      "wheelchair_accessible",
      "premium_sound",
      "reclining_seats",
      "usb_charging",
    ],
    lastMaintenanceDate: "2024-01-05",
    nextMaintenanceDate: "2024-07-05",
    createdAt: "2023-03-01T00:00:00Z",
    updatedAt: "2024-01-05T16:00:00Z",
  },
  {
    id: "5",
    roomId: "5",
    name: "Cinema Room 5",
    capacity: 80,
    screenType: "standard",
    status: "active",
    seatLayout: generateSeatLayout(80),
    equipment: getStandardEquipment("standard"),
    location: { floor: 2, section: "B" },
    dimensions: { width: 16, height: 9, depth: 20 },
    features: [
      "air_conditioning",
      "wheelchair_accessible",
      "premium_sound",
      "motion_seats",
      "environmental_effects",
    ],
    lastMaintenanceDate: "2024-01-12",
    nextMaintenanceDate: "2024-03-12",
    createdAt: "2023-04-01T00:00:00Z",
    updatedAt: "2024-01-12T11:00:00Z",
  },
];

export const allMockCinemaRooms = [...mockCinemaRooms];

import type { Member } from "./index";

export const mockMembers: Member[] = [
  {
    id: "1",
    memberId: "MB-1001",
    name: "John Smith",
    email: "john@example.com",
    phone: "(555) 123-4567",
    avatar: "https://i.pravatar.cc/150?img=1",
    joinDate: "2023-01-15",
    totalBookings: 24,
    status: "active",
    dateOfBirth: "1990-05-15",
    address: "123 Main St, New York, NY 10001",
    membershipTier: "gold",
    totalSpent: 1200.5,
    lastBookingDate: "2024-01-20",
    createdAt: "2023-01-15T10:30:00Z",
    updatedAt: "2024-01-20T14:22:00Z",
  },
  {
    id: "2",
    memberId: "MB-1002",
    name: "Sarah Johnson",
    email: "sarah@example.com",
    phone: "(555) 987-6543",
    avatar: "https://i.pravatar.cc/150?img=2",
    joinDate: "2023-02-28",
    totalBookings: 18,
    status: "active",
    dateOfBirth: "1985-11-22",
    address: "456 Oak Ave, Los Angeles, CA 90210",
    membershipTier: "silver",
    totalSpent: 890.25,
    lastBookingDate: "2024-01-18",
    createdAt: "2023-02-28T09:15:00Z",
    updatedAt: "2024-01-18T16:45:00Z",
  },
  {
    id: "3",
    memberId: "MB-1003",
    name: "Michael Brown",
    email: "michael@example.com",
    phone: "(555) 456-7890",
    avatar: "https://i.pravatar.cc/150?img=3",
    joinDate: "2023-03-10",
    totalBookings: 12,
    status: "active",
    dateOfBirth: "1992-08-08",
    address: "789 Pine St, Chicago, IL 60601",
    membershipTier: "bronze",
    totalSpent: 540.75,
    lastBookingDate: "2024-01-15",
    createdAt: "2023-03-10T11:20:00Z",
    updatedAt: "2024-01-15T13:30:00Z",
  },
  {
    id: "4",
    memberId: "MB-1004",
    name: "Emily Davis",
    email: "emily@example.com",
    phone: "(555) 789-0123",
    avatar: "https://i.pravatar.cc/150?img=4",
    joinDate: "2023-04-05",
    totalBookings: 8,
    status: "active",
    dateOfBirth: "1988-12-03",
    address: "321 Elm Dr, Miami, FL 33101",
    membershipTier: "bronze",
    totalSpent: 320.0,
    lastBookingDate: "2024-01-12",
    createdAt: "2023-04-05T14:45:00Z",
    updatedAt: "2024-01-12T10:15:00Z",
  },
  {
    id: "5",
    memberId: "MB-1005",
    name: "Robert Wilson",
    email: "robert@example.com",
    phone: "(555) 321-6549",
    avatar: "https://i.pravatar.cc/150?img=5",
    joinDate: "2023-05-20",
    totalBookings: 5,
    status: "inactive",
    dateOfBirth: "1995-03-18",
    address: "654 Maple Ln, Seattle, WA 98101",
    membershipTier: "bronze",
    totalSpent: 175.5,
    lastBookingDate: "2023-12-20",
    createdAt: "2023-05-20T08:30:00Z",
    updatedAt: "2023-12-20T19:22:00Z",
  },
  {
    id: "6",
    memberId: "MB-1006",
    name: "Jessica Martinez",
    email: "jessica@example.com",
    phone: "(555) 654-3210",
    avatar: "https://i.pravatar.cc/150?img=6",
    joinDate: "2023-06-12",
    totalBookings: 31,
    status: "active",
    dateOfBirth: "1987-07-25",
    address: "987 Cedar St, Austin, TX 78701",
    membershipTier: "platinum",
    totalSpent: 2150.75,
    lastBookingDate: "2024-01-22",
    createdAt: "2023-06-12T12:00:00Z",
    updatedAt: "2024-01-22T15:18:00Z",
  },
  {
    id: "7",
    memberId: "MB-1007",
    name: "David Lee",
    email: "david@example.com",
    phone: "(555) 987-1234",
    avatar: "https://i.pravatar.cc/150?img=7",
    joinDate: "2023-07-08",
    totalBookings: 15,
    status: "suspended",
    dateOfBirth: "1991-10-14",
    address: "147 Birch Ave, Denver, CO 80201",
    membershipTier: "silver",
    totalSpent: 675.25,
    lastBookingDate: "2023-12-15",
    notes: "Suspended due to policy violation",
    createdAt: "2023-07-08T16:25:00Z",
    updatedAt: "2023-12-15T11:40:00Z",
  },
  {
    id: "8",
    memberId: "MB-1008",
    name: "Lisa Anderson",
    email: "lisa@example.com",
    phone: "(555) 456-9876",
    avatar: "https://i.pravatar.cc/150?img=8",
    joinDate: "2023-08-22",
    totalBookings: 22,
    status: "active",
    dateOfBirth: "1989-04-30",
    address: "258 Spruce Rd, Portland, OR 97201",
    membershipTier: "gold",
    totalSpent: 1340.0,
    lastBookingDate: "2024-01-19",
    createdAt: "2023-08-22T13:15:00Z",
    updatedAt: "2024-01-19T17:33:00Z",
  },
];

// Tạo thêm data để có đủ 50+ members như design
const generateMoreMembers = (): Member[] => {
  const additionalMembers: Member[] = [];
  const firstNames = [
    "Alex",
    "Chris",
    "Jordan",
    "Taylor",
    "Morgan",
    "Casey",
    "Riley",
    "Avery",
    "Quinn",
    "Blake",
  ];
  const lastNames = [
    "Thompson",
    "Garcia",
    "Rodriguez",
    "Lewis",
    "Walker",
    "Hall",
    "Allen",
    "Young",
    "King",
    "Wright",
  ];

  for (let i = 9; i <= 50; i++) {
    const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
    const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
    const bookings = Math.floor(Math.random() * 30) + 1;
    const membershipTiers: Array<"bronze" | "silver" | "gold" | "platinum"> = [
      "bronze",
      "silver",
      "gold",
      "platinum",
    ];
    const statuses: Array<"active" | "inactive" | "suspended"> = [
      "active",
      "active",
      "active",
      "inactive",
      "suspended",
    ];

    additionalMembers.push({
      id: i.toString(),
      memberId: `MB-${1000 + i}`,
      name: `${firstName} ${lastName}`,
      email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@example.com`,
      phone: `(555) ${Math.floor(Math.random() * 900) + 100}-${
        Math.floor(Math.random() * 9000) + 1000
      }`,
      avatar: `https://i.pravatar.cc/150?img=${i}`,
      joinDate: new Date(
        2023,
        Math.floor(Math.random() * 12),
        Math.floor(Math.random() * 28) + 1
      )
        .toISOString()
        .split("T")[0],
      totalBookings: bookings,
      status: statuses[Math.floor(Math.random() * statuses.length)],
      membershipTier:
        membershipTiers[Math.floor(Math.random() * membershipTiers.length)],
      totalSpent: bookings * (Math.random() * 50 + 15),
      lastBookingDate:
        Math.random() > 0.2
          ? new Date(2024, 0, Math.floor(Math.random() * 23) + 1)
              .toISOString()
              .split("T")[0]
          : undefined,
      createdAt: new Date(
        2023,
        Math.floor(Math.random() * 12),
        Math.floor(Math.random() * 28) + 1
      ).toISOString(),
      updatedAt: new Date(
        2024,
        0,
        Math.floor(Math.random() * 23) + 1
      ).toISOString(),
    });
  }

  return additionalMembers;
};

export const allMockMembers = [...mockMembers, ...generateMoreMembers()];

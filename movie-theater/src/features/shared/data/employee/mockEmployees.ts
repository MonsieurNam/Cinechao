import type { Employee } from "./index";

export const mockEmployees: Employee[] = [
  {
    id: "1",
    employeeId: "EMP-001",
    name: "David Lee",
    email: "david.lee@cinestar.com",
    phone: "(555) 123-4567",
    avatar: "https://i.pravatar.cc/150?img=11",
    role: "manager",
    department: "management",
    status: "active",
    hireDate: "2022-01-15",
    salary: 75000,
    workSchedule: "full_time",
    address: "123 Manager St, New York, NY 10001",
    dateOfBirth: "1985-03-20",
    emergencyContact: {
      name: "Sarah Lee",
      phone: "(555) 123-4568",
      relationship: "Spouse",
    },
    permissions: [
      "manage_employees",
      "view_reports",
      "manage_schedules",
      "access_admin",
    ],
    lastLoginDate: "2024-01-22T09:30:00Z",
    createdAt: "2022-01-15T08:00:00Z",
    updatedAt: "2024-01-22T09:30:00Z",
  },
  {
    id: "2",
    employeeId: "EMP-002",
    name: "Jessica Chen",
    email: "jessica.c@cinestar.com",
    phone: "(555) 987-6543",
    avatar: "https://i.pravatar.cc/150?img=12",
    role: "ticket_agent",
    department: "customer_service",
    status: "active",
    hireDate: "2022-03-10",
    salary: 35000,
    workSchedule: "full_time",
    address: "456 Service Ave, Los Angeles, CA 90210",
    dateOfBirth: "1992-07-15",
    emergencyContact: {
      name: "Michael Chen",
      phone: "(555) 987-6544",
      relationship: "Brother",
    },
    permissions: ["sell_tickets", "handle_refunds", "customer_service"],
    lastLoginDate: "2024-01-22T14:15:00Z",
    createdAt: "2022-03-10T10:00:00Z",
    updatedAt: "2024-01-22T14:15:00Z",
  },
  {
    id: "3",
    employeeId: "EMP-003",
    name: "Mark Wilson",
    email: "mark.w@cinestar.com",
    phone: "(555) 456-7890",
    avatar: "https://i.pravatar.cc/150?img=13",
    role: "user",
    department: "customer_service",
    status: "inactive",
    hireDate: "2023-05-20",
    salary: 28000,
    workSchedule: "part_time",
    address: "789 user Ln, Chicago, IL 60601",
    dateOfBirth: "1998-11-08",
    emergencyContact: {
      name: "Linda Wilson",
      phone: "(555) 456-7891",
      relationship: "Mother",
    },
    permissions: ["guide_customers", "check_tickets"],
    lastLoginDate: "2024-01-10T18:45:00Z",
    notes: "Currently on medical leave",
    createdAt: "2023-05-20T12:00:00Z",
    updatedAt: "2024-01-10T18:45:00Z",
  },
  {
    id: "4",
    employeeId: "EMP-004",
    name: "Emily Rodriguez",
    email: "emily.r@cinestar.com",
    phone: "(555) 321-9876",
    avatar: "https://i.pravatar.cc/150?img=14",
    role: "security",
    department: "security",
    status: "active",
    hireDate: "2021-11-05",
    salary: 42000,
    workSchedule: "full_time",
    address: "321 Security Blvd, Miami, FL 33101",
    dateOfBirth: "1988-09-12",
    emergencyContact: {
      name: "Carlos Rodriguez",
      phone: "(555) 321-9877",
      relationship: "Husband",
    },
    permissions: ["security_access", "incident_reports", "emergency_response"],
    lastLoginDate: "2024-01-22T20:00:00Z",
    createdAt: "2021-11-05T09:00:00Z",
    updatedAt: "2024-01-22T20:00:00Z",
  },
  {
    id: "5",
    employeeId: "EMP-005",
    name: "Robert Kim",
    email: "robert.k@cinestar.com",
    phone: "(555) 654-3210",
    avatar: "https://i.pravatar.cc/150?img=15",
    role: "technician",
    department: "maintenance",
    status: "active",
    hireDate: "2022-08-12",
    salary: 48000,
    workSchedule: "full_time",
    address: "654 Tech Dr, Seattle, WA 98101",
    dateOfBirth: "1990-04-25",
    emergencyContact: {
      name: "Grace Kim",
      phone: "(555) 654-3211",
      relationship: "Sister",
    },
    permissions: [
      "equipment_maintenance",
      "technical_support",
      "system_access",
    ],
    lastLoginDate: "2024-01-22T07:30:00Z",
    createdAt: "2022-08-12T11:00:00Z",
    updatedAt: "2024-01-22T07:30:00Z",
  },
  {
    id: "6",
    employeeId: "EMP-006",
    name: "Lisa Thompson",
    email: "lisa.t@cinestar.com",
    phone: "(555) 789-0123",
    avatar: "https://i.pravatar.cc/150?img=16",
    role: "cashier",
    department: "finance",
    status: "on_leave",
    hireDate: "2023-02-14",
    salary: 32000,
    workSchedule: "part_time",
    address: "987 Finance St, Austin, TX 78701",
    dateOfBirth: "1995-12-03",
    emergencyContact: {
      name: "James Thompson",
      phone: "(555) 789-0124",
      relationship: "Father",
    },
    permissions: ["handle_cash", "process_payments", "daily_reports"],
    lastLoginDate: "2024-01-05T16:20:00Z",
    notes: "Maternity leave until March 2024",
    createdAt: "2023-02-14T13:00:00Z",
    updatedAt: "2024-01-05T16:20:00Z",
  },
  {
    id: "7",
    employeeId: "EMP-007",
    name: "Alex Johnson",
    email: "alex.j@cinestar.com",
    phone: "(555) 147-2580",
    avatar: "https://i.pravatar.cc/150?img=17",
    role: "cleaner",
    department: "maintenance",
    status: "active",
    hireDate: "2023-06-01",
    salary: 26000,
    workSchedule: "part_time",
    address: "147 Clean Ave, Denver, CO 80201",
    dateOfBirth: "1987-08-18",
    emergencyContact: {
      name: "Maria Johnson",
      phone: "(555) 147-2581",
      relationship: "Wife",
    },
    permissions: ["facility_access", "cleaning_supplies"],
    lastLoginDate: "2024-01-21T22:00:00Z",
    createdAt: "2023-06-01T15:00:00Z",
    updatedAt: "2024-01-21T22:00:00Z",
  },
  {
    id: "8",
    employeeId: "EMP-008",
    name: "Sarah Martinez",
    email: "sarah.m@cinestar.com",
    phone: "(555) 369-1470",
    avatar: "https://i.pravatar.cc/150?img=18",
    role: "ticket_agent",
    department: "customer_service",
    status: "active",
    hireDate: "2022-12-03",
    salary: 36000,
    workSchedule: "full_time",
    address: "369 Agent Rd, Portland, OR 97201",
    dateOfBirth: "1993-05-30",
    emergencyContact: {
      name: "Diego Martinez",
      phone: "(555) 369-1471",
      relationship: "Brother",
    },
    permissions: ["sell_tickets", "handle_refunds", "customer_service"],
    lastLoginDate: "2024-01-22T13:45:00Z",
    createdAt: "2022-12-03T14:00:00Z",
    updatedAt: "2024-01-22T13:45:00Z",
  },
];

// Generate more employees to have 20+ total
const generateMoreEmployees = (): Employee[] => {
  const additionalEmployees: Employee[] = [];
  const firstNames = [
    "Chris",
    "Jordan",
    "Taylor",
    "Morgan",
    "Casey",
    "Riley",
    "Avery",
    "Quinn",
    "Blake",
    "Cameron",
  ];
  const lastNames = [
    "Garcia",
    "Lewis",
    "Walker",
    "Hall",
    "Allen",
    "Young",
    "King",
    "Wright",
    "Lopez",
    "Hill",
  ];
  const roles: Employee["role"][] = [
    "ticket_agent",
    "user",
    "security",
    "cleaner",
    "technician",
    "cashier",
  ];
  const statuses: Employee["status"][] = [
    "active",
    "active",
    "active",
    "inactive",
    "on_leave",
  ];
  const schedules: Employee["workSchedule"][] = [
    "full_time",
    "part_time",
    "contract",
  ];

  for (let i = 9; i <= 25; i++) {
    const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
    const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
    const role = roles[Math.floor(Math.random() * roles.length)];
    const status = statuses[Math.floor(Math.random() * statuses.length)];
    const schedule = schedules[Math.floor(Math.random() * schedules.length)];

    // Salary based on role
    const baseSalary = {
      manager: 70000,
      ticket_agent: 35000,
      user: 28000,
      security: 42000,
      cleaner: 26000,
      technician: 48000,
      cashier: 32000,
    }[role];

    const salary = baseSalary + Math.floor(Math.random() * 10000) - 5000;

    additionalEmployees.push({
      id: i.toString(),
      employeeId: `EMP-${i.toString().padStart(3, "0")}`,
      name: `${firstName} ${lastName}`,
      email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@cinestar.com`,
      phone: `(555) ${Math.floor(Math.random() * 900) + 100}-${
        Math.floor(Math.random() * 9000) + 1000
      }`,
      avatar: `https://i.pravatar.cc/150?img=${i + 10}`,
      role,
      department: {
        manager: "management",
        ticket_agent: "customer_service",
        user: "customer_service",
        security: "security",
        cleaner: "maintenance",
        technician: "maintenance",
        cashier: "finance",
      }[role] as Employee["department"],
      status,
      hireDate: new Date(
        2022 + Math.floor(Math.random() * 2),
        Math.floor(Math.random() * 12),
        Math.floor(Math.random() * 28) + 1
      )
        .toISOString()
        .split("T")[0],
      salary,
      workSchedule: schedule,
      permissions:
        role === "manager"
          ? ["manage_employees", "view_reports"]
          : ["basic_access"],
      lastLoginDate:
        status === "active"
          ? new Date(2024, 0, Math.floor(Math.random() * 23) + 1).toISOString()
          : undefined,
      createdAt: new Date(
        2022 + Math.floor(Math.random() * 2),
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

  return additionalEmployees;
};

export const allMockEmployees = [...mockEmployees, ...generateMoreEmployees()];

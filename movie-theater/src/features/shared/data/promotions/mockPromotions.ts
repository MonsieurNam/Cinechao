import type { Promotion } from "./index";

// Helper function to generate promotion ID
const generatePromotionId = (index: number): string => {
  return `PROMO-${(index + 1).toString().padStart(3, "0")}`;
};

// Helper function to calculate usage count based on promotion type and age
const calculateUsageCount = (
  type: Promotion["type"],
  createdAt: string
): number => {
  const daysSinceCreated = Math.floor(
    (Date.now() - new Date(createdAt).getTime()) / (1000 * 60 * 60 * 24)
  );
  const baseUsage = {
    discount: 150,
    buy_one_get_one: 200,
    combo_deal: 120,
    membership: 80,
    seasonal: 300,
    student: 100,
    senior: 60,
  };

  return Math.floor(
    baseUsage[type] * (daysSinceCreated / 30) * (0.5 + Math.random())
  );
};

export const mockPromotions: Promotion[] = [
  {
    id: "1",
    promotionId: generatePromotionId(0),
    title: "Student Movie Night",
    description: "50% off all movie tickets for students with valid ID",
    type: "student",
    status: "active",
    discountType: "percentage",
    discountValue: 50,
    minPurchaseAmount: 10,
    maxDiscountAmount: 15,
    applicableItems: [
      {
        type: "movie_ticket",
        screenTypes: ["standard", "premium"],
      },
    ],
    startDate: "2024-01-01",
    endDate: "2024-12-31",
    usageLimit: 1000,
    usageCount: 245,
    userUsageLimit: 2,
    conditions: [
      {
        type: "day_of_week",
        value: ["tuesday", "wednesday", "thursday"],
        operator: "in",
      },
      {
        type: "time_range",
        value: ["18:00", "23:59"],
        operator: "between",
      },
    ],
    targetAudience: "students",
    priority: 5,
    isStackable: false,
    bannerImage: "/images/promotions/student-night.jpg",
    termsAndConditions: [
      "Valid student ID required",
      "Cannot be combined with other offers",
      "Valid for Tuesday-Thursday evening shows only",
      "Maximum 2 tickets per student per week",
    ],
    createdBy: "admin",
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-01-15T10:30:00Z",
  },
  {
    id: "2",
    promotionId: generatePromotionId(1),
    title: "Weekend Family Combo",
    description: "Buy 4 tickets + 2 large popcorns + 4 drinks for $45",
    type: "combo_deal",
    status: "active",
    discountType: "fixed_amount",
    discountValue: 25, // $25 off regular price of $70
    applicableItems: [
      {
        type: "combo",
        itemIds: ["family-combo-weekend"],
      },
    ],
    startDate: "2024-01-01",
    endDate: "2024-06-30",
    usageLimit: 500,
    usageCount: 156,
    userUsageLimit: 1,
    conditions: [
      {
        type: "day_of_week",
        value: ["saturday", "sunday"],
        operator: "in",
      },
      {
        type: "min_tickets",
        value: 4,
        operator: "equals",
      },
    ],
    targetAudience: "all",
    priority: 8,
    isStackable: false,
    bannerImage: "/images/promotions/family-combo.jpg",
    termsAndConditions: [
      "Valid on weekends only",
      "Must purchase exactly 4 tickets",
      "Combo includes 2 large popcorns and 4 medium drinks",
      "Cannot be modified or substituted",
    ],
    createdBy: "manager",
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-01-20T14:15:00Z",
  },
  {
    id: "3",
    promotionId: generatePromotionId(2),
    title: "Senior Citizen Discount",
    description: "30% off tickets and concessions for seniors 65+",
    type: "senior",
    status: "active",
    discountType: "percentage",
    discountValue: 30,
    applicableItems: [
      {
        type: "movie_ticket",
      },
      {
        type: "concession",
        categories: ["drinks", "snacks"],
      },
    ],
    startDate: "2024-01-01",
    endDate: "2024-12-31",
    usageCount: 89,
    conditions: [
      {
        type: "time_range",
        value: ["10:00", "17:00"],
        operator: "between",
      },
    ],
    targetAudience: "seniors",
    priority: 6,
    isStackable: true,
    termsAndConditions: [
      "Valid ID showing age 65+ required",
      "Valid for matinee shows only (10 AM - 5 PM)",
      "Can be combined with member discounts",
    ],
    createdBy: "admin",
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-01-10T09:00:00Z",
  },
  {
    id: "4",
    promotionId: generatePromotionId(3),
    title: "IMAX Experience Deal",
    description: "Buy IMAX ticket, get 50% off premium concession combo",
    type: "combo_deal",
    status: "active",
    discountType: "percentage",
    discountValue: 50,
    applicableItems: [
      {
        type: "concession",
        itemIds: ["premium-combo-large", "premium-combo-xl"],
      },
    ],
    startDate: "2024-02-01",
    endDate: "2024-05-31",
    usageLimit: 300,
    usageCount: 78,
    conditions: [
      {
        type: "specific_movie",
        value: ["imax-movies"],
        operator: "in",
      },
    ],
    targetAudience: "all",
    priority: 7,
    isStackable: false,
    bannerImage: "/images/promotions/imax-deal.jpg",
    termsAndConditions: [
      "Valid only with IMAX ticket purchase",
      "Must be purchased in same transaction",
      "Valid for premium combo items only",
    ],
    createdBy: "manager",
    createdAt: "2024-02-01T00:00:00Z",
    updatedAt: "2024-02-01T00:00:00Z",
  },
  {
    id: "5",
    promotionId: generatePromotionId(4),
    title: "Valentine's Special",
    description: "Buy 2 tickets, get free sharing popcorn and 2 drinks",
    type: "seasonal",
    status: "expired",
    discountType: "free_item",
    discountValue: 0,
    applicableItems: [
      {
        type: "concession",
        itemIds: ["sharing-popcorn", "medium-drink"],
      },
    ],
    startDate: "2024-02-10",
    endDate: "2024-02-18",
    usageLimit: 200,
    usageCount: 187,
    conditions: [
      {
        type: "min_tickets",
        value: 2,
        operator: "equals",
      },
    ],
    targetAudience: "all",
    priority: 9,
    isStackable: false,
    bannerImage: "/images/promotions/valentines.jpg",
    termsAndConditions: [
      "Valid February 10-18 only",
      "Must purchase exactly 2 tickets",
      "Free items automatically added to order",
    ],
    createdBy: "marketing",
    createdAt: "2024-02-05T00:00:00Z",
    updatedAt: "2024-02-18T23:59:59Z",
  },
  {
    id: "6",
    promotionId: generatePromotionId(5),
    title: "VIP Member Exclusive",
    description: "20% off all purchases + priority seating",
    type: "membership",
    status: "active",
    discountType: "percentage",
    discountValue: 20,
    applicableItems: [
      {
        type: "all",
      },
    ],
    startDate: "2024-01-01",
    endDate: "2024-12-31",
    usageCount: 234,
    targetAudience: "vip_members",
    priority: 10,
    isStackable: true,
    termsAndConditions: [
      "VIP membership required",
      "Includes priority seating selection",
      "Can be combined with other stackable offers",
    ],
    createdBy: "admin",
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-01-01T00:00:00Z",
    conditions: [], // Added missing required field
  },
  {
    id: "7",
    promotionId: generatePromotionId(6),
    title: "Tuesday Movie Madness",
    description: "All tickets $8 every Tuesday",
    type: "discount",
    status: "active",
    discountType: "fixed_amount",
    discountValue: 8, // Set ticket price to $8
    applicableItems: [
      {
        type: "movie_ticket",
        screenTypes: ["standard", "premium"],
      },
    ],
    startDate: "2024-01-01",
    endDate: "2024-12-31",
    usageCount: 445,
    conditions: [
      {
        type: "day_of_week",
        value: ["tuesday"],
        operator: "in",
      },
    ],
    targetAudience: "all",
    priority: 8,
    isStackable: false,
    bannerImage: "/images/promotions/tuesday-madness.jpg",
    termsAndConditions: [
      "Valid Tuesdays only",
      "Excludes IMAX and 4DX screenings",
      "Subject to availability",
    ],
    createdBy: "manager",
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-01-01T00:00:00Z",
  },
  {
    id: "8",
    promotionId: generatePromotionId(7),
    title: "Summer Blockbuster Pass",
    description: "Watch 5 movies for $50 during summer season",
    type: "seasonal",
    status: "scheduled",
    discountType: "fixed_amount",
    discountValue: 25, // $25 off regular price of $75
    applicableItems: [
      {
        type: "movie_ticket",
        screenTypes: ["standard"],
      },
    ],
    startDate: "2024-06-01",
    endDate: "2024-08-31",
    usageLimit: 1000,
    usageCount: 0,
    userUsageLimit: 1,
    conditions: [
      {
        type: "min_tickets",
        value: 5,
        operator: "equals",
      },
    ],
    targetAudience: "all",
    priority: 9,
    isStackable: false,
    bannerImage: "/images/promotions/summer-pass.jpg",
    termsAndConditions: [
      "Valid June 1 - August 31",
      "Must purchase 5 tickets at once",
      "Valid for standard screenings only",
      "Tickets expire at end of summer season",
    ],
    createdBy: "marketing",
    createdAt: "2024-03-01T00:00:00Z",
    updatedAt: "2024-03-01T00:00:00Z",
  },
];

// Generate additional promotions for testing
const generateMorePromotions = (): Promotion[] => {
  const additionalPromotions: Promotion[] = [];
  const types: Promotion["type"][] = [
    "discount",
    "buy_one_get_one",
    "combo_deal",
    "membership",
  ];
  const statuses: Promotion["status"][] = [
    "active",
    "active",
    "inactive",
    "scheduled",
    "expired",
  ];
  const audiences: Promotion["targetAudience"][] = [
    "all",
    "members",
    "students",
    "new_customers",
  ];

  for (let i = 8; i < 20; i++) {
    const type = types[Math.floor(Math.random() * types.length)];
    const status = statuses[Math.floor(Math.random() * statuses.length)];
    const audience = audiences[Math.floor(Math.random() * audiences.length)];
    const discountValue =
      type === "discount"
        ? Math.floor(Math.random() * 50) + 10
        : Math.floor(Math.random() * 20) + 5;

    const startDate = new Date(
      2024,
      Math.floor(Math.random() * 12),
      Math.floor(Math.random() * 28) + 1
    );
    const endDate = new Date(
      startDate.getTime() +
        (Math.floor(Math.random() * 180) + 30) * 24 * 60 * 60 * 1000
    );

    additionalPromotions.push({
      id: (i + 1).toString(),
      promotionId: generatePromotionId(i),
      title: `Promotion ${i + 1}`,
      description: `Special offer for ${audience} customers`,
      type,
      status,
      discountType: type === "buy_one_get_one" ? "free_item" : "percentage",
      discountValue,
      applicableItems: [{ type: "movie_ticket" }],
      startDate: startDate.toISOString().split("T")[0],
      endDate: endDate.toISOString().split("T")[0],
      usageCount:
        status === "active"
          ? calculateUsageCount(type, startDate.toISOString())
          : 0,
      conditions: [],
      targetAudience: audience,
      priority: Math.floor(Math.random() * 10) + 1,
      isStackable: Math.random() > 0.5,
      termsAndConditions: ["Standard terms and conditions apply"],
      createdBy: "system",
      createdAt: startDate.toISOString(),
      updatedAt: startDate.toISOString(),
    });
  }

  return additionalPromotions;
};

export const allMockPromotions = [
  ...mockPromotions,
  ...generateMorePromotions(),
];

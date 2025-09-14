export interface Promotion {
  id: string;
  promotionId: string; // Format: PROMO-001, PROMO-002...
  title: string;
  description: string;
  type:
    | "discount"
    | "buy_one_get_one"
    | "combo_deal"
    | "membership"
    | "seasonal"
    | "student"
    | "senior";
  status: "active" | "inactive" | "scheduled" | "expired" | "draft";
  discountType: "percentage" | "fixed_amount" | "free_item";
  discountValue: number; // Percentage (0-100) or fixed amount
  minPurchaseAmount?: number;
  maxDiscountAmount?: number;
  applicableItems: ApplicableItem[];
  startDate: string;
  endDate: string;
  usageLimit?: number; // Total usage limit
  usageCount: number; // Current usage count
  userUsageLimit?: number; // Per user usage limit
  conditions: PromotionCondition[];
  targetAudience:
    | "all"
    | "members"
    | "students"
    | "seniors"
    | "new_customers"
    | "vip_members";
  priority: number; // Higher number = higher priority
  isStackable: boolean; // Can be combined with other promotions
  bannerImage?: string;
  termsAndConditions: string[];
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface ApplicableItem {
  type: "movie_ticket" | "concession" | "combo" | "all";
  itemIds?: string[]; // Specific item IDs, empty means all items of this type
  categories?: string[]; // For concessions: 'drinks', 'snacks', 'meals'
  screenTypes?: string[]; // For tickets: 'standard', 'premium', 'imax', etc.
}

export interface PromotionCondition {
  type:
    | "min_tickets"
    | "specific_movie"
    | "specific_showtime"
    | "day_of_week"
    | "time_range"
    | "payment_method";
  value: string | number | string[];
  operator?: "equals" | "greater_than" | "less_than" | "in" | "between";
}

export interface PromotionFilters {
  search?: string;
  status?: string;
  type?: string;
  targetAudience?: string;
  startDate?: string;
  endDate?: string;
  isActive?: boolean;
}

export interface PromotionResponse {
  data: Promotion[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface CreatePromotionRequest {
  title: string;
  description: string;
  type: Promotion["type"];
  discountType: Promotion["discountType"];
  discountValue: number;
  minPurchaseAmount?: number;
  maxDiscountAmount?: number;
  applicableItems: ApplicableItem[];
  startDate: string;
  endDate: string;
  usageLimit?: number;
  userUsageLimit?: number;
  conditions?: PromotionCondition[];
  targetAudience: Promotion["targetAudience"];
  priority?: number;
  isStackable?: boolean;
  bannerImage?: string;
  termsAndConditions?: string[];
}

export interface UpdatePromotionRequest
  extends Partial<CreatePromotionRequest> {
  status?: Promotion["status"];
}

export interface PromotionStats {
  totalPromotions: number;
  activePromotions: number;
  scheduledPromotions: number;
  expiredPromotions: number;
  totalUsage: number;
  totalSavings: number;
  topPerformingPromotions: {
    id: string;
    title: string;
    usageCount: number;
    totalSavings: number;
  }[];
  usageByType: {
    [key in Promotion["type"]]: number;
  };
  usageByMonth: {
    month: string;
    usage: number;
    savings: number;
  }[];
}

// Promotion type configuration for UI
export const PROMOTION_TYPES = {
  discount: {
    label: "Discount",
    icon: "FaPercent",
    color: "blue",
    description: "Percentage or fixed amount discount",
  },
  buy_one_get_one: {
    label: "Buy One Get One",
    icon: "FaGift",
    color: "green",
    description: "Buy one item, get another free or discounted",
  },
  combo_deal: {
    label: "Combo Deal",
    icon: "FaBoxes",
    color: "purple",
    description: "Special pricing for item combinations",
  },
  membership: {
    label: "Membership",
    icon: "FaCrown",
    color: "yellow",
    description: "Exclusive offers for members",
  },
  seasonal: {
    label: "Seasonal",
    icon: "FaCalendarAlt",
    color: "orange",
    description: "Holiday and seasonal promotions",
  },
  student: {
    label: "Student",
    icon: "FaGraduationCap",
    color: "indigo",
    description: "Student discounts with ID verification",
  },
  senior: {
    label: "Senior",
    icon: "FaUserFriends",
    color: "gray",
    description: "Senior citizen discounts",
  },
} as const;

// Target audience configuration
export const TARGET_AUDIENCES = {
  all: {
    label: "All Customers",
    icon: "FaUsers",
    color: "blue",
  },
  members: {
    label: "Members Only",
    icon: "FaUserCheck",
    color: "green",
  },
  students: {
    label: "Students",
    icon: "FaGraduationCap",
    color: "indigo",
  },
  seniors: {
    label: "Seniors",
    icon: "FaUserFriends",
    color: "gray",
  },
  new_customers: {
    label: "New Customers",
    icon: "FaUserPlus",
    color: "purple",
  },
  vip_members: {
    label: "VIP Members",
    icon: "FaCrown",
    color: "yellow",
  },
} as const;

// Discount type configuration
export const DISCOUNT_TYPES = {
  percentage: {
    label: "Percentage",
    symbol: "%",
    description: "Discount as percentage of total",
  },
  fixed_amount: {
    label: "Fixed Amount",
    symbol: "$",
    description: "Fixed dollar amount discount",
  },
  free_item: {
    label: "Free Item",
    symbol: "FREE",
    description: "Get specific items for free",
  },
} as const;

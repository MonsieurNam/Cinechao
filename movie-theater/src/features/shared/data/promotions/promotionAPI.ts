/* eslint-disable @typescript-eslint/no-unused-vars */
import type {
  CreatePromotionRequest,
  Promotion,
  PromotionFilters,
  PromotionResponse,
  PromotionStats,
  UpdatePromotionRequest,
} from "./index";
import { allMockPromotions } from "./mockPromotions";

// Utility function to simulate API delay
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export const promotionAPI = {
  // Get all promotions with filters and pagination
  getPromotions: async (
    filters: PromotionFilters = {},
    page: number = 1,
    limit: number = 10
  ): Promise<PromotionResponse> => {
    await delay(500);

    let filteredPromotions = [...allMockPromotions];

    // Apply filters
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filteredPromotions = filteredPromotions.filter(
        (promo) =>
          promo.promotionId.toLowerCase().includes(searchLower) ||
          promo.title.toLowerCase().includes(searchLower) ||
          promo.description.toLowerCase().includes(searchLower) ||
          promo.type.toLowerCase().includes(searchLower)
      );
    }

    if (filters.status && filters.status !== "all") {
      filteredPromotions = filteredPromotions.filter(
        (promo) => promo.status === filters.status
      );
    }

    if (filters.type && filters.type !== "all") {
      filteredPromotions = filteredPromotions.filter(
        (promo) => promo.type === filters.type
      );
    }

    if (filters.targetAudience && filters.targetAudience !== "all") {
      filteredPromotions = filteredPromotions.filter(
        (promo) => promo.targetAudience === filters.targetAudience
      );
    }

    if (filters.startDate) {
      filteredPromotions = filteredPromotions.filter(
        (promo) => promo.startDate >= filters.startDate!
      );
    }

    if (filters.endDate) {
      filteredPromotions = filteredPromotions.filter(
        (promo) => promo.endDate <= filters.endDate!
      );
    }

    if (filters.isActive !== undefined) {
      const now = new Date().toISOString().split("T")[0];
      filteredPromotions = filteredPromotions.filter((promo) => {
        const isCurrentlyActive =
          promo.status === "active" &&
          promo.startDate <= now &&
          promo.endDate >= now;
        return filters.isActive ? isCurrentlyActive : !isCurrentlyActive;
      });
    }

    // Sort by priority (higher first), then by created date
    filteredPromotions.sort((a, b) => {
      if (a.priority !== b.priority) {
        return (b.priority || 0) - (a.priority || 0);
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

    // Pagination
    const totalPages = Math.ceil(filteredPromotions.length / limit);
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedPromotions = filteredPromotions.slice(startIndex, endIndex);

    return {
      data: paginatedPromotions,
      total: filteredPromotions.length,
      page,
      limit,
      totalPages,
    };
  },

  // Get single promotion by ID
  getPromotionById: async (id: string): Promise<Promotion | null> => {
    await delay(300);
    return allMockPromotions.find((promo) => promo.id === id) || null;
  },

  // Create new promotion
  createPromotion: async (
    promotionData: CreatePromotionRequest
  ): Promise<Promotion> => {
    await delay(600);

    const newPromotion: Promotion = {
      id: (allMockPromotions.length + 1).toString(),
      promotionId: `PROMO-${(allMockPromotions.length + 1)
        .toString()
        .padStart(3, "0")}`,
      ...promotionData,
      status: "draft",
      usageCount: 0,
      conditions: promotionData.conditions || [],
      priority: promotionData.priority || 5,
      isStackable: promotionData.isStackable || false,
      termsAndConditions: promotionData.termsAndConditions || [],
      createdBy: "current_user", // Would be actual user in real app
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    allMockPromotions.push(newPromotion);
    return newPromotion;
  },

  // Update promotion
  updatePromotion: async (
    id: string,
    updateData: UpdatePromotionRequest
  ): Promise<Promotion | null> => {
    await delay(500);

    const promotionIndex = allMockPromotions.findIndex(
      (promo) => promo.id === id
    );
    if (promotionIndex === -1) return null;

    const updatedPromotion: Promotion = {
      ...allMockPromotions[promotionIndex],
      ...updateData,
      updatedAt: new Date().toISOString(),
    };

    allMockPromotions[promotionIndex] = updatedPromotion;
    return updatedPromotion;
  },

  // Delete promotion (soft delete - set status to inactive)
  deletePromotion: async (id: string): Promise<boolean> => {
    await delay(400);

    const promotionIndex = allMockPromotions.findIndex(
      (promo) => promo.id === id
    );
    if (promotionIndex === -1) return false;

    allMockPromotions[promotionIndex] = {
      ...allMockPromotions[promotionIndex],
      status: "inactive",
      updatedAt: new Date().toISOString(),
    };

    return true;
  },

  // Activate/Deactivate promotion
  togglePromotionStatus: async (id: string): Promise<Promotion | null> => {
    await delay(300);

    const promotionIndex = allMockPromotions.findIndex(
      (promo) => promo.id === id
    );
    if (promotionIndex === -1) return null;

    const currentPromotion = allMockPromotions[promotionIndex];
    const newStatus =
      currentPromotion.status === "active" ? "inactive" : "active";

    allMockPromotions[promotionIndex] = {
      ...currentPromotion,
      status: newStatus,
      updatedAt: new Date().toISOString(),
    };

    return allMockPromotions[promotionIndex];
  },

  // Get promotion statistics
  getPromotionStats: async (): Promise<PromotionStats> => {
    await delay(300);

    const totalPromotions = allMockPromotions.length;
    const activePromotions = allMockPromotions.filter(
      (p) => p.status === "active"
    ).length;
    const scheduledPromotions = allMockPromotions.filter(
      (p) => p.status === "scheduled"
    ).length;
    const expiredPromotions = allMockPromotions.filter(
      (p) => p.status === "expired"
    ).length;

    const totalUsage = allMockPromotions.reduce(
      (sum, promo) => sum + promo.usageCount,
      0
    );

    // Calculate total savings (simplified calculation)
    const totalSavings = allMockPromotions.reduce((sum, promo) => {
      const avgSavingsPerUse =
        promo.discountType === "percentage"
          ? (promo.discountValue / 100) * 15 // Assume avg ticket price $15
          : promo.discountValue;
      return sum + promo.usageCount * avgSavingsPerUse;
    }, 0);

    // Top performing promotions
    const topPerformingPromotions = allMockPromotions
      .filter((p) => p.usageCount > 0)
      .sort((a, b) => b.usageCount - a.usageCount)
      .slice(0, 5)
      .map((promo) => ({
        id: promo.id,
        title: promo.title,
        usageCount: promo.usageCount,
        totalSavings:
          promo.usageCount *
          (promo.discountType === "percentage"
            ? (promo.discountValue / 100) * 15
            : promo.discountValue),
      }));

    // Usage by type
    const usageByType = allMockPromotions.reduce((acc, promo) => {
      acc[promo.type] = (acc[promo.type] || 0) + promo.usageCount;
      return acc;
    }, {} as { [key in Promotion["type"]]: number });

    // Usage by month (last 6 months)
    const usageByMonth = [];
    for (let i = 5; i >= 0; i--) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      const monthKey = date.toISOString().slice(0, 7); // YYYY-MM format

      const monthUsage = allMockPromotions.reduce((sum, promo) => {
        // Simplified: assume even distribution of usage over promotion period
        if (
          promo.startDate <= monthKey + "-31" &&
          promo.endDate >= monthKey + "-01"
        ) {
          return sum + Math.floor(promo.usageCount / 6); // Rough monthly distribution
        }
        return sum;
      }, 0);

      usageByMonth.push({
        month: date.toLocaleDateString("en-US", {
          month: "short",
          year: "numeric",
        }),
        usage: monthUsage,
        savings: monthUsage * 8, // Assume avg savings $8 per use
      });
    }

    return {
      totalPromotions,
      activePromotions,
      scheduledPromotions,
      expiredPromotions,
      totalUsage,
      totalSavings,
      topPerformingPromotions,
      usageByType,
      usageByMonth,
    };
  },

  // Validate promotion code (for customer use)
  validatePromotionCode: async (
    code: string,
    customerId?: string
  ): Promise<{
    valid: boolean;
    promotion?: Promotion;
    error?: string;
  }> => {
    await delay(200);

    const promotion = allMockPromotions.find(
      (p) =>
        p.promotionId.toLowerCase() === code.toLowerCase() ||
        p.title.toLowerCase().includes(code.toLowerCase())
    );

    if (!promotion) {
      return { valid: false, error: "Promotion code not found" };
    }

    const now = new Date().toISOString().split("T")[0];

    if (promotion.status !== "active") {
      return { valid: false, error: "Promotion is not active" };
    }

    if (promotion.startDate > now) {
      return { valid: false, error: "Promotion has not started yet" };
    }

    if (promotion.endDate < now) {
      return { valid: false, error: "Promotion has expired" };
    }

    if (promotion.usageLimit && promotion.usageCount >= promotion.usageLimit) {
      return { valid: false, error: "Promotion usage limit reached" };
    }

    return { valid: true, promotion };
  },
};

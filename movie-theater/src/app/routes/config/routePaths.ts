export const ROUTE_PATHS = {
  // Root paths
  ROOT: "/",
  LOGIN: "/login",
  UNAUTHORIZED: "/unauthorized",

  // App base
  APP: "/app",

  // Employee paths
  EMPLOYEE: {
    BASE: "/app/employee",
    DASHBOARD: "/app/employee/dashboard",
    SELL_TICKETS: {
      BASE: "/app/employee/sell-tickets",
      FILM_DETAILS: "/app/employee/sell-tickets/film/:filmId",
      SELECT_TICKETS: "/app/employee/sell-tickets/select-tickets",
      SELECT_SEATS: "/app/employee/sell-tickets/select-seats",
      PAYMENT: "/app/employee/sell-tickets/payment",
      CONFIRMATION: "/app/employee/sell-tickets/confirmation",
      VIEW_TICKET: "/app/employee/sell-tickets/view-ticket",
    },
    MANAGE_BOOKINGS: {
      BASE: "/app/employee/manage-bookings",
      DETAILS: "/app/employee/manage-bookings/:bookingId",
    },
  },

  // Admin paths
  ADMIN: {
    BASE: "/app/admin",
    DASHBOARD: "/app/admin/dashboard",
    MOVIE_MANAGEMENT: "/app/admin/movie-management",
    MOVIE_MANAGEMENT_ADD: "/app/admin/movie-management/add",
    MOVIE_MANAGEMENT_SHOWTIMES:
      "/app/admin/movie-management/:movieId/showtimes",
    MEMBER_MANAGEMENT: "/app/admin/member-management",
    EMPLOYEE_MANAGEMENT: "/app/admin/employee-management",
    CINEMA_ROOMS_MANAGEMENT: "/app/admin/cinema-rooms-management",
    PROMOTION_MANAGEMENT: "/app/admin/promotion-management",
    BOOKED_TICKET_MANAGEMENT: "/app/admin/booked-ticket-management",
  },
} as const;

// Helper functions để generate dynamic paths
export const generatePath = {
  filmDetails: (filmId: string | number) =>
    `/app/employee/sell-tickets/film/${filmId}`,
  bookingDetails: (bookingId: string | number) =>
    `/app/employee/manage-bookings/${bookingId}`,
};

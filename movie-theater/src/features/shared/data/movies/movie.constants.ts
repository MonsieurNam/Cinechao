export const MOVIE_STATUS = {
  DRAFT: "draft",
  PUBLISHED: "published",
  SCHEDULED: "scheduled",
  ENDED: "ended",
  NOW_SHOWING: "now-showing",
  COMING_SOON: "coming-soon",
} as const;

export const MOVIE_STATUS_LABELS = {
  [MOVIE_STATUS.DRAFT]: "Draft",
  [MOVIE_STATUS.PUBLISHED]: "Published",
  [MOVIE_STATUS.SCHEDULED]: "Scheduled",
  [MOVIE_STATUS.ENDED]: "Ended",
  [MOVIE_STATUS.NOW_SHOWING]: "Now Showing",
  [MOVIE_STATUS.COMING_SOON]: "Coming Soon",
};

export const AGE_RATINGS = {
  G: "G",
  PG: "PG",
  PG_13: "PG-13",
  R: "R",
  NC_17: "NC-17",
} as const;

export const MOVIE_GENRES = [
  "Action",
  "Adventure",
  "Comedy",
  "Drama",
  "Horror",
  "Romance",
  "Sci-Fi",
  "Thriller",
  "Animation",
  "Documentary",
  "Fantasy",
  "Mystery",
  "Crime",
  "Family",
  "War",
  "Western",
  "Musical",
  "Biography",
  "History",
  "Sport",
] as const;

export const ITEMS_PER_PAGE = 10;

export const MOVIE_VERSIONS = [
  "2D",
  "3D",
  "IMAX",
  "4DX",
  "ScreenX",
  "Dolby Atmos",
] as const;

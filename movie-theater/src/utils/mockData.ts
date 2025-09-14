import type { Film, Promotion, Booking, ConcessionItem } from "../types";

// Constants
export const STANDARD_SEAT_PRICE: number = 12.00;
export const VIP_SEAT_PRICE: number = 20.00;
export const SERVICE_FEE_PER_TICKET: number = 0.00;
export const COUPLE_SEAT_PRICE: number = 30.00;
// Mock Data for Films with verified TMDb image links
export const mockFilms: Film[] = [
  {
    id: 533535,
    title: "Deadpool & Wolverine",
    pg: "R",
    duration: "2h 8m",
    rating: 7.7,
    genres: ["Action", "Comedy", "Superhero"],
    poster: "https://image.tmdb.org/t/p/w500/8cdWjvZQUExUUTzyp4t6EDMubfO.jpg",
    synopsis: "Deadpool teams up with Wolverine in a reality-bending adventure that threatens the Marvel multiverse.",
    showtimes: ["10:00 AM", "1:30 PM", "5:00 PM", "8:30 PM"]
  },
  {
    id: 1022789,
    title: "Inside Out 2",
    pg: "PG",
    duration: "1h 36m",
    rating: 7.6,
    genres: ["Animation", "Comedy", "Family"],
    poster: "https://image.tmdb.org/t/p/w500/vpnVM9B6NMmQpWeZvzLvDESb2QY.jpg",
    synopsis: "Riley enters puberty and her emotions face new challenges as Anxiety, Envy, and other feelings join the mix.",
    showtimes: ["12:30 PM", "3:45 PM", "7:15 PM"]
  },
  {
    id: 519182,
    title: "Despicable Me 4",
    pg: "PG",
    duration: "1h 34m",
    rating: 6.2,
    genres: ["Animation", "Comedy", "Family"],
    poster: "https://image.tmdb.org/t/p/w500/wWba3TaojhK7NdycRhoQpsG0FaH.jpg",
    synopsis: "Gru welcomes a new family member while facing his most formidable nemesis yet, forcing the family into hiding.",
    showtimes: ["11:15 AM", "2:30 PM", "6:00 PM", "9:30 PM"]
  },
  {
    id: 675177,
    title: "Racing Hearts",
    pg: "PG-13",
    duration: "2h 5m",
    rating: 8.2,
    genres: ["Action", "Sports"],
    poster: "https://image.tmdb.org/t/p/w500/6DrHO1jr3qVrViUO6s6kFiAGM7.jpg",
    synopsis: "A young racer defies odds to compete in the world's most dangerous street race.",
    showtimes: ["11:45 AM", "3:00 PM", "6:30 PM", "10:00 PM"]
  },
  {
    id: 27205,
    title: "Inception",
    pg: "PG-13",
    duration: "2h 28m",
    rating: 8.8,
    genres: ["Action", "Adventure", "Sci-Fi"],
    poster: "https://image.tmdb.org/t/p/w500/9gk7adHYeDvHkCSEqAvQNLV5Uge.jpg",
    synopsis: "A thief who steals corporate secrets through dream-sharing technology is given a task.",
    showtimes: ["11:30 AM", "2:45 PM", "6:15 PM", "9:45 PM"]
  },
  {
    id: 278,
    title: "The Shawshank Redemption",
    pg: "R",
    duration: "2h 22m",
    rating: 9.3,
    genres: ["Drama"],
    poster: "https://image.tmdb.org/t/p/w500/9cqNxx0GxF0bflZmeSMuL5tnGzr.jpg",
    synopsis: "Two imprisoned men bond over years, finding solace and redemption.",
    showtimes: ["12:00 PM", "3:30 PM", "7:00 PM"]
  }
];

// Mock Data for Promotions
export const mockPromotions: Promotion[] = [
    { id: 'none', name: 'No Promotion', type: 'none', value: 0 },
    { id: 'student_discount', name: 'Student Discount (30% off Standard)', type: 'percentage_on_standard', value: 0.30 },
    { id: 'loyalty_member', name: 'Loyalty Member (25% off)', type: 'percentage_total', value: 0.25 },
    { id: 'weekend_deal', name: 'Weekend Deal (15% off)', type: 'percentage_total', value: 0.15 },
    { id: 'family_pack', name: 'Family Pack ($10 off)', type: 'fixed_amount', value: 10.00 },
    { id: 'early_bird', name: 'Early Bird Special (20% off)', type: 'percentage_total', value: 0.20 },
    { id: 'senior_discount', name: 'Senior Discount (20% off Standard)', type: 'percentage_on_standard', value: 0.20 },
    { id: 'movie_night', name: 'Movie Night ($5 off)', type: 'fixed_amount', value: 5.00 }
];

// Mock Data for completed Bookings (will be managed in Redux later)
export let mockBookings: Booking[] = [];

// Mock Data for Concession Items with appropriate images for each type
export const mockConcessionItems: ConcessionItem[] = [
  {
    id: 'popcorn_s',
    name: 'Popcorn (Small)',
    price: 5.00,
    imageUrl: 'https://images.unsplash.com/photo-1578849258610-1e5c0ee31074?w=150&h=150&fit=crop&crop=center'
  },
  {
    id: 'popcorn_m',
    name: 'Popcorn (Medium)',
    price: 7.00,
    imageUrl: 'https://images.unsplash.com/photo-1505686994434-e3cc5abf1330?w=150&h=150&fit=crop&crop=center'
  },
  {
    id: 'popcorn_l',
    name: 'Popcorn (Large)',
    price: 9.00,
    imageUrl: 'https://images.unsplash.com/photo-1515037893149-de7f840978e2?w=150&h=150&fit=crop&crop=center'
  },
  {
    id: 'coke',
    name: 'Coca-Cola',
    price: 4.00,
    imageUrl: 'https://images.unsplash.com/photo-1629203851122-3726ecdf080e?w=150&h=150&fit=crop&crop=center'
  },
  {
    id: 'sprite',
    name: 'Sprite',
    price: 4.00,
    imageUrl: 'https://images.unsplash.com/photo-1625772452859-1c03d5bf1137?w=150&h=150&fit=crop&crop=center'
  },
  {
    id: 'water',
    name: 'Bottled Water',
    price: 3.00,
    imageUrl: 'https://images.unsplash.com/photo-1523362628745-0c100150b504?w=150&h=150&fit=crop&crop=center'
  },
  {
    id: 'combo_1',
    name: 'Combo 1 (Popcorn S + Drink)',
    price: 8.00,
    imageUrl: 'https://images.unsplash.com/photo-1489274495757-95c7c837b101?w=150&h=150&fit=crop&crop=center'
  },
  {
    id: 'combo_2',
    name: 'Combo 2 (Popcorn M + 2 Drinks)',
    price: 14.00,
    imageUrl: 'https://images.unsplash.com/photo-1594736797933-d0401ba2fe65?w=150&h=150&fit=crop&crop=center'
  }
];
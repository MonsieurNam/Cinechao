/* eslint-disable @typescript-eslint/no-explicit-any */
import { AGE_RATINGS, MOVIE_STATUS } from "./movie.constants";
import type { Movie } from "./movie.types";

// Mock movies data - comprehensive dataset
export const mockMovies: Movie[] = [
  {
    id: "1",
    title: "Interstellar",
    originalTitle: "Interstellar",
    poster: "https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg",
    duration: 169,
    rating: 8.6,
    genres: ["Action", "Adventure", "Sci-Fi"],
    synopsis:
      "A team of explorers travel through a wormhole in space in an attempt to ensure humanity's survival.",
    content:
      "In a dystopian future where humanity has been pushed to the brink of extinction, a group of unlikely heroes must embark on a dangerous mission to save what remains of civilization. With stunning visual effects and heart-pounding action sequences, this epic adventure will keep you on the edge of your seat from start to finish. The film explores themes of hope, sacrifice, and the resilience of the human spirit in the face of overwhelming odds.",
    director: "Christopher Nolan",
    cast: [
      "Matthew McConaughey",
      "Anne Hathaway",
      "Jessica Chastain",
      "Michael Caine",
    ],
    productionCompany: "Warner Bros. Pictures",
    version: ["2D", "3D", "IMAX"],
    trailerUrl: "https://www.youtube.com/watch?v=zSWdZVtXT7E",
    fromDate: "2024-01-15",
    toDate: "2024-03-15",
    showtimeDetails: [
      {
        id: "st1",
        date: "2024-01-15",
        time: "14:30",
        cinemaRoom: "room-1",
        price: 120000,
      },
      {
        id: "st2",
        date: "2024-01-15",
        time: "17:00",
        cinemaRoom: "room-2",
        price: 150000,
      },
      {
        id: "st3",
        date: "2024-01-15",
        time: "20:30",
        cinemaRoom: "room-1",
        price: 120000,
      },
    ],
    cinemaRooms: ["room-1", "room-2", "room-3"],
    status: MOVIE_STATUS.NOW_SHOWING,
    language: "English",
    country: "USA",
    ageRating: AGE_RATINGS.PG_13,
    price: 120000,
    releaseDate: "2024-01-15",
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-01-10T00:00:00Z",
    createdBy: "admin",
    showtimes: ["14:30", "17:00", "20:30"],
    pg: "PG-13",
  },
  {
    id: "2",
    title: "La La Land",
    originalTitle: "La La Land",
    poster: "https://image.tmdb.org/t/p/w500/uDO8zWDhfWwoFdKS4fzkUJt0Rf0.jpg",
    duration: 128,
    rating: 8.0,
    genres: ["Comedy", "Romance", "Musical"],
    synopsis:
      "A jazz musician and an aspiring actress fall in love while pursuing their dreams in Los Angeles.",
    content:
      "A nostalgic screenwriter in a failing marriage finds himself mysteriously going back to the 1920s every day at midnight. In this magical realist comedy, he meets his literary heroes and discovers that the past may not be as golden as he imagined. The film is a love letter to Paris and explores themes of nostalgia, artistic inspiration, and finding one's true calling.",
    director: "Damien Chazelle",
    cast: ["Ryan Gosling", "Emma Stone", "John Legend", "Rosemarie DeWitt"],
    productionCompany: "Summit Entertainment",
    version: ["2D"],
    trailerUrl: "https://www.youtube.com/watch?v=0pdqf4P9MB8",
    fromDate: "2024-02-01",
    toDate: "2024-04-01",
    showtimeDetails: [
      {
        id: "st4",
        date: "2024-02-01",
        time: "12:15",
        cinemaRoom: "room-2",
        price: 100000,
      },
      {
        id: "st5",
        date: "2024-02-01",
        time: "15:45",
        cinemaRoom: "room-3",
        price: 100000,
      },
      {
        id: "st6",
        date: "2024-02-01",
        time: "19:30",
        cinemaRoom: "room-2",
        price: 120000,
      },
    ],
    cinemaRooms: ["room-2", "room-3"],
    status: MOVIE_STATUS.NOW_SHOWING,
    language: "English",
    country: "USA",
    ageRating: AGE_RATINGS.PG_13,
    price: 100000,
    releaseDate: "2024-02-01",
    createdAt: "2024-01-15T00:00:00Z",
    updatedAt: "2024-01-20T00:00:00Z",
    createdBy: "admin",
    showtimes: ["12:15", "15:45", "19:30"],
    pg: "PG-13",
  },
  {
    id: "3",
    title: "The Dark Knight",
    originalTitle: "The Dark Knight",
    poster: "https://image.tmdb.org/t/p/w500/qJ2tW6WMUDux911r6m7haRef0WH.jpg",
    duration: 152,
    rating: 9.0,
    genres: ["Action", "Crime", "Drama"],
    synopsis:
      "Batman faces the Joker, a criminal mastermind who wants to plunge Gotham City into anarchy.",
    content:
      "When a routine deep-sea research mission goes catastrophically wrong, a team of marine biologists finds themselves trapped on the ocean floor with limited oxygen and no way to communicate with the surface. As they struggle to survive in the crushing depths, they must overcome their fears and work together to find a way back to the surface before time runs out.",
    director: "Christopher Nolan",
    cast: ["Christian Bale", "Heath Ledger", "Aaron Eckhart", "Michael Caine"],
    productionCompany: "Warner Bros. Pictures",
    version: ["2D", "IMAX"],
    trailerUrl: "https://www.youtube.com/watch?v=EXeTwQWrcwY",
    fromDate: "2024-03-01",
    toDate: "2024-05-01",
    showtimeDetails: [
      {
        id: "st7",
        date: "2024-03-01",
        time: "13:00",
        cinemaRoom: "room-1",
        price: 130000,
      },
      {
        id: "st8",
        date: "2024-03-01",
        time: "16:30",
        cinemaRoom: "room-3",
        price: 160000,
      },
      {
        id: "st9",
        date: "2024-03-01",
        time: "21:00",
        cinemaRoom: "room-1",
        price: 130000,
      },
    ],
    cinemaRooms: ["room-1", "room-3"],
    status: MOVIE_STATUS.COMING_SOON,
    language: "English",
    country: "USA",
    ageRating: AGE_RATINGS.PG_13,
    price: 130000,
    releaseDate: "2024-03-01",
    createdAt: "2024-02-01T00:00:00Z",
    updatedAt: "2024-02-15T00:00:00Z",
    createdBy: "admin",
    showtimes: ["13:00", "16:30", "21:00"],
    pg: "PG-13",
  },
  {
    id: "4",
    title: "Inception",
    originalTitle: "Inception",
    poster: "https://image.tmdb.org/t/p/w500/9gk7adHYeDvHkCSEqAvQNLV5Uge.jpg",
    duration: 148,
    rating: 8.8,
    genres: ["Action", "Sci-Fi", "Thriller"],
    synopsis:
      "A thief who steals corporate secrets through dream-sharing technology is given the inverse task of planting an idea.",
    content:
      "In the near future, technology has advanced to the point where dreams can be recorded, shared, and even experienced by others. When people start dying in their sleep with no apparent cause, detective Sarah Chen discovers that the murders are happening in the digital dream world. She must enter this virtual realm to catch a killer who can manipulate dreams and turn them into deadly nightmares.",
    director: "Christopher Nolan",
    cast: ["Leonardo DiCaprio", "Marion Cotillard", "Tom Hardy", "Ellen Page"],
    productionCompany: "Warner Bros. Pictures",
    version: ["2D", "IMAX"],
    trailerUrl: "https://www.youtube.com/watch?v=YoHD9XEInc0",
    fromDate: "2024-04-01",
    toDate: "2024-06-01",
    showtimeDetails: [
      {
        id: "st10",
        date: "2024-04-01",
        time: "14:00",
        cinemaRoom: "room-2",
        price: 110000,
      },
      {
        id: "st11",
        date: "2024-04-01",
        time: "18:00",
        cinemaRoom: "room-2",
        price: 130000,
      },
    ],
    cinemaRooms: ["room-2"],
    status: MOVIE_STATUS.SCHEDULED,
    language: "English",
    country: "USA",
    ageRating: AGE_RATINGS.PG_13,
    price: 110000,
    releaseDate: "2024-04-01",
    createdAt: "2024-02-10T00:00:00Z",
    updatedAt: "2024-02-20T00:00:00Z",
    createdBy: "admin",
    showtimes: ["14:00", "18:00"],
    pg: "PG-13",
  },
  {
    id: "5",
    title: "A Quiet Place",
    originalTitle: "A Quiet Place",
    poster: "https://image.tmdb.org/t/p/w500/nAU74GmpUk7t5iklEp3bufwDq4n.jpg",
    duration: 90,
    rating: 7.5,
    genres: ["Drama", "Horror", "Sci-Fi"],
    synopsis:
      "A family lives in silence to avoid detection by alien creatures that hunt by sound.",
    content:
      "Maya, a talented deaf gardener, moves to a new city and discovers an abandoned community garden. As she works to restore it to its former glory, she brings together a diverse group of neighbors and finds unexpected love with a local musician who learns sign language to communicate with her. This heartwarming story celebrates the power of community, communication, and the healing nature of gardens.",
    director: "John Krasinski",
    cast: ["Emily Blunt", "John Krasinski", "Millicent Simmonds", "Noah Jupe"],
    productionCompany: "Paramount Pictures",
    version: ["2D"],
    trailerUrl: "https://www.youtube.com/watch?v=WR7cc5t7tv8",
    fromDate: "2024-01-01",
    toDate: "2024-02-28",
    showtimeDetails: [
      {
        id: "st12",
        date: "2024-01-01",
        time: "11:00",
        cinemaRoom: "room-3",
        price: 90000,
      },
      {
        id: "st13",
        date: "2024-01-01",
        time: "16:00",
        cinemaRoom: "room-3",
        price: 90000,
      },
    ],
    cinemaRooms: ["room-3"],
    status: MOVIE_STATUS.ENDED,
    language: "English",
    country: "USA",
    ageRating: AGE_RATINGS.PG_13,
    price: 90000,
    releaseDate: "2024-01-01",
    createdAt: "2023-12-01T00:00:00Z",
    updatedAt: "2024-01-05T00:00:00Z",
    createdBy: "admin",
    showtimes: ["11:00", "16:00"],
    pg: "PG-13",
  },
  {
    id: "6",
    title: "Avatar: The Way of Water",
    originalTitle: "Avatar: The Way of Water",
    poster: "https://image.tmdb.org/t/p/w500/t6HIqrRAclMCA60NsSmeqe9RmNV.jpg",
    duration: 192,
    rating: 8.1,
    genres: ["Action", "Adventure", "Sci-Fi"],
    synopsis:
      "Jake Sully lives with his newfound family formed on the extrasolar moon Pandora.",
    content:
      "Set more than a decade after the events of the first film, Avatar: The Way of Water begins to tell the story of the Sully family, the trouble that follows them, the lengths they go to keep each other safe, the battles they fight to stay alive, and the tragedies they endure.",
    director: "James Cameron",
    cast: [
      "Sam Worthington",
      "Zoe Saldana",
      "Sigourney Weaver",
      "Stephen Lang",
    ],
    productionCompany: "20th Century Studios",
    version: ["2D", "3D", "IMAX"],
    trailerUrl: "https://www.youtube.com/watch?v=d9MyW72ELq0",
    fromDate: "2024-01-15",
    toDate: "2024-04-15",
    showtimeDetails: [
      {
        id: "st14",
        date: "2024-01-15",
        time: "14:00",
        cinemaRoom: "room-1",
        price: 150000,
      },
      {
        id: "st15",
        date: "2024-01-15",
        time: "18:30",
        cinemaRoom: "room-1",
        price: 180000,
      },
    ],
    cinemaRooms: ["room-1"],
    status: MOVIE_STATUS.NOW_SHOWING,
    language: "English",
    country: "USA",
    ageRating: AGE_RATINGS.PG_13,
    price: 150000,
    releaseDate: "2024-01-15",
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-01-10T00:00:00Z",
    createdBy: "admin",
    showtimes: ["14:00", "18:30"],
    pg: "PG-13",
  },
  {
    id: "7",
    title: "Top Gun: Maverick",
    originalTitle: "Top Gun: Maverick",
    poster: "https://image.tmdb.org/t/p/w500/62HCnUTziyWcpDaBO2i1DX17ljH.jpg",
    duration: 130,
    rating: 8.7,
    genres: ["Action", "Drama"],
    synopsis:
      "After thirty years, Maverick is still pushing the envelope as a top naval aviator.",
    content:
      "After more than thirty years of service as one of the Navy's top aviators, Pete 'Maverick' Mitchell is where he belongs, pushing the envelope as a courageous test pilot and dodging the advancement in rank that would ground him.",
    director: "Joseph Kosinski",
    cast: ["Tom Cruise", "Miles Teller", "Jennifer Connelly", "Jon Hamm"],
    productionCompany: "Paramount Pictures",
    version: ["2D", "IMAX"],
    trailerUrl: "https://www.youtube.com/watch?v=qSqVVswa420",
    fromDate: "2024-02-01",
    toDate: "2024-05-01",
    showtimeDetails: [
      {
        id: "st16",
        date: "2024-02-01",
        time: "15:00",
        cinemaRoom: "room-2",
        price: 140000,
      },
      {
        id: "st17",
        date: "2024-02-01",
        time: "19:00",
        cinemaRoom: "room-2",
        price: 160000,
      },
    ],
    cinemaRooms: ["room-2"],
    status: MOVIE_STATUS.NOW_SHOWING,
    language: "English",
    country: "USA",
    ageRating: AGE_RATINGS.PG_13,
    price: 140000,
    releaseDate: "2024-02-01",
    createdAt: "2024-01-15T00:00:00Z",
    updatedAt: "2024-01-20T00:00:00Z",
    createdBy: "admin",
    showtimes: ["15:00", "19:00"],
    pg: "PG-13",
  },
  {
    id: "8",
    title: "Black Panther: Wakanda Forever",
    originalTitle: "Black Panther: Wakanda Forever",
    poster: "https://image.tmdb.org/t/p/w500/sv1xJUazXeYqALzczSZ3O6nkH75.jpg",
    duration: 161,
    rating: 7.3,
    genres: ["Action", "Adventure", "Drama"],
    synopsis:
      "The people of Wakanda fight to protect their home from intervening world powers.",
    content:
      "Queen Ramonda, Shuri, M'Baku, Okoye and the Dora Milaje fight to protect their nation from intervening world powers in the wake of King T'Challa's death.",
    director: "Ryan Coogler",
    cast: ["Letitia Wright", "Angela Bassett", "Tenoch Huerta", "Danai Gurira"],
    productionCompany: "Marvel Studios",
    version: ["2D", "3D", "IMAX"],
    trailerUrl: "https://www.youtube.com/watch?v=_Z3QKkl1WyM",
    fromDate: "2024-03-01",
    toDate: "2024-06-01",
    showtimeDetails: [
      {
        id: "st18",
        date: "2024-03-01",
        time: "16:00",
        cinemaRoom: "room-3",
        price: 130000,
      },
      {
        id: "st19",
        date: "2024-03-01",
        time: "20:00",
        cinemaRoom: "room-3",
        price: 150000,
      },
    ],
    cinemaRooms: ["room-3"],
    status: MOVIE_STATUS.COMING_SOON,
    language: "English",
    country: "USA",
    ageRating: AGE_RATINGS.PG_13,
    price: 130000,
    releaseDate: "2024-03-01",
    createdAt: "2024-02-01T00:00:00Z",
    updatedAt: "2024-02-15T00:00:00Z",
    createdBy: "admin",
    showtimes: ["16:00", "20:00"],
    pg: "PG-13",
  },
  {
    id: "9",
    title: "Spider-Man: No Way Home",
    originalTitle: "Spider-Man: No Way Home",
    poster: "https://image.tmdb.org/t/p/w500/1g0dhYtq4irTY1GPXvft6k4YLjm.jpg",
    duration: 148,
    rating: 8.4,
    genres: ["Action", "Adventure", "Sci-Fi"],
    synopsis:
      "Spider-Man seeks help from Doctor Strange to make everyone forget his secret identity.",
    content:
      "With Spider-Man's identity now revealed, Peter asks Doctor Strange for help. When a spell goes wrong, dangerous foes from other worlds start to appear, forcing Peter to discover what it truly means to be Spider-Man.",
    director: "Jon Watts",
    cast: ["Tom Holland", "Zendaya", "Benedict Cumberbatch", "Jacob Batalon"],
    productionCompany: "Sony Pictures",
    version: ["2D", "3D", "IMAX"],
    trailerUrl: "https://www.youtube.com/watch?v=JfVOs4VSpmA",
    fromDate: "2024-01-01",
    toDate: "2024-03-31",
    showtimeDetails: [
      {
        id: "st20",
        date: "2024-01-01",
        time: "13:30",
        cinemaRoom: "room-1",
        price: 140000,
      },
      {
        id: "st21",
        date: "2024-01-01",
        time: "17:30",
        cinemaRoom: "room-1",
        price: 160000,
      },
    ],
    cinemaRooms: ["room-1"],
    status: MOVIE_STATUS.NOW_SHOWING,
    language: "English",
    country: "USA",
    ageRating: AGE_RATINGS.PG_13,
    price: 140000,
    releaseDate: "2024-01-01",
    createdAt: "2023-12-15T00:00:00Z",
    updatedAt: "2024-01-05T00:00:00Z",
    createdBy: "admin",
    showtimes: ["13:30", "17:30"],
    pg: "PG-13",
  },
  {
    id: "10",
    title: "Dune",
    originalTitle: "Dune",
    poster: "https://image.tmdb.org/t/p/w500/d5NXSklXo0qyIYkgV94XAgMIckC.jpg",
    duration: 155,
    rating: 8.0,
    genres: ["Action", "Adventure", "Drama", "Sci-Fi"],
    synopsis:
      "Paul Atreides leads nomadic tribes in a revolt against the galactic emperor.",
    content:
      "Paul Atreides, a brilliant and gifted young man born into a great destiny beyond his understanding, must travel to the most dangerous planet in the universe to ensure the future of his family and his people.",
    director: "Denis Villeneuve",
    cast: [
      "Timothée Chalamet",
      "Rebecca Ferguson",
      "Oscar Isaac",
      "Josh Brolin",
    ],
    productionCompany: "Warner Bros.",
    version: ["2D", "IMAX"],
    trailerUrl: "https://www.youtube.com/watch?v=8g18jFHCLXk",
    fromDate: "2024-04-01",
    toDate: "2024-07-01",
    showtimeDetails: [
      {
        id: "st22",
        date: "2024-04-01",
        time: "14:30",
        cinemaRoom: "room-2",
        price: 135000,
      },
      {
        id: "st23",
        date: "2024-04-01",
        time: "18:45",
        cinemaRoom: "room-2",
        price: 155000,
      },
    ],
    cinemaRooms: ["room-2"],
    status: MOVIE_STATUS.SCHEDULED,
    language: "English",
    country: "USA",
    ageRating: AGE_RATINGS.PG_13,
    price: 135000,
    releaseDate: "2024-04-01",
    createdAt: "2024-03-01T00:00:00Z",
    updatedAt: "2024-03-15T00:00:00Z",
    createdBy: "admin",
    showtimes: ["14:30", "18:45"],
    pg: "PG-13",
  },
  {
    id: "11",
    title: "The Batman",
    originalTitle: "The Batman",
    poster: "https://image.tmdb.org/t/p/w500/b0PlSFdDwbyK0cf5RxwDpaOJQvQ.jpg",
    duration: 176,
    rating: 7.8,
    genres: ["Action", "Crime", "Drama"],
    synopsis:
      "Batman ventures into Gotham City's underworld when a sadistic killer leaves behind a trail of cryptic clues.",
    content:
      "In his second year of fighting crime, Batman uncovers corruption in Gotham City that connects to his own family while facing a serial killer known as the Riddler.",
    director: "Matt Reeves",
    cast: ["Robert Pattinson", "Zoë Kravitz", "Paul Dano", "Jeffrey Wright"],
    productionCompany: "Warner Bros.",
    version: ["2D", "IMAX"],
    trailerUrl: "https://www.youtube.com/watch?v=mqqft2x_Aa4",
    fromDate: "2024-02-15",
    toDate: "2024-05-15",
    showtimeDetails: [
      {
        id: "st24",
        date: "2024-02-15",
        time: "15:30",
        cinemaRoom: "room-3",
        price: 140000,
      },
      {
        id: "st25",
        date: "2024-02-15",
        time: "19:30",
        cinemaRoom: "room-3",
        price: 160000,
      },
    ],
    cinemaRooms: ["room-3"],
    status: MOVIE_STATUS.NOW_SHOWING,
    language: "English",
    country: "USA",
    ageRating: AGE_RATINGS.PG_13,
    price: 140000,
    releaseDate: "2024-02-15",
    createdAt: "2024-02-01T00:00:00Z",
    updatedAt: "2024-02-10T00:00:00Z",
    createdBy: "admin",
    showtimes: ["15:30", "19:30"],
    pg: "PG-13",
  },
  {
    id: "12",
    title: "Doctor Strange in the Multiverse of Madness",
    originalTitle: "Doctor Strange in the Multiverse of Madness",
    poster: "https://image.tmdb.org/t/p/w500/9Gtg2DzBhmYamXBS1hKAhiwbBKS.jpg",
    duration: 126,
    rating: 7.0,
    genres: ["Action", "Adventure", "Fantasy", "Horror"],
    synopsis:
      "Doctor Strange teams up with a mysterious teenage girl who can travel across multiverses.",
    content:
      "Dr. Stephen Strange casts a forbidden spell that opens the doorway to the multiverse, including alternate versions of himself, whose threat to humanity is too great for the combined forces of Strange, Wong, and Wanda Maximoff.",
    director: "Sam Raimi",
    cast: [
      "Benedict Cumberbatch",
      "Elizabeth Olsen",
      "Chiwetel Ejiofor",
      "Benedict Wong",
    ],
    productionCompany: "Marvel Studios",
    version: ["2D", "3D", "IMAX"],
    trailerUrl: "https://www.youtube.com/watch?v=aWzlQ2N6qqg",
    fromDate: "2024-03-15",
    toDate: "2024-06-15",
    showtimeDetails: [
      {
        id: "st26",
        date: "2024-03-15",
        time: "14:00",
        cinemaRoom: "room-1",
        price: 135000,
      },
      {
        id: "st27",
        date: "2024-03-15",
        time: "18:00",
        cinemaRoom: "room-1",
        price: 155000,
      },
    ],
    cinemaRooms: ["room-1"],
    status: MOVIE_STATUS.COMING_SOON,
    language: "English",
    country: "USA",
    ageRating: AGE_RATINGS.PG_13,
    price: 135000,
    releaseDate: "2024-03-15",
    createdAt: "2024-02-15T00:00:00Z",
    updatedAt: "2024-03-01T00:00:00Z",
    createdBy: "admin",
    showtimes: ["14:00", "18:00"],
    pg: "PG-13",
  },
  {
    id: "13",
    title: "Minions: The Rise of Gru",
    originalTitle: "Minions: The Rise of Gru",
    poster: "https://image.tmdb.org/t/p/w500/wKiOkZTN9lUUUNZLmtnwubZYONg.jpg",
    duration: 87,
    rating: 6.5,
    genres: ["Animation", "Adventure", "Comedy", "Family"],
    synopsis:
      "The untold story of one twelve-year-old's dream to become the world's greatest supervillain.",
    content:
      "In the 1970s, young Gru tries to join a group of supervillains called the Vicious 6 after they oust their leader -- the legendary fighter Wild Knuckles. When the interview turns disastrous, Gru and his Minions go on the run with the Vicious 6 hot on their tails.",
    director: "Kyle Balda",
    cast: ["Steve Carell", "Pierre Coffin", "Alan Arkin", "Taraji P. Henson"],
    productionCompany: "Universal Pictures",
    version: ["2D", "3D"],
    trailerUrl: "https://www.youtube.com/watch?v=6DxjJzmYsXo",
    fromDate: "2024-01-20",
    toDate: "2024-04-20",
    showtimeDetails: [
      {
        id: "st28",
        date: "2024-01-20",
        time: "10:30",
        cinemaRoom: "room-2",
        price: 100000,
      },
      {
        id: "st29",
        date: "2024-01-20",
        time: "14:30",
        cinemaRoom: "room-2",
        price: 100000,
      },
    ],
    cinemaRooms: ["room-2"],
    status: MOVIE_STATUS.NOW_SHOWING,
    language: "English",
    country: "USA",
    ageRating: AGE_RATINGS.PG,
    price: 100000,
    releaseDate: "2024-01-20",
    createdAt: "2024-01-10T00:00:00Z",
    updatedAt: "2024-01-15T00:00:00Z",
    createdBy: "admin",
    showtimes: ["10:30", "14:30"],
    pg: "PG",
  },
  {
    id: "14",
    title: "Thor: Love and Thunder",
    originalTitle: "Thor: Love and Thunder",
    poster: "https://image.tmdb.org/t/p/w500/pIkRyD18kl4FhoCNQuWxWu5cBLM.jpg",
    duration: 119,
    rating: 6.8,
    genres: ["Action", "Adventure", "Comedy"],
    synopsis:
      "Thor enlists the help of Valkyrie, Korg and ex-girlfriend Jane Foster to fight Gorr the God Butcher.",
    content:
      "Thor embarks on a journey unlike anything he's ever faced -- a quest for inner peace. But his retirement is interrupted by a galactic killer known as Gorr the God Butcher, who seeks the extinction of the gods.",
    director: "Taika Waititi",
    cast: [
      "Chris Hemsworth",
      "Natalie Portman",
      "Christian Bale",
      "Tessa Thompson",
    ],
    productionCompany: "Marvel Studios",
    version: ["2D", "3D", "IMAX"],
    trailerUrl: "https://www.youtube.com/watch?v=Go8nTmfrQd8",
    fromDate: "2024-04-15",
    toDate: "2024-07-15",
    showtimeDetails: [
      {
        id: "st30",
        date: "2024-04-15",
        time: "15:00",
        cinemaRoom: "room-3",
        price: 130000,
      },
      {
        id: "st31",
        date: "2024-04-15",
        time: "19:00",
        cinemaRoom: "room-3",
        price: 150000,
      },
    ],
    cinemaRooms: ["room-3"],
    status: MOVIE_STATUS.SCHEDULED,
    language: "English",
    country: "USA",
    ageRating: AGE_RATINGS.PG_13,
    price: 130000,
    releaseDate: "2024-04-15",
    createdAt: "2024-03-15T00:00:00Z",
    updatedAt: "2024-04-01T00:00:00Z",
    createdBy: "admin",
    showtimes: ["15:00", "19:00"],
    pg: "PG-13",
  },
  {
    id: "15",
    title: "Jurassic World Dominion",
    originalTitle: "Jurassic World Dominion",
    poster: "https://image.tmdb.org/t/p/w500/kAVRgw7GgK1CfYEJq8ME6EvRIgU.jpg",
    duration: 147,
    rating: 7.2,
    genres: ["Action", "Adventure", "Sci-Fi"],
    synopsis:
      "Four years after the destruction of Isla Nublar, dinosaurs now live alongside humans across the world.",
    content:
      "Four years after the destruction of Isla Nublar, Biosyn operatives attempt to track down Maisie Lockwood, while Dr Ellie Sattler investigates a genetically engineered swarm of giant insects.",
    director: "Colin Trevorrow",
    cast: ["Chris Pratt", "Bryce Dallas Howard", "Laura Dern", "Sam Neill"],
    productionCompany: "Universal Pictures",
    version: ["2D", "3D", "IMAX"],
    trailerUrl: "https://www.youtube.com/watch?v=fb5ELWi-ekk",
    fromDate: "2024-02-20",
    toDate: "2024-05-20",
    showtimeDetails: [
      {
        id: "st32",
        date: "2024-02-20",
        time: "16:30",
        cinemaRoom: "room-1",
        price: 140000,
      },
      {
        id: "st33",
        date: "2024-02-20",
        time: "20:30",
        cinemaRoom: "room-1",
        price: 160000,
      },
    ],
    cinemaRooms: ["room-1"],
    status: MOVIE_STATUS.NOW_SHOWING,
    language: "English",
    country: "USA",
    ageRating: AGE_RATINGS.PG_13,
    price: 140000,
    releaseDate: "2024-02-20",
    createdAt: "2024-02-10T00:00:00Z",
    updatedAt: "2024-02-15T00:00:00Z",
    createdBy: "admin",
    showtimes: ["16:30", "20:30"],
    pg: "PG-13",
  },
  {
    id: "16",
    title: "Lightyear",
    originalTitle: "Lightyear",
    poster: "https://image.tmdb.org/t/p/w500/ox4goZd956BxqJH6iLwhWPL9ct4.jpg",
    duration: 105,
    rating: 6.1,
    genres: ["Animation", "Adventure", "Family", "Sci-Fi"],
    synopsis:
      "The story of Buzz Lightyear and his adventures to infinity and beyond.",
    content:
      "Legendary Space Ranger Buzz Lightyear embarks on an intergalactic adventure alongside a group of ambitious recruits and his robot companion Sox.",
    director: "Angus MacLane",
    cast: ["Chris Evans", "Keke Palmer", "Peter Sohn", "Taika Waititi"],
    productionCompany: "Pixar Animation Studios",
    version: ["2D", "3D"],
    trailerUrl: "https://www.youtube.com/watch?v=BwPL0Md_QFQ",
    fromDate: "2024-01-25",
    toDate: "2024-04-25",
    showtimeDetails: [
      {
        id: "st34",
        date: "2024-01-25",
        time: "11:00",
        cinemaRoom: "room-2",
        price: 110000,
      },
      {
        id: "st35",
        date: "2024-01-25",
        time: "15:00",
        cinemaRoom: "room-2",
        price: 110000,
      },
    ],
    cinemaRooms: ["room-2"],
    status: MOVIE_STATUS.NOW_SHOWING,
    language: "English",
    country: "USA",
    ageRating: AGE_RATINGS.PG,
    price: 110000,
    releaseDate: "2024-01-25",
    createdAt: "2024-01-15T00:00:00Z",
    updatedAt: "2024-01-20T00:00:00Z",
    createdBy: "admin",
    showtimes: ["11:00", "15:00"],
    pg: "PG",
  },
  {
    id: "17",
    title: "Nope",
    originalTitle: "Nope",
    poster: "https://image.tmdb.org/t/p/w500/AcKVlWaNVVVFQwro3nLXqPljcYA.jpg",
    duration: 130,
    rating: 7.0,
    genres: ["Horror", "Mystery", "Sci-Fi"],
    synopsis:
      "The residents of a lonely gulch in inland California bear witness to an uncanny and chilling discovery.",
    content:
      "Residents in a lonely gulch of inland California bear witness to an uncanny, chilling discovery.",
    director: "Jordan Peele",
    cast: ["Daniel Kaluuya", "Keke Palmer", "Steven Yeun", "Michael Wincott"],
    productionCompany: "Universal Pictures",
    version: ["2D", "IMAX"],
    trailerUrl: "https://www.youtube.com/watch?v=In8fuzj3gck",
    fromDate: "2024-03-20",
    toDate: "2024-06-20",
    showtimeDetails: [
      {
        id: "st36",
        date: "2024-03-20",
        time: "17:00",
        cinemaRoom: "room-3",
        price: 125000,
      },
      {
        id: "st37",
        date: "2024-03-20",
        time: "21:00",
        cinemaRoom: "room-3",
        price: 145000,
      },
    ],
    cinemaRooms: ["room-3"],
    status: MOVIE_STATUS.COMING_SOON,
    language: "English",
    country: "USA",
    ageRating: AGE_RATINGS.R,
    price: 125000,
    releaseDate: "2024-03-20",
    createdAt: "2024-02-20T00:00:00Z",
    updatedAt: "2024-03-10T00:00:00Z",
    createdBy: "admin",
    showtimes: ["17:00", "21:00"],
    pg: "R",
  },
  {
    id: "18",
    title: "Elvis",
    originalTitle: "Elvis",
    poster: "https://image.tmdb.org/t/p/w500/qBOKWqAFbveZ4ryjJJwbie6tXkQ.jpg",
    duration: 159,
    rating: 7.3,
    genres: ["Biography", "Drama", "Music"],
    synopsis:
      "The life story of Elvis Presley as seen through the complicated relationship with his enigmatic manager.",
    content:
      "The film explores the life and music of Elvis Presley, seen through the prism of his complicated relationship with his enigmatic manager, Colonel Tom Parker.",
    director: "Baz Luhrmann",
    cast: ["Austin Butler", "Tom Hanks", "Olivia DeJonge", "Helen Thomson"],
    productionCompany: "Warner Bros.",
    version: ["2D"],
    trailerUrl: "https://www.youtube.com/watch?v=wV0wPBYDQ6Y",
    fromDate: "2024-02-25",
    toDate: "2024-05-25",
    showtimeDetails: [
      {
        id: "st38",
        date: "2024-02-25",
        time: "14:30",
        cinemaRoom: "room-1",
        price: 120000,
      },
      {
        id: "st39",
        date: "2024-02-25",
        time: "18:30",
        cinemaRoom: "room-1",
        price: 140000,
      },
    ],
    cinemaRooms: ["room-1"],
    status: MOVIE_STATUS.NOW_SHOWING,
    language: "English",
    country: "USA",
    ageRating: AGE_RATINGS.PG_13,
    price: 120000,
    releaseDate: "2024-02-25",
    createdAt: "2024-02-15T00:00:00Z",
    updatedAt: "2024-02-20T00:00:00Z",
    createdBy: "admin",
    showtimes: ["14:30", "18:30"],
    pg: "PG-13",
  },
  {
    id: "19",
    title: "Morbius",
    originalTitle: "Morbius",
    poster: "https://image.tmdb.org/t/p/w500/6JjfSchsU6daXk2AKX8EEBjO3Fm.jpg",
    duration: 104,
    rating: 5.2,
    genres: ["Action", "Adventure", "Horror", "Sci-Fi"],
    synopsis:
      "Biochemist Michael Morbius tries to cure himself of a rare blood disease.",
    content:
      "Dangerously ill with a rare blood disorder, and determined to save others suffering his same fate, Dr. Morbius attempts a desperate gamble.",
    director: "Daniel Espinosa",
    cast: ["Jared Leto", "Matt Smith", "Adria Arjona", "Jared Harris"],
    productionCompany: "Sony Pictures",
    version: ["2D"],
    trailerUrl: "https://www.youtube.com/watch?v=oZ6iiRrz1SY",
    fromDate: "2024-01-10",
    toDate: "2024-02-28",
    showtimeDetails: [
      {
        id: "st40",
        date: "2024-01-10",
        time: "16:00",
        cinemaRoom: "room-2",
        price: 110000,
      },
      {
        id: "st41",
        date: "2024-01-10",
        time: "20:00",
        cinemaRoom: "room-2",
        price: 130000,
      },
    ],
    cinemaRooms: ["room-2"],
    status: MOVIE_STATUS.ENDED,
    language: "English",
    country: "USA",
    ageRating: AGE_RATINGS.PG_13,
    price: 110000,
    releaseDate: "2024-01-10",
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-01-05T00:00:00Z",
    createdBy: "admin",
    showtimes: ["16:00", "20:00"],
    pg: "PG-13",
  },
  {
    id: "20",
    title: "The Northman",
    originalTitle: "The Northman",
    poster: "https://image.tmdb.org/t/p/w500/zhLKlUaF1SEpO58ppHIAyENkwgw.jpg",
    duration: 137,
    rating: 7.0,
    genres: ["Action", "Adventure", "Drama", "Fantasy"],
    synopsis: "A young Viking prince on a quest to avenge his father's murder.",
    content:
      "From visionary director Robert Eggers comes The Northman, an action-filled epic that follows a young Viking prince on his quest to avenge his father's murder.",
    director: "Robert Eggers",
    cast: ["Alexander Skarsgård", "Nicole Kidman", "Claes Bang", "Ethan Hawke"],
    productionCompany: "Focus Features",
    version: ["2D"],
    trailerUrl: "https://www.youtube.com/watch?v=oMSdFM12hOw",
    fromDate: "2024-03-25",
    toDate: "2024-06-25",
    showtimeDetails: [
      {
        id: "st42",
        date: "2024-03-25",
        time: "15:30",
        cinemaRoom: "room-3",
        price: 125000,
      },
      {
        id: "st43",
        date: "2024-03-25",
        time: "19:30",
        cinemaRoom: "room-3",
        price: 145000,
      },
    ],
    cinemaRooms: ["room-3"],
    status: MOVIE_STATUS.COMING_SOON,
    language: "English",
    country: "USA",
    ageRating: AGE_RATINGS.R,
    price: 125000,
    releaseDate: "2024-03-25",
    createdAt: "2024-02-25T00:00:00Z",
    updatedAt: "2024-03-15T00:00:00Z",
    createdBy: "admin",
    showtimes: ["15:30", "19:30"],
    pg: "R",
  },
  {
    id: "21",
    title: "Sonic the Hedgehog 2",
    originalTitle: "Sonic the Hedgehog 2",
    poster: "https://image.tmdb.org/t/p/w500/6DrHO1jr3qVrViUO6s6kFiAGM7.jpg",
    duration: 122,
    rating: 6.5,
    genres: ["Action", "Adventure", "Comedy", "Family"],
    synopsis:
      "Sonic and Tails attempt to stop Dr. Robotnik and Knuckles from finding the Master Emerald.",
    content:
      "After settling in Green Hills, Sonic is eager to prove he has what it takes to be a true hero. His test comes when Dr. Robotnik returns, this time with a new partner, Knuckles.",
    director: "Jeff Fowler",
    cast: ["Ben Schwartz", "James Marsden", "Tika Sumpter", "Natasha Rothwell"],
    productionCompany: "Paramount Pictures",
    version: ["2D", "3D"],
    trailerUrl: "https://www.youtube.com/watch?v=G5kzUpWAusI",
    fromDate: "2024-01-30",
    toDate: "2024-04-30",
    showtimeDetails: [
      {
        id: "st44",
        date: "2024-01-30",
        time: "12:00",
        cinemaRoom: "room-1",
        price: 105000,
      },
      {
        id: "st45",
        date: "2024-01-30",
        time: "16:00",
        cinemaRoom: "room-1",
        price: 105000,
      },
    ],
    cinemaRooms: ["room-1"],
    status: MOVIE_STATUS.NOW_SHOWING,
    language: "English",
    country: "USA",
    ageRating: AGE_RATINGS.PG,
    price: 105000,
    releaseDate: "2024-01-30",
    createdAt: "2024-01-20T00:00:00Z",
    updatedAt: "2024-01-25T00:00:00Z",
    createdBy: "admin",
    showtimes: ["12:00", "16:00"],
    pg: "PG",
  },
  {
    id: "22",
    title: "Fantastic Beasts: The Secrets of Dumbledore",
    originalTitle: "Fantastic Beasts: The Secrets of Dumbledore",
    poster: "https://image.tmdb.org/t/p/w500/8ZbybiGYe8XM4WGmGlhF0ec5R7u.jpg",
    duration: 142,
    rating: 6.2,
    genres: ["Adventure", "Family", "Fantasy"],
    synopsis:
      "Professor Albus Dumbledore must assist Newt Scamander and his partners as Grindelwald begins to lead an army.",
    content:
      "Professor Albus Dumbledore knows the powerful, dark wizard Gellert Grindelwald is moving to seize control of the wizarding world.",
    director: "David Yates",
    cast: ["Eddie Redmayne", "Jude Law", "Ezra Miller", "Dan Fogler"],
    productionCompany: "Warner Bros.",
    version: ["2D", "3D"],
    trailerUrl: "https://www.youtube.com/watch?v=Y9dr2zw-TXQ",
    fromDate: "2024-04-20",
    toDate: "2024-07-20",
    showtimeDetails: [
      {
        id: "st46",
        date: "2024-04-20",
        time: "13:30",
        cinemaRoom: "room-2",
        price: 120000,
      },
      {
        id: "st47",
        date: "2024-04-20",
        time: "17:30",
        cinemaRoom: "room-2",
        price: 140000,
      },
    ],
    cinemaRooms: ["room-2"],
    status: MOVIE_STATUS.SCHEDULED,
    language: "English",
    country: "USA",
    ageRating: AGE_RATINGS.PG_13,
    price: 120000,
    releaseDate: "2024-04-20",
    createdAt: "2024-03-20T00:00:00Z",
    updatedAt: "2024-04-10T00:00:00Z",
    createdBy: "admin",
    showtimes: ["13:30", "17:30"],
    pg: "PG-13",
  },
  {
    id: "23",
    title: "The Bad Guys",
    originalTitle: "The Bad Guys",
    poster: "https://image.tmdb.org/t/p/w500/7qop80YfuO0BwJa1uXk1DXUUEwv.jpg",
    duration: 100,
    rating: 6.8,
    genres: ["Animation", "Adventure", "Comedy", "Crime", "Family"],
    synopsis:
      "A group of animal criminals are forced to become model citizens.",
    content:
      "Never have there been five friends as infamous as The Bad Guys. But when they're finally caught, Mr. Wolf brokers a deal to save them all from prison.",
    director: "Pierre Perifel",
    cast: ["Sam Rockwell", "Marc Maron", "Awkwafina", "Craig Robinson"],
    productionCompany: "DreamWorks Animation",
    version: ["2D", "3D"],
    trailerUrl: "https://www.youtube.com/watch?v=3LE0WLVsOQ4",
    fromDate: "2024-02-05",
    toDate: "2024-05-05",
    showtimeDetails: [
      {
        id: "st48",
        date: "2024-02-05",
        time: "11:30",
        cinemaRoom: "room-3",
        price: 100000,
      },
      {
        id: "st49",
        date: "2024-02-05",
        time: "15:30",
        cinemaRoom: "room-3",
        price: 100000,
      },
    ],
    cinemaRooms: ["room-3"],
    status: MOVIE_STATUS.NOW_SHOWING,
    language: "English",
    country: "USA",
    ageRating: AGE_RATINGS.PG,
    price: 100000,
    releaseDate: "2024-02-05",
    createdAt: "2024-01-25T00:00:00Z",
    updatedAt: "2024-02-01T00:00:00Z",
    createdBy: "admin",
    showtimes: ["11:30", "15:30"],
    pg: "PG",
  },
  {
    id: "24",
    title: "Turning Red",
    originalTitle: "Turning Red",
    poster: "https://image.tmdb.org/t/p/w500/qsdjk9oAKSQMWs0Vt5Pyfh6O4GZ.jpg",
    duration: 100,
    rating: 7.0,
    genres: ["Animation", "Adventure", "Comedy", "Drama", "Family"],
    synopsis:
      "A 13-year-old girl turns into a giant red panda whenever she gets too excited.",
    content:
      "Mei Lee is a confident, dorky thirteen-year-old torn between staying her mother's dutiful daughter and the chaos of adolescence.",
    director: "Domee Shi",
    cast: ["Rosalie Chiang", "Sandra Oh", "Ava Morse", "Hyein Park"],
    productionCompany: "Pixar Animation Studios",
    version: ["2D"],
    trailerUrl: "https://www.youtube.com/watch?v=XdKzUbAiswE",
    fromDate: "2024-01-15",
    toDate: "2024-03-15",
    showtimeDetails: [
      {
        id: "st50",
        date: "2024-01-15",
        time: "10:00",
        cinemaRoom: "room-1",
        price: 95000,
      },
      {
        id: "st51",
        date: "2024-01-15",
        time: "14:00",
        cinemaRoom: "room-1",
        price: 95000,
      },
    ],
    cinemaRooms: ["room-1"],
    status: MOVIE_STATUS.ENDED,
    language: "English",
    country: "USA",
    ageRating: AGE_RATINGS.PG,
    price: 95000,
    releaseDate: "2024-01-15",
    createdAt: "2024-01-05T00:00:00Z",
    updatedAt: "2024-01-10T00:00:00Z",
    createdBy: "admin",
    showtimes: ["10:00", "14:00"],
    pg: "PG",
  },
  {
    id: "25",
    title: "Encanto",
    originalTitle: "Encanto",
    poster: "https://image.tmdb.org/t/p/w500/4j0PNHkMr5ax3IA8tjtxcmPU3QT.jpg",
    duration: 102,
    rating: 7.2,
    genres: ["Animation", "Comedy", "Family", "Fantasy"],
    synopsis:
      "A Colombian teenage girl has to face the frustration of being the only member of her family without magical powers.",
    content:
      "The tale of an extraordinary family, the Madrigals, who live hidden in the mountains of Colombia, in a magical house, in a vibrant town, in a wondrous, charmed place called an Encanto.",
    director: "Jared Bush",
    cast: [
      "Stephanie Beatriz",
      "María Cecilia Botero",
      "John Leguizamo",
      "Mauro Castillo",
    ],
    productionCompany: "Walt Disney Animation Studios",
    version: ["2D", "3D"],
    trailerUrl: "https://www.youtube.com/watch?v=CaimKeDcudo",
    fromDate: "2024-01-05",
    toDate: "2024-03-05",
    showtimeDetails: [
      {
        id: "st52",
        date: "2024-01-05",
        time: "11:00",
        cinemaRoom: "room-2",
        price: 100000,
      },
      {
        id: "st53",
        date: "2024-01-05",
        time: "15:00",
        cinemaRoom: "room-2",
        price: 100000,
      },
    ],
    cinemaRooms: ["room-2"],
    status: MOVIE_STATUS.ENDED,
    language: "English",
    country: "USA",
    ageRating: AGE_RATINGS.PG,
    price: 100000,
    releaseDate: "2024-01-05",
    createdAt: "2023-12-25T00:00:00Z",
    updatedAt: "2024-01-01T00:00:00Z",
    createdBy: "admin",
    showtimes: ["11:00", "15:00"],
    pg: "PG",
  },
];

// Mock API functions
export const movieAPI = {
  // Get all movies with pagination and filters
  getMovies: async (
    filters: any = {},
    page: number = 1,
    limit: number = 10
  ) => {
    await new Promise((resolve) => setTimeout(resolve, 500));

    let filteredMovies = [...mockMovies];

    // Apply filters
    if (filters.status && filters.status !== "all") {
      filteredMovies = filteredMovies.filter(
        (movie) => movie.status === filters.status
      );
    }

    if (filters.genre && filters.genre !== "all") {
      filteredMovies = filteredMovies.filter((movie) =>
        movie.genres.some((g) =>
          g.toLowerCase().includes(filters.genre.toLowerCase())
        )
      );
    }

    if (filters.search) {
      const searchTerm = filters.search.toLowerCase();
      filteredMovies = filteredMovies.filter(
        (movie) =>
          movie.title.toLowerCase().includes(searchTerm) ||
          movie.director.toLowerCase().includes(searchTerm) ||
          movie.cast.some((actor) =>
            actor.toLowerCase().includes(searchTerm)
          ) ||
          movie.genres.some((genre) => genre.toLowerCase().includes(searchTerm))
      );
    }

    // Pagination
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedMovies = filteredMovies.slice(startIndex, endIndex);

    return {
      data: paginatedMovies,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(filteredMovies.length / limit),
        totalItems: filteredMovies.length,
        itemsPerPage: limit,
      },
    };
  },

  // Get movie by ID - Task 5.2 requirement
  getMovieById: async (id: string): Promise<Movie> => {
    await new Promise((resolve) => setTimeout(resolve, 300));

    const movie = mockMovies.find((m) => m.id === id);
    if (!movie) {
      throw new Error(`Movie with ID ${id} not found`);
    }

    return movie;
  },

  // Update movie - Task 5.2 requirement
  updateMovie: async (
    id: string,
    movieData: Partial<Movie>
  ): Promise<Movie> => {
    await new Promise((resolve) => setTimeout(resolve, 600));

    const index = mockMovies.findIndex((m) => m.id === id);
    if (index === -1) {
      throw new Error(`Movie with ID ${id} not found`);
    }

    const updatedMovie: Movie = {
      ...mockMovies[index],
      ...movieData,
      id, // Ensure ID doesn't change
      updatedAt: new Date().toISOString(),
    };

    mockMovies[index] = updatedMovie;
    return updatedMovie;
  },

  // Create new movie
  createMovie: async (
    movieData: Omit<Movie, "id" | "createdAt" | "updatedAt">
  ): Promise<Movie> => {
    await new Promise((resolve) => setTimeout(resolve, 800));

    const newMovie: Movie = {
      ...movieData,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      title: "",
      poster: "",
      duration: "",
      genres: [],
      content: "",
      director: "",
      cast: [],
      productionCompany: "",
      version: [],
      trailerUrl: "",
      fromDate: "",
      toDate: "",
      showtimeDetails: [],
      cinemaRooms: [],
      status: "draft",
    };

    mockMovies.push(newMovie);
    return newMovie;
  },

  // Delete movie
  deleteMovie: async (id: string): Promise<Movie> => {
    await new Promise((resolve) => setTimeout(resolve, 400));

    const index = mockMovies.findIndex((m) => m.id === id);
    if (index === -1) {
      throw new Error(`Movie with ID ${id} not found`);
    }

    const deletedMovie = mockMovies.splice(index, 1)[0];
    return deletedMovie;
  },

  // Search movies
  searchMovies: async (query: string): Promise<Movie[]> => {
    await new Promise((resolve) => setTimeout(resolve, 300));

    const searchTerm = query.toLowerCase();
    return mockMovies.filter(
      (movie) =>
        movie.title.toLowerCase().includes(searchTerm) ||
        movie.director.toLowerCase().includes(searchTerm) ||
        movie.cast.some((actor) => actor.toLowerCase().includes(searchTerm)) ||
        movie.genres.some((genre) => genre.toLowerCase().includes(searchTerm))
    );
  },

  // Filter movies by status
  getMoviesByStatus: async (status: Movie["status"]): Promise<Movie[]> => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    return mockMovies.filter((movie) => movie.status === status);
  },

  // Get movies by genre
  getMoviesByGenre: async (genre: string): Promise<Movie[]> => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    return mockMovies.filter((movie) =>
      movie.genres.some((g) => g.toLowerCase() === genre.toLowerCase())
    );
  },

  delete: async (id: string | number): Promise<void> => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const index = mockMovies.findIndex(
          (movie) => movie.id.toString() === id.toString()
        );

        if (index === -1) {
          reject(new Error("Movie not found"));
          return;
        }

        mockMovies.splice(index, 1);
        resolve();
      }, 1000); // Simulate API delay
    });
  },
};

// Export individual functions for convenience
export const {
  getMovies,
  getMovieById,
  createMovie,
  updateMovie,
  deleteMovie,
  searchMovies,
  getMoviesByStatus,
  getMoviesByGenre,
} = movieAPI;

export default movieAPI;

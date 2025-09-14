// src/routes/movie-routes.js

const express = require("express");
const router = express.Router();

// Import controller và validator
const movieController = require("../controllers/movieController"); // Đường dẫn đến file controller của bạn
const {
  validateCreateMovie,
  validateUpdateMovie,
} = require("../validators/movie-validator");
const { auth, authorize } = require("../middlewares/auth");

/**
 * @openapi
 * tags:
 *   name: Movies
 *   description: API for managing movies
 */

// ===================================
// ==          ROUTES               ==
// ===================================

/**
 * @openapi
 * /api/movies/all:
 *   get:
 *     summary: Get all active movies without pagination
 *     tags: [Movies]
 *     responses:
 *       200:
 *         description: Successfully retrieved the full list of active movies (status = 1).
 */
router.get("/all", movieController.getAllMoviesWithoutPagination);

/**
 * @openapi
 * /api/movies/search:
 *   get:
 *     summary: Search for movies by name, supplemented by genre
 *     tags: [Movies]
 *     parameters:
 *       - in: query
 *         name: q
 *         required: true
 *         schema:
 *           type: string
 *         description: The search term to look for in movie titles.
 *         example: "Captain"
 *     responses:
 *       200:
 *         description: Returns a list of up to 5 movies. Prioritizes name matches, then fills with genre matches.
 *       400:
 *         description: Missing search query 'q'.
 */
router.get("/search", movieController.searchMovies);

/**
 * @openapi
 * /api/movies:
 *   get:
 *     summary: Get a paginated list of active movies
 *     tags: [Movies]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *         description: The page number to retrieve.
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 10 }
 *         description: The number of movies to retrieve per page.
 *     responses:
 *       200:
 *         description: Successfully retrieved the paginated list of active movies (status = 1).
 */
router.get("/", movieController.getAllMovies);

/**
 * @openapi
 * /api/movies/{id}:
 *   get:
 *     summary: Get details of a specific active movie
 *     tags: [Movies]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *         description: The UUID of the active movie to retrieve.
 *     responses:
 *       200:
 *         description: Active movie details.
 *       404:
 *         description: Active movie not found.
 */
router.get("/:id", movieController.getMovieById);

/**
 * @openapi
 * /api/movies:
 *   post:
 *     summary: Add a new movie (Admin access required)
 *     tags: [Movies]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             description: Provide the necessary information to create a new movie. The movie_id will be auto-generated.
 *             properties:
 *               movie_name_english:
 *                 type: string
 *                 example: "Inception"
 *               director:
 *                 type: string
 *                 example: "Christopher Nolan"
 *               actor:
 *                 type: string
 *                 example: "Leonardo DiCaprio, Joseph Gordon-Levitt"
 *               content:
 *                 type: string
 *                 example: "A thief who steals corporate secrets through the use of dream-sharing technology..."
 *               from_date:
 *                 type: string
 *                 format: date
 *                 example: "2010-07-16"
 *               to_date:
 *                 type: string
 *                 format: date
 *                 example: "2010-09-16"
 *               trailer_url:
 *                 type: string
 *                 format: uri
 *                 example: "https://www.youtube.com/watch?v=U2Qp5pL3ovA"
 *               poster_url:
 *                 type: string
 *                 format: uri
 *                 example: "https://example.com/inception_poster.jpg"
 *               banner_url:
 *                 type: string
 *                 format: uri
 *                 example: "https://example.com/inception_banner.jpg"
 *               version_id:
 *                 type: integer
 *                 example: 1
 *               company_id:
 *                 type: integer
 *                 example: 1
 *               rating:
 *                 type: integer
 *                 example: 10
 *             required:
 *               - movie_name_english
 *               - director
 *               - actor
 *               - content
 *               - from_date
 *               - to_date
 *               - version_id
 *               - company_id
 *     responses:
 *       201:
 *         description: Movie created successfully. Returns the full movie details including the new movie_id.
 *       400:
 *         description: Invalid data provided.
 *       401:
 *         description: Unauthorized.
 *       403:
 *         description: Forbidden.
 */
router.post(
  "/",
  auth,
  authorize("admin"),
  validateCreateMovie,
  movieController.createMovie
);

/**
 * @openapi
 * /api/movies/{id}:
 *   put:
 *     summary: Update movie information (Admin access required)
 *     tags: [Movies]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *         description: The UUID of the movie to update.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             description: Provide the fields to update. Fields not provided will remain unchanged.
 *             properties:
 *               movie_name_english:
 *                 type: string
 *                 example: "Dune: Part Three"
 *               director:
 *                 type: string
 *                 example: "Denis Villeneuve"
 *               actor:
 *                 type: string
 *                 example: "Timothée Chalamet, Zendaya"
 *               content:
 *                 type: string
 *                 example: "Paul Atreides' journey continues..."
 *               from_date:
 *                 type: string
 *                 format: date
 *                 example: "2026-03-20"
 *               to_date:
 *                 type: string
 *                 format: date
 *                 example: "2026-05-20"
 *               trailer_url:
 *                 type: string
 *                 format: uri
 *                 example: "https://youtube.com/newtrailer"
 *               poster_url:
 *                 type: string
 *                 format: uri
 *                 example: "https://example.com/newposter.jpg"
 *               banner_url:
 *                 type: string
 *                 format: uri
 *                 example: "https://example.com/newbanner.jpg"
 *               version_id:
 *                 type: integer
 *                 example: 2
 *               company_id:
 *                 type: integer
 *                 example: 3
 *               rating:
 *                 type: integer
 *                 example: 9
 *     responses:
 *       200:
 *         description: Movie updated successfully.
 *       400:
 *         description: Invalid data provided.
 *       401:
 *         description: Unauthorized.
 *       403:
 *         description: Forbidden.
 *       404:
 *         description: Movie not found.
 */
router.put(
  "/:id",
  auth,
  authorize("admin"),
  validateUpdateMovie,
  movieController.updateMovie
);

/**
 * @openapi
 * /api/movies/{id}:
 *   delete:
 *     summary: Delete a movie (Admin access required)
 *     tags: [Movies]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *         description: The UUID of the movie to delete.
 *     responses:
 *       200:
 *         description: Movie deleted successfully.
 *       401:
 *         description: Unauthorized.
 *       403:
 *         description: Forbidden.
 *       404:
 *         description: Movie not found.
 */
router.delete("/:id", auth, authorize("admin"), movieController.deleteMovie);


module.exports = router;

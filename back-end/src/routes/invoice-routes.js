const express = require("express");
const router = express.Router();
const { auth } = require("../middlewares/auth");
const invoiceController = require("../controllers/invoice-controller");

/**
 * @swagger
 * tags:
 *   - name: Invoice
 *     description: API for creating and managing movie ticket invoices
 */

/**
 * @swagger
 * /api/invoices:
 *   post:
 *     summary: Create a new invoice (movie ticket booking)
 *     description: >-
 *       Create a new invoice to save the movie ticket booking information for a customer. This API is used by employees to record a customer's ticket purchase. All required invoice fields must be provided. Additional business logic (score, promotion, etc.) is handled by other APIs.
 *     tags: [Invoice]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               account_id:
 *                 type: string
 *                 description: Account ID of the customer
 *               total_amount:
 *                 type: number
 *                 description: Total amount for the invoice
 *               use_score:
 *                 type: integer
 *                 description: Loyalty points used
 *               promotion_id:
 *                 type: string
 *                 nullable: true
 *                 description: Promotion ID applied (if any)
 *               payment_method:
 *                 type: string
 *                 description: Payment method (e.g., momo, cash)
 *               movie_id:
 *                 type: string
 *                 description: Movie ID
 *               seat_ids:
 *                 type: array
 *                 items:
 *                   type: string
 *                 description: List of seat IDs
 *               food_drink_items:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     food_drink_id:
 *                       type: string
 *                     quantity:
 *                       type: integer
 *                 description: List of food/drink items with quantity
 *               movie_showtime_id:
 *                 type: string
 *                 description: Movie showtime ID
 *               status:
 *                 type: string
 *                 example: "pending"
 *                 description: Invoice status (pending, paid, failed, cancelled)
 *     responses:
 *       201:
 *         description: Invoice created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     invoice_id:
 *                       type: string
 *                     total_amount:
 *                       type: number
 *                     use_score:
 *                       type: integer
 *                     add_score:
 *                       type: integer
 *                     booking_date:
 *                       type: string
 *                       format: date-time
 *                     status:
 *                       type: string
 *                       example: "pending"
 *                       description: Invoice status (pending, paid, failed, cancelled)
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 */
router.post("/", invoiceController.createInvoice);

/**
 * @swagger
 * /api/invoices/{movieShowtimeId}/hold-seats:
 *   post:
 *     summary: Hold seats for a showtime (for invoice creation)
 *     description: >-
 *       Hold seats for 5 minutes while customer is processing payment. This API is called before creating an invoice to reserve seats temporarily.
 *     tags: [Invoice]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: movieShowtimeId
 *         required: true
 *         schema:
 *           type: integer
 *         description: Showtime ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               seat_ids:
 *                 type: array
 *                 items:
 *                   type: integer
 *                 description: List of seat IDs to hold
 *     responses:
 *       200:
 *         description: Seats held successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       seat_id:
 *                         type: integer
 *                       seat_code:
 *                         type: string
 *                       seat_type_name:
 *                         type: string
 *                       price:
 *                         type: number
 *                       status:
 *                         type: string
 *                         example: "hold"
 *                       expire_time:
 *                         type: string
 *                         format: date-time
 *       400:
 *         description: Invalid seat list or seats not available
 *       401:
 *         description: Unauthorized
 */
router.post("/:movieShowtimeId/hold-seats", auth, invoiceController.holdSeats);

/**
 * @swagger
 * /api/invoices/seats/{seatId}/release:
 *   put:
 *     summary: Release seat back to available status
 *     description: >-
 *       Release a held seat back to available status. This API is called when customer cancels payment or when hold expires.
 *     tags: [Invoice]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: seatId
 *         required: true
 *         schema:
 *           type: integer
 *         description: Seat ID to release
 *     responses:
 *       200:
 *         description: Seat released successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     seat_id:
 *                       type: integer
 *                     status:
 *                       type: string
 *                       example: "available"
 *       400:
 *         description: Invalid seat ID
 *       401:
 *         description: Unauthorized
 */
router.put("/seats/:seatId/release", auth, invoiceController.releaseSeat);

/**
 * @swagger
 * /api/invoices/{movieShowtimeId}/seats:
 *   get:
 *     summary: Get seat map for a showtime
 *     description: >-
 *       Get seat map (2D array) for a showtime. This API returns all seats with their current status (available, hold, booked).
 *     tags: [Invoice]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: movieShowtimeId
 *         required: true
 *         schema:
 *           type: integer
 *         description: Showtime ID
 *     responses:
 *       200:
 *         description: Seat map retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       seat_id:
 *                         type: integer
 *                       seat_code:
 *                         type: string
 *                       seat_type_name:
 *                         type: string
 *                       price:
 *                         type: number
 *                       status:
 *                         type: string
 *                         enum: [available, hold, booked]
 *       400:
 *         description: Invalid showtime ID
 *       401:
 *         description: Unauthorized
 */
router.get(
  "/:movieShowtimeId/seats",
  auth,
  invoiceController.getSeatMapByShowtimeId
);

/**
 * @swagger
 * /api/invoices/{invoiceId}/seats/booked:
 *   put:
 *     summary: Update seats status to booked (payment success)
 *     description: >-
 *       Update seats from "hold" to "booked" status when payment is successful. This API is called after successful payment to confirm seat booking.
 *     tags: [Invoice]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: invoiceId
 *         required: true
 *         schema:
 *           type: string
 *         description: Invoice ID
 *     responses:
 *       200:
 *         description: Seats updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     invoice_id:
 *                       type: string
 *                     updated_seats:
 *                       type: integer
 *                     total_seats:
 *                       type: integer
 *                     message:
 *                       type: string
 *                     updated_at:
 *                       type: string
 *                       format: date-time
 *       400:
 *         description: Error updating seats
 *       401:
 *         description: Unauthorized
 */
router.put("/:invoiceId/seats/booked", invoiceController.updateSeatsToBooked);

/**
 * @swagger
 * /api/invoices/{invoiceId}/seats/available:
 *   put:
 *     summary: Update seats status to available (payment failed)
 *     description: >-
 *       Update seats from "hold" to "available" status when payment fails. This API is called when payment is cancelled or failed to release seats back to available status.
 *     tags: [Invoice]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: invoiceId
 *         required: true
 *         schema:
 *           type: string
 *         description: Invoice ID
 *     responses:
 *       200:
 *         description: Seats updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     invoice_id:
 *                       type: string
 *                     updated_seats:
 *                       type: integer
 *                     total_seats:
 *                       type: integer
 *                     message:
 *                       type: string
 *                     updated_at:
 *                       type: string
 *                       format: date-time
 *       400:
 *         description: Error updating seats
 *       401:
 *         description: Unauthorized
 */
router.put(
  "/:invoiceId/seats/available",
  invoiceController.updateSeatsToAvailable
);

/**
 * @swagger
 * /api/invoices/{invoiceId}/inventory:
 *   put:
 *     summary: Update food and drink inventory
 *     description: >-
 *       Update food and drink inventory by reducing quantities based on the invoice. This API is called after successful payment to update stock levels.
 *     tags: [Invoice]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: invoiceId
 *         required: true
 *         schema:
 *           type: string
 *         description: Invoice ID
 *     responses:
 *       200:
 *         description: Inventory updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     invoice_id:
 *                       type: string
 *                     updated_items:
 *                       type: integer
 *                     total_items:
 *                       type: integer
 *                     message:
 *                       type: string
 *                     updated_at:
 *                       type: string
 *                       format: date-time
 *       400:
 *         description: Error updating inventory
 *       401:
 *         description: Unauthorized
 */
router.put("/:invoiceId/inventory", invoiceController.updateFoodDrinkInventory);

/**
 * @swagger
 * /api/invoices/{invoiceId}/score-log:
 *   post:
 *     summary: Log score transaction
 *     description: >-
 *       Log score transactions (earn and use points) for an invoice. This API records both points earned from purchase and points used for discount.
 *     tags: [Invoice]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: invoiceId
 *         required: true
 *         schema:
 *           type: string
 *         description: Invoice ID
 *     responses:
 *       200:
 *         description: Score transaction logged successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     invoice_id:
 *                       type: string
 *                     account_id:
 *                       type: string
 *                     use_score:
 *                       type: integer
 *                     add_score:
 *                       type: integer
 *                     logs:
 *                       type: array
 *                       items:
 *                         type: string
 *                     message:
 *                       type: string
 *                     created_at:
 *                       type: string
 *                       format: date-time
 *       400:
 *         description: Error logging score transaction
 *       401:
 *         description: Unauthorized
 */
router.post("/:invoiceId/score-log", invoiceController.logScoreTransaction);

// Route confirm-payment đã được xóa vì không cần thiết
// Thay vào đó sử dụng các API riêng biệt:
// - PUT /api/invoices/:invoiceId/seats/booked: cập nhật ghế thành booked
// - PUT /api/invoices/:invoiceId/inventory: cập nhật kho đồ ăn/uống
// - PUT /api/invoices/:invoiceId/status: cập nhật status invoice

/**
 * @swagger
 * /api/invoices/{invoiceId}/status:
 *   put:
 *     summary: Update invoice status
 *     description: >-
 *       Update invoice status from 'pending' to 'paid' (payment success) or 'failed' (payment failed). This is a simple status update API.
 *     tags: [Invoice]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: invoiceId
 *         required: true
 *         schema:
 *           type: string
 *         description: Invoice ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - status
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [paid, failed]
 *                 description: New status for the invoice
 *     responses:
 *       200:
 *         description: Invoice status updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     invoice_id:
 *                       type: string
 *                     old_status:
 *                       type: string
 *                       example: "pending"
 *                     new_status:
 *                       type: string
 *                       enum: [paid, failed]
 *                     message:
 *                       type: string
 *                     updated_at:
 *                       type: string
 *                       format: date-time
 *       400:
 *         description: Validation error or invoice not found
 *       401:
 *         description: Unauthorized
 */
router.put("/:invoiceId/status", invoiceController.updateInvoiceStatus);

/**
 * @swagger
 * /api/invoices/auto-update-seats-after-movie/{movieShowtimeId}:
 *   put:
 *     summary: Auto update seats to available after movie ends
 *     description: >-
 *       Automatically update all booked seats to available status after a movie showtime ends. This API is typically called by a scheduled job or system automation.
 *     tags: [Invoice]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: movieShowtimeId
 *         required: true
 *         schema:
 *           type: string
 *         description: Movie showtime ID
 *     responses:
 *       200:
 *         description: Seats updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     movie_showtime_id:
 *                       type: string
 *                     updated_seats:
 *                       type: integer
 *                     total_seats:
 *                       type: integer
 *                     message:
 *                       type: string
 *                     updated_at:
 *                       type: string
 *                       format: date-time
 *       400:
 *         description: Error updating seats
 *       401:
 *         description: Unauthorized
 */
router.put(
  "/auto-update-seats-after-movie/:movieShowtimeId",
  invoiceController.autoUpdateSeatsAfterMovieEnd
);

/**
 * @swagger
 * /api/invoices/auto-update-expired-holds:
 *   put:
 *     summary: Auto update expired hold seats
 *     description: >-
 *       Automatically update expired hold seats (after 5 minutes) to available status. This API is typically called by a scheduled job every few minutes.
 *     tags: [Invoice]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Expired holds updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     updated_seats:
 *                       type: integer
 *                     total_expired:
 *                       type: integer
 *                     message:
 *                       type: string
 *                     updated_at:
 *                       type: string
 *                       format: date-time
 *       400:
 *         description: Error updating expired holds
 *       401:
 *         description: Unauthorized
 */
router.put(
  "/auto-update-expired-holds",
  invoiceController.autoUpdateExpiredHoldSeats
);

/**
 * @swagger
 * /api/invoices/auto-update-expired-pending:
 *   put:
 *     summary: Auto update expired pending invoices
 *     description: >-
 *       Automatically update invoices that have been pending for more than 15 minutes
 *       to failed status and release associated seats
 *     tags: [Invoice]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Expired pending invoices updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     updated_invoices:
 *                       type: integer
 *                     updated_seats:
 *                       type: integer
 *                     total_expired:
 *                       type: integer
 *                     message:
 *                       type: string
 *       400:
 *         description: Error updating expired pending invoices
 *       401:
 *         description: Unauthorized
 */
router.put(
  "/auto-update-expired-pending",
  invoiceController.autoUpdateExpiredPendingInvoices
);

/**
 * @swagger
 * /api/invoices/run-all-auto-updates:
 *   put:
 *     summary: Run all auto updates manually
 *     description: >-
 *       Manually trigger all auto update processes including expired invoices and seats
 *     tags: [Invoice]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Auto update process completed successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *       400:
 *         description: Error running auto updates
 *       401:
 *         description: Unauthorized
 */
router.put("/run-all-auto-updates", invoiceController.runAllAutoUpdates);

/**
 * @swagger
 * /api/invoices/{invoiceId}/details:
 *   get:
 *     summary: Get detailed invoice information for payment success page
 *     description: >-
 *       Get complete invoice details including movie information, seats, food/drinks, showtime, and customer details.
 *       This API is used to display comprehensive booking information on the payment success page.
 *     tags: [Invoice]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: invoiceId
 *         required: true
 *         schema:
 *           type: string
 *         description: Invoice ID to get details for
 *     responses:
 *       200:
 *         description: Invoice details retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     invoice:
 *                       type: object
 *                       properties:
 *                         INVOICE_ID:
 *                           type: string
 *                         ACCOUNT_ID:
 *                           type: string
 *                         BOOKING_DATE:
 *                           type: string
 *                           format: date-time
 *                         TOTAL_AMOUNT:
 *                           type: number
 *                         USE_SCORE:
 *                           type: integer
 *                         ADD_SCORE:
 *                           type: integer
 *                         PAYMENT_METHOD:
 *                           type: string
 *                         STATUS:
 *                           type: string
 *                         customer_name:
 *                           type: string
 *                         customer_email:
 *                           type: string
 *                         customer_phone:
 *                           type: string
 *                     movie:
 *                       type: object
 *                       properties:
 *                         MOVIE_ID:
 *                           type: string
 *                         MOVIE_NAME_ENGLISH:
 *                           type: string
 *                         DIRECTOR:
 *                           type: string
 *                         ACTOR:
 *                           type: string
 *                         DURATION:
 *                           type: integer
 *                         AGE_RATING:
 *                           type: string
 *                         POSTER_URL:
 *                           type: string
 *                         VERSION_NAME:
 *                           type: string
 *                         COMPANY_NAME:
 *                           type: string
 *                     showtime:
 *                       type: object
 *                       properties:
 *                         MOVIE_SHOWTIME_ID:
 *                           type: integer
 *                         START_TIME:
 *                           type: string
 *                           format: date-time
 *                         END_TIME:
 *                           type: string
 *                           format: date-time
 *                         ROOM_NAME:
 *                           type: string
 *                         ROOM_TYPE:
 *                           type: string
 *                     seats:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           SEAT_ID:
 *                             type: integer
 *                           SEAT_CODE:
 *                             type: string
 *                           SEAT_TYPE_NAME:
 *                             type: string
 *                           PRICE:
 *                             type: number
 *                     food_drinks:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           FOOD_DRINK_ID:
 *                             type: integer
 *                           FOOD_DRINK_NAME:
 *                             type: string
 *                           QUANTITY:
 *                             type: integer
 *                           PRICE:
 *                             type: number
 *                           TOTAL_PRICE:
 *                             type: number
 *                           IMAGE_URL:
 *                             type: string
 *                     promotion:
 *                       type: object
 *                       nullable: true
 *                       properties:
 *                         PROMOTION_NAME:
 *                           type: string
 *                         DISCOUNT_AMOUNT:
 *                           type: number
 *                     genres:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           GENRES_NAME:
 *                             type: string
 *                     summary:
 *                       type: object
 *                       properties:
 *                         total_seat_price:
 *                           type: number
 *                         total_food_drink_price:
 *                           type: number
 *                         subtotal:
 *                           type: number
 *                         discount_amount:
 *                           type: number
 *                         score_used:
 *                           type: integer
 *                         score_earned:
 *                           type: integer
 *                         final_amount:
 *                           type: number
 *                         total_seats:
 *                           type: integer
 *                         total_food_drink_items:
 *                           type: integer
 *       400:
 *         description: Invoice not found or invalid invoice ID
 *       401:
 *         description: Unauthorized
 */
router.get("/:invoiceId/details", invoiceController.getInvoiceDetails);

/**
 * @swagger
 * /api/invoices:
 *   get:
 *     summary: Get all invoices
 *     description: Retrieve a paginated list of all invoices in the system. Requires admin privileges.
 *     tags: [Invoice]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *         description: Page number for pagination.
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 10 }
 *         description: Number of invoices per page.
 *     responses:
 *       200:
 *         description: A list of invoices.
 *       401:
 *         description: Unauthorized.
 *       403:
 *         description: Forbidden.
 */
// Đặt route này trước route GET /:invoiceId/details để tránh xung đột
router.get("/", invoiceController.getAllInvoices);

/**
 * @swagger
 * /api/invoices/user/{account_id}:
 *   get:
 *     summary: Get all invoices for a specific user account
 *     description: Retrieve a paginated list of all invoices belonging to a specific user.
 *     tags: [Invoice]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: account_id
 *         required: true
 *         schema: { type: string, format: uuid }
 *         description: The ID of the account to retrieve invoices for.
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *         description: Page number for pagination.
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 10 }
 *         description: Number of invoices per page.
 *     responses:
 *       200:
 *         description: A list of invoices for the specified user.
 *       401:
 *         description: Unauthorized.
 */
router.get("/user/:account_id", invoiceController.getInvoicesByAccountId);

module.exports = router;

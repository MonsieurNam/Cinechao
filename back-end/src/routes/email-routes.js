const express = require("express");
const router = express.Router();
const emailController = require("../controllers/email-controller");

/**
 * @swagger
 * /api/email/payment-url/{invoiceId}:
 *   post:
 *     summary: Send payment URL email to customer
 *     tags:
 *       - Email
 *     parameters:
 *       - in: path
 *         name: invoiceId
 *         required: true
 *         schema:
 *           type: string
 *         description: Invoice ID
 *     responses:
 *       200:
 *         description: Email sent successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *                   properties:
 *                     invoiceId:
 *                       type: string
 *                     customerEmail:
 *                       type: string
 *                     messageId:
 *                       type: string
 *       400:
 *         description: Bad request (expired, not pending, etc.)
 *       404:
 *         description: Invoice not found
 *       500:
 *         description: Server error
 */

/**
 * @swagger
 * /api/email/payment-url/check/{invoiceId}:
 *   get:
 *     summary: Check if payment email can be sent
 *     tags:
 *       - Email
 *     parameters:
 *       - in: path
 *         name: invoiceId
 *         required: true
 *         schema:
 *           type: string
 *         description: Invoice ID
 *     responses:
 *       200:
 *         description: Eligibility result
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
 *                     canSendEmail:
 *                       type: boolean
 *                     isExpired:
 *                       type: boolean
 *                     hasPaymentUrl:
 *                       type: boolean
 *                     isPending:
 *                       type: boolean
 *                     timeRemaining:
 *                       type: number
 *                     createdAt:
 *                       type: string
 *       404:
 *         description: Invoice not found
 *       500:
 *         description: Server error
 */

/**
 * @swagger
 * /api/email/ticket-details/{invoiceId}:
 *   post:
 *     summary: Send ticket details email to customer (for paid invoices)
 *     tags:
 *       - Email
 *     parameters:
 *       - in: path
 *         name: invoiceId
 *         required: true
 *         schema:
 *           type: string
 *         description: Invoice ID
 *     responses:
 *       200:
 *         description: Ticket details email sent successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *                   properties:
 *                     invoiceId:
 *                       type: string
 *                     customerEmail:
 *                       type: string
 *                     messageId:
 *                       type: string
 *       400:
 *         description: Bad request (not paid invoice)
 *       404:
 *         description: Invoice not found
 *       500:
 *         description: Server error
 */

router.post("/payment-url/:invoiceId", emailController.sendPaymentUrlEmail);
router.post("/ticket-details/:invoiceId", emailController.sendTicketDetailsEmail);
router.get(
  "/payment-url/check/:invoiceId",
  emailController.checkPaymentEmailEligibility
);

module.exports = router;

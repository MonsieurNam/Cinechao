const emailService = require("../services/email-service");
const invoiceService = require("../services/invoice-service");
const moment = require("moment-timezone");

/**
 * Send payment URL email to customer
 * @param {Object} req - Request object
 * @param {Object} res - Response object
 * @param {Function} next - Next function
 */
const sendPaymentUrlEmail = async (req, res, next) => {
  try {
    const { invoiceId } = req.params;

    // Get detailed invoice information
    const invoiceDetails = await invoiceService.getInvoiceDetails(invoiceId);

    if (!invoiceDetails) {
      return res.status(404).json({
        success: false,
        message: "Invoice not found",
      });
    }

    const { invoice, movie, showtime } = invoiceDetails;

    // Check invoice status
    if (invoice.STATUS !== "pending") {
      return res.status(400).json({
        success: false,
        message: "Email can only be sent for pending payment invoices",
      });
    }

    // Check invoice creation time (15 minutes)
    const createdAt = moment(invoice.CREATED_AT);
    const now = moment();
    const timeDiff = now.diff(createdAt, "minutes");

    if (timeDiff > 15) {
      return res.status(400).json({
        success: false,
        message: "Payment link has expired (over 15 minutes)",
      });
    }

    // Check if payment URL exists
    if (!invoice.PAYMENT_URL) {
      return res.status(400).json({
        success: false,
        message: "Payment URL not found for this invoice",
      });
    }

    // Format showtime information
    const showtimeInfo = `${moment(showtime.START_TIME).format(
      "DD/MM/YYYY HH:mm"
    )} - ${showtime.ROOM_NAME} (${showtime.ROOM_TYPE})`;

    // Send email
    const emailResult = await emailService.sendPaymentUrlEmail(
      invoice.customer_email,
      invoice.customer_name,
      invoice.PAYMENT_URL,
      invoice.INVOICE_ID,
      invoice.TOTAL_AMOUNT,
      movie.MOVIE_NAME_ENGLISH,
      showtimeInfo
    );

    if (emailResult.success) {
      res.status(200).json({
        success: true,
        message: "Email sent successfully",
        data: {
          invoiceId: invoice.INVOICE_ID,
          customerEmail: invoice.customer_email,
          messageId: emailResult.messageId,
        },
      });
    } else {
      res.status(500).json({
        success: false,
        message: "Unable to send email",
        error: emailResult.error,
      });
    }
  } catch (error) {
    console.error("Error in sendPaymentUrlEmail:", error);
    next(error);
  }
};

/**
 * Check if payment email can be sent
 * @param {Object} req - Request object
 * @param {Object} res - Response object
 * @param {Function} next - Next function
 */
const checkPaymentEmailEligibility = async (req, res, next) => {
  try {
    const { invoiceId } = req.params;

    // Get invoice information
    const invoice = await invoiceService.getInvoiceById(invoiceId);

    if (!invoice) {
      return res.status(404).json({
        success: false,
        message: "Invoice not found",
      });
    }

    // Check conditions
    const createdAt = moment(invoice.CREATED_AT);
    const now = moment();
    const timeDiff = now.diff(createdAt, "minutes");
    const isExpired = timeDiff > 15;
    const hasPaymentUrl = !!invoice.PAYMENT_URL;
    const isPending = invoice.STATUS === "pending";

    res.status(200).json({
      success: true,
      data: {
        canSendEmail: isPending && hasPaymentUrl && !isExpired,
        isExpired,
        hasPaymentUrl,
        isPending,
        timeRemaining: Math.max(0, 15 - timeDiff), // Time remaining (minutes)
        createdAt: invoice.CREATED_AT,
      },
    });
  } catch (error) {
    console.error("Error in checkPaymentEmailEligibility:", error);
    next(error);
  }
};

/**
 * Send ticket details email to customer (for paid invoices)
 * @param {Object} req - Request object
 * @param {Object} res - Response object
 * @param {Function} next - Next function
 */
const sendTicketDetailsEmail = async (req, res, next) => {
  try {
    const { invoiceId } = req.params;

    // Get detailed invoice information
    const invoiceDetails = await invoiceService.getInvoiceDetails(invoiceId);

    if (!invoiceDetails) {
      return res.status(404).json({
        success: false,
        message: "Invoice not found",
      });
    }

    const { invoice } = invoiceDetails;

    // Check invoice status - only allow for paid invoices
    if (invoice.STATUS !== "paid") {
      return res.status(400).json({
        success: false,
        message: "Ticket details email can only be sent for paid invoices",
      });
    }

    // Send email
    const emailResult = await emailService.sendTicketDetailsEmail(
      invoice.customer_email,
      invoice.customer_name,
      invoice.INVOICE_ID,
      invoiceDetails
    );

    if (emailResult.success) {
      res.status(200).json({
        success: true,
        message: "Ticket details email sent successfully",
        data: {
          invoiceId: invoice.INVOICE_ID,
          customerEmail: invoice.customer_email,
          messageId: emailResult.messageId,
        },
      });
    } else {
      res.status(500).json({
        success: false,
        message: "Unable to send ticket details email",
        error: emailResult.error,
      });
    }
  } catch (error) {
    console.error("Error in sendTicketDetailsEmail:", error);
    next(error);
  }
};

module.exports = {
  sendPaymentUrlEmail,
  checkPaymentEmailEligibility,
  sendTicketDetailsEmail,
};

const nodemailer = require("nodemailer");
require("dotenv").config();

// Create transporter for email using .env variables
let transporter;
try {
  transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASSWORD,
    },
  });
  console.log("✅ Email transporter created successfully");
} catch (error) {
  console.error("❌ Error creating email transporter:", error);
  transporter = null;
}

/**
 * Send payment URL email to customer
 * @param {string} customerEmail - Customer's email
 * @param {string} customerName - Customer's name
 * @param {string} paymentUrl - VNPay payment URL
 * @param {string} invoiceId - Invoice ID
 * @param {number} totalAmount - Total amount to pay
 * @param {string} movieName - Movie name
 * @param {string} showtime - Showtime information
 * @returns {Promise<Object>} Email sending result
 */
const sendPaymentUrlEmail = async (
  customerEmail,
  customerName,
  paymentUrl,
  invoiceId,
  totalAmount,
  movieName,
  showtime
) => {
  try {
    if (!transporter) {
      return {
        success: false,
        message: "Email service not configured",
        error: "Email transporter not available",
      };
    }
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: customerEmail,
      subject: `🔗 Continue payment for movie ticket - ${movieName}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9f9f9;">
          <div style="background-color: #ffffff; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
            <div style="text-align: center; margin-bottom: 30px;">
              <h1 style="color: #e74c3c; margin: 0; font-size: 24px;">🎬 CineChao</h1>
              <p style="color: #666; margin: 10px 0 0 0;">Continue payment for movie ticket</p>
            </div>
            
            <div style="background-color: #fff3cd; border: 1px solid #ffeaa7; border-radius: 8px; padding: 15px; margin-bottom: 25px;">
              <p style="margin: 0; color: #856404; font-weight: bold;">
                ⏰ Note: This payment link is valid for 15 minutes
              </p>
            </div>
            
            <div style="margin-bottom: 25px;">
              <h2 style="color: #2c3e50; margin: 0 0 15px 0; font-size: 18px;">Booking Information</h2>
              <div style="background-color: #f8f9fa; padding: 15px; border-radius: 8px;">
                <p style="margin: 5px 0;"><strong>Invoice ID:</strong> ${invoiceId}</p>
                <p style="margin: 5px 0;"><strong>Movie:</strong> ${movieName}</p>
                <p style="margin: 5px 0;"><strong>Showtime:</strong> ${showtime}</p>
                <p style="margin: 5px 0;"><strong>Total Amount:</strong> $${totalAmount}</p>
              </div>
            </div>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${paymentUrl}" 
                 style="background-color: #e74c3c; color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block; font-size: 16px;">
                💳 Continue Payment
              </a>
            </div>
            
            <div style="background-color: #e8f5e8; border: 1px solid #c3e6c3; border-radius: 8px; padding: 15px; margin-top: 25px;">
              <h3 style="color: #155724; margin: 0 0 10px 0; font-size: 16px;">📋 Payment Instructions</h3>
              <ol style="color: #155724; margin: 0; padding-left: 20px;">
                <li>Click the "Continue Payment" button above</li>
                <li>You will be redirected to VNPay payment page</li>
                <li>Select your preferred payment method</li>
                <li>Complete payment following the instructions</li>
                <li>Return to the website to see the result</li>
              </ol>
            </div>
            
            <div style="margin-top: 25px; padding-top: 20px; border-top: 1px solid #eee; text-align: center;">
              <p style="color: #666; margin: 0; font-size: 14px;">
                If you encounter any issues, please contact customer support
              </p>
              <p style="color: #666; margin: 5px 0 0 0; font-size: 14px;">
                Email: support@cinechao.com | Hotline: 1900-xxxx
              </p>
            </div>
          </div>
        </div>
      `,
    };

    const result = await transporter.sendMail(mailOptions);
    return {
      success: true,
      message: "Email sent successfully",
      messageId: result.messageId,
    };
  } catch (error) {
    console.error("Error sending payment URL email:", error);
    return {
      success: false,
      message: "Cannot send email",
      error: error.message,
    };
  }
};

/**
 * Send ticket details email to customer (for paid invoices)
 * @param {string} customerEmail - Customer's email
 * @param {string} customerName - Customer's name
 * @param {string} invoiceId - Invoice ID
 * @param {Object} invoiceDetails - Complete invoice details
 * @returns {Promise<Object>} Email sending result
 */
const sendTicketDetailsEmail = async (
  customerEmail,
  customerName,
  invoiceId,
  invoiceDetails
) => {
  try {
    if (!transporter) {
      return {
        success: false,
        message: "Email service not configured",
        error: "Email transporter not available",
      };
    }

    const { invoice, movie, showtime, seats, food_drinks, promotion } =
      invoiceDetails;

    // Format showtime information
    const showtimeInfo = `${showtime.START_TIME} - ${showtime.ROOM_NAME} (${showtime.ROOM_TYPE})`;

    // Format seats information
    const seatsInfo = seats
      .map(
        (seat) => `${seat.SEAT_CODE} (${seat.SEAT_TYPE_NAME}) - $${seat.PRICE}`
      )
      .join(", ");

    // Format food/drinks information
    const foodDrinksInfo =
      food_drinks.length > 0
        ? food_drinks
            .map(
              (item) =>
                `${item.FOOD_DRINK_NAME} x${item.QUANTITY} - $${item.TOTAL_PRICE}`
            )
            .join(", ")
        : "None";

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: customerEmail,
      subject: `🎬 Your Movie Ticket - ${movie.MOVIE_NAME_ENGLISH}`,
      html: `
        <!DOCTYPE html>
        <html lang="en">
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Movie Ticket - ${movie.MOVIE_NAME_ENGLISH}</title>
          <style>
            * {
              margin: 0;
              padding: 0;
              box-sizing: border-box;
            }
            
            body {
              font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
              line-height: 1.6;
              color: #333;
              background-color: #f8f9fa;
            }
            
            .container {
              max-width: 600px;
              margin: 0 auto;
              background-color: #ffffff;
              border-radius: 16px;
              overflow: hidden;
              box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
            }
            
            .header {
              background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
              color: white;
              padding: 40px 30px;
              text-align: center;
            }
            
            .logo {
              font-size: 28px;
              font-weight: bold;
              margin-bottom: 10px;
            }
            
            .subtitle {
              font-size: 16px;
              opacity: 0.9;
            }
            
            .success-banner {
              background: linear-gradient(135deg, #10b981 0%, #059669 100%);
              color: white;
              padding: 20px;
              text-align: center;
              font-weight: bold;
              font-size: 18px;
              border-radius: 12px;
              margin: 30px;
              box-shadow: 0 4px 15px rgba(16, 185, 129, 0.3);
            }
            
            .content {
              padding: 30px;
            }
            
            .section {
              margin-bottom: 30px;
            }
            
            .section-title {
              font-size: 20px;
              font-weight: bold;
              color: #1f2937;
              margin-bottom: 20px;
              display: flex;
              align-items: center;
              gap: 10px;
            }
            
            .section-title::before {
              content: '';
              width: 4px;
              height: 20px;
              background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
              border-radius: 2px;
            }
            
            .info-card {
              background: #f8f9fa;
              border-radius: 12px;
              padding: 25px;
              border-left: 4px solid #667eea;
            }
            
            .info-row {
              display: flex;
              justify-content: space-between;
              align-items: center;
              padding: 12px 0;
              border-bottom: 1px solid #e5e7eb;
            }
            
            .info-row:last-child {
              border-bottom: none;
            }
            
            .info-label {
              font-weight: 600;
              color: #374151;
              min-width: 120px;
            }
            
            .info-value {
              color: #1f2937;
              text-align: right;
              flex: 1;
              margin-left: 20px;
            }
            
            .important-info {
              background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
              border: 1px solid #f59e0b;
              border-radius: 12px;
              padding: 25px;
              margin-top: 30px;
            }
            
            .important-title {
              font-size: 18px;
              font-weight: bold;
              color: #92400e;
              margin-bottom: 15px;
              display: flex;
              align-items: center;
              gap: 8px;
            }
            
            .important-list {
              list-style: none;
            }
            
            .important-list li {
              padding: 8px 0;
              color: #92400e;
              position: relative;
              padding-left: 25px;
            }
            
            .important-list li::before {
              content: '✓';
              position: absolute;
              left: 0;
              color: #f59e0b;
              font-weight: bold;
            }
            
            .footer {
              background: #f8f9fa;
              padding: 30px;
              text-align: center;
              border-top: 1px solid #e5e7eb;
            }
            
            .footer-text {
              color: #6b7280;
              font-size: 14px;
              margin-bottom: 10px;
            }
            
            .contact-info {
              color: #9ca3af;
              font-size: 12px;
            }
            
            .highlight {
              background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
              color: white;
              padding: 4px 12px;
              border-radius: 20px;
              font-size: 12px;
              font-weight: bold;
              display: inline-block;
              margin-left: 8px;
            }
            
            @media (max-width: 600px) {
              .container {
                margin: 10px;
                border-radius: 12px;
              }
              
              .header {
                padding: 30px 20px;
              }
              
              .content {
                padding: 20px;
              }
              
              .info-row {
                flex-direction: column;
                align-items: flex-start;
                gap: 5px;
              }
              
              .info-value {
                text-align: left;
                margin-left: 0;
              }
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <div class="logo">🎬 CineChao</div>
              <div class="subtitle">Your movie ticket details</div>
            </div>
            
            <div class="success-banner">
              ✅ Payment Successful! Your tickets are confirmed.
            </div>
            
            <div class="content">
              <div class="section">
                <div class="section-title">Booking Information</div>
                <div class="info-card">
                  <div class="info-row">
                    <span class="info-label">Invoice ID:</span>
                    <span class="info-value">${invoiceId}</span>
                  </div>
                  <div class="info-row">
                    <span class="info-label">Movie:</span>
                    <span class="info-value">${movie.MOVIE_NAME_ENGLISH}</span>
                  </div>
                  <div class="info-row">
                    <span class="info-label">Showtime:</span>
                    <span class="info-value">${showtimeInfo}</span>
                  </div>
                  <div class="info-row">
                    <span class="info-label">Seats:</span>
                    <span class="info-value">${seatsInfo}</span>
                  </div>
                  <div class="info-row">
                    <span class="info-label">Food & Drinks:</span>
                    <span class="info-value">${foodDrinksInfo}</span>
                  </div>
                  <div class="info-row">
                    <span class="info-label">Total Amount:</span>
                    <span class="info-value"><strong>$${invoice.TOTAL_AMOUNT}</strong></span>
                  </div>
                  <div class="info-row">
                    <span class="info-label">Booking Date:</span>
                    <span class="info-value">${invoice.BOOKING_DATE}</span>
                  </div>
                </div>
              </div>
              
              <div class="important-info">
                <div class="important-title">
                  📋 Important Information
                </div>
                <ul class="important-list">
                  <li>Please arrive at least 15 minutes before the showtime</li>
                  <li>Bring valid ID for verification</li>
                  <li>Tickets are non-refundable</li>
                  <li>Please silence your phone during the movie</li>
                  <li>Show this email or invoice ID at the cinema</li>
                </ul>
              </div>
            </div>
            
            <div class="footer">
              <div class="footer-text">
                Thank you for choosing CineChao! Enjoy your movie.
              </div>
              <div class="contact-info">
                Email: support@cinechao.com | Hotline: 1900-xxxx
              </div>
            </div>
          </div>
        </body>
        </html>
      `,
    };

    const result = await transporter.sendMail(mailOptions);
    return {
      success: true,
      message: "Ticket details email sent successfully",
      messageId: result.messageId,
    };
  } catch (error) {
    console.error("Error sending ticket details email:", error);
    return {
      success: false,
      message: "Cannot send ticket details email",
      error: error.message,
    };
  }
};

module.exports = {
  sendPaymentUrlEmail,
  sendTicketDetailsEmail,
};

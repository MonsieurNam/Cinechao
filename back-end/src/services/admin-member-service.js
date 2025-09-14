// Giả sử file này là src/services/member-service.js

const { Account, Invoice, ScoreLog } = require("../models");
const { Op } = require("sequelize");
const { formatVNDateTimeForClient } = require("../utils/vnDateTime-v02");

const getAllMembers = async () => {
  // Lấy tất cả account có role là member (giả sử role_id = 3 là member, cần chỉnh lại nếu khác)
  const members = await Account.findAll({
    where: { role_id: 3 },
    attributes: [
      "account_id",
      "full_name",
      "email",
      "phone_number",
      "created_at",
      "status",
      "avatar_url", // Thêm avatar_url vào attributes
    ],
    raw: true,
  });
  // Lấy tổng số booking (invoice) cho từng account chỉ với status là 'paid'
  const invoiceCounts = await Invoice.findAll({
    attributes: [
      "ACCOUNT_ID",
      [
        Invoice.sequelize.fn("COUNT", Invoice.sequelize.col("INVOICE_ID")),
        "booking_count",
      ],
    ],
    where: { STATUS: "paid" }, // chỉ tính booking đã thanh toán
    group: ["ACCOUNT_ID"],
    raw: true,
  });

  const invoiceMap = {};
  invoiceCounts.forEach((i) => {
    invoiceMap[i.ACCOUNT_ID] = parseInt(i.booking_count);
  });

  // [BƯỚC 2]: Áp dụng format thời gian vào kết quả cuối cùng
  return members.map((m) => ({
    account_id: m.account_id,
    name: m.full_name,
    email: m.email,
    phone: m.phone_number,
    created_at: formatVNDateTimeForClient(m.created_at),
    status: m.status === 1 ? "Active" : "Inactive",
    booking: invoiceMap[m.account_id] || 0,
    avatar_url: m.avatar_url || null,
  }));
};

const getMemberDetails = async (accountId) => {
  const member = await Account.findByPk(accountId, {
    attributes: [
      "account_id",
      "full_name",
      "email",
      "phone_number",
      "created_at",
      "status",
      "avatar_url", // Thêm avatar_url vào attributes
    ],
    raw: true,
  });
  if (!member) throw new Error("Member not found");

  // Tổng score
  const score = await ScoreLog.sum("score", {
    where: { account_id: accountId },
  });
  // Tổng booking và tổng tiền chỉ với status là 'paid'
  const bookingCount = await Invoice.count({
    where: { ACCOUNT_ID: accountId, STATUS: "paid" },
  });
  const totalAmount = await Invoice.sum("TOTAL_AMOUNT", {
    where: { ACCOUNT_ID: accountId, STATUS: "paid" },
  });

  // [BƯỚC 2]: Áp dụng format thời gian vào kết quả cuối cùng
  return {
    ...member,
    created_at: formatVNDateTimeForClient(member.created_at),
    status: member.status === 1 ? "Active" : "Inactive",
    score: score || 0,
    total_amount: totalAmount || 0,
    avatar_url: member.avatar_url || null,
    booking: bookingCount || 0,
  };
};

module.exports = {
  getAllMembers,
  getMemberDetails,
};

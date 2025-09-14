const {
  Account,
  Role,
  Invoice,
  InvoiceTicket,
  Movie,
  MovieShowtime,
  Seat,
  ScoreLog,
} = require("../models");
const { ApiError } = require("../utils/ApiError");
const { Op } = require("sequelize");
const { formatDateTimeForClient } = require("../utils/dateTimeUtils");
const bcrypt = require("bcryptjs");

const getUserById = async (userId) => {
  const user = await Account.findByPk(userId, {
    attributes: {
      exclude: ["password_hash", "role_id"], // Exclude sensitive and redundant info
    },
    include: [
      {
        model: Role,
        as: "role",
        attributes: ["role_name"], // Only get the role name
      },
    ],
  });

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  // Flatten the response and format dates
  const plainUser = user.get({ plain: true });
  plainUser.role_name = plainUser.role?.role_name;
  plainUser.created_at = formatDateTimeForClient(plainUser.created_at);
  delete plainUser.role;

  return plainUser;
};

const updateUser = async (userId, updateData) => {
  const user = await Account.findByPk(userId);
  if (!user) {
    throw new ApiError(404, "User not found");
  }

  // If email is being updated, check for uniqueness
  if (updateData.email && updateData.email !== user.email) {
    const existingEmail = await Account.findOne({
      where: {
        email: updateData.email,
        account_id: { [Op.ne]: userId }, // Check other users
      },
    });
    if (existingEmail) {
      throw new ApiError(400, "Email is already in use by another account.");
    }
  }

  await user.update(updateData);

  // Return the updated user with consistent formatting
  return getUserById(userId);
};

const getUserInvoices = async (userId, options) => {
  const page = parseInt(options.page, 10) || 1;
  const limit = parseInt(options.limit, 10) || 10;
  const offset = (page - 1) * limit;

  const { count, rows: invoices } = await Invoice.findAndCountAll({
    where: { account_id: userId },
    include: [
      {
        model: InvoiceTicket,
        as: "invoice_tickets",
        attributes: ["price", "status"],
        include: [
          {
            model: Movie,
            as: "movie",
            attributes: ["movie_name_english"],
          },
          {
            model: MovieShowtime,
            as: "movie_showtime",
            attributes: ["start_time"],
          },
          {
            model: Seat,
            as: "seat",
            attributes: ["seat_code"],
          },
        ],
      },
    ],
    order: [["booking_date", "DESC"]],
    limit,
    offset,
    distinct: true,
  });

  const formattedData = invoices
    .map((invoice) => {
      if (!invoice.invoice_tickets || invoice.invoice_tickets.length === 0) {
        return null; // Or handle as an error/empty case
      }
      const firstTicket = invoice.invoice_tickets[0];
      const seats = invoice.invoice_tickets.map(
        (ticket) => ticket.seat.seat_code
      );

      return {
        invoice_id: invoice.invoice_id,
        movie_name: firstTicket.movie.movie_name_english,
        showtime: formatDateTimeForClient(
          firstTicket.movie_showtime.start_time
        ),
        seats: seats,
        payment_method: invoice.payment_method,
        total_price: invoice.total_amount,
        booking_date: formatDateTimeForClient(invoice.booking_date),
      };
    })
    .filter(Boolean); // Remove nulls if any

  const totalPages = Math.ceil(count / limit);

  return {
    data: formattedData,
    pagination: {
      total_items: count,
      total_pages: totalPages,
      current_page: page,
      limit,
    },
  };
};

const getPointHistory = async (userId, options) => {
  const page = parseInt(options.page, 10) || 1;
  const limit = parseInt(options.limit, 10) || 10;
  const offset = (page - 1) * limit;

  const { count, rows } = await ScoreLog.findAndCountAll({
    where: { account_id: userId },
    attributes: ["score_id", "action_type", "score", "timestamp", "invoice_id"],
    order: [["timestamp", "DESC"]],
    limit,
    offset,
  });

  const formattedData = rows.map((log) => ({
    ...log.get({ plain: true }),
    timestamp: formatDateTimeForClient(log.timestamp),
  }));

  const totalPages = Math.ceil(count / limit);

  return {
    data: formattedData,
    pagination: {
      total_items: count,
      total_pages: totalPages,
      current_page: page,
      limit,
    },
  };
};

const getMembers = async (options, filters) => {
  const page = options.page ? parseInt(options.page, 10) : null;
  const limit = options.limit ? parseInt(options.limit, 10) : null;
  const offset = page && limit ? (page - 1) * limit : null;

  const memberRole = await Role.findOne({ where: { role_name: "Member" } });
  if (!memberRole) {
    throw new ApiError(500, "Member role not found in system.");
  }

  const whereClause = { role_id: memberRole.role_id };
  if (filters.username) {
    whereClause.username = { [Op.like]: `%${filters.username}%` };
  }
  if (filters.email) {
    whereClause.email = { [Op.like]: `%${filters.email}%` };
  }
  if (filters.status !== undefined && filters.status !== null) {
    whereClause.status = filters.status;
  }

  const queryOptions = {
    where: whereClause,
    attributes: { exclude: ["password_hash", "role_id"] },
    order: [["created_at", "DESC"]],
  };

  if (limit !== null && offset !== null) {
    queryOptions.limit = limit;
    queryOptions.offset = offset;
  }

  const { count, rows } = await Account.findAndCountAll(queryOptions);

  const formattedData = rows.map((account) => ({
    ...account.get({ plain: true }),
    created_at: formatDateTimeForClient(account.created_at),
  }));

  const totalPages = limit ? Math.ceil(count / limit) : 1;

  return {
    data: formattedData,
    pagination: {
      total_items: count,
      total_pages: totalPages,
      current_page: page || 1,
      limit: limit || count,
    },
  };
};

const getEmployees = async (options, filters) => {
  const page = options.page ? parseInt(options.page, 10) : null;
  const limit = options.limit ? parseInt(options.limit, 10) : null;
  const offset = page && limit ? (page - 1) * limit : null;

  const employeeRole = await Role.findOne({ where: { role_name: "Employee" } });
  if (!employeeRole) {
    throw new ApiError(500, "Employee role not found in system.");
  }

  const whereClause = { role_id: employeeRole.role_id };
  if (filters.username) {
    whereClause.username = { [Op.like]: `%${filters.username}%` };
  }
  if (filters.email) {
    whereClause.email = { [Op.like]: `%${filters.email}%` };
  }
  if (filters.status !== undefined && filters.status !== null) {
    whereClause.status = filters.status;
  }

  const queryOptions = {
    where: whereClause,
    attributes: { exclude: ["password_hash", "role_id"] },
    order: [["created_at", "DESC"]],
  };

  if (limit !== null && offset !== null) {
    queryOptions.limit = limit;
    queryOptions.offset = offset;
  }

  const { count, rows } = await Account.findAndCountAll(queryOptions);

  const formattedData = rows.map((account) => ({
    ...account.get({ plain: true }),
    created_at: formatDateTimeForClient(account.created_at),
  }));

  const totalPages = limit ? Math.ceil(count / limit) : 1;

  return {
    data: formattedData,
    pagination: {
      total_items: count,
      total_pages: totalPages,
      current_page: page || 1,
      limit: limit || count,
    },
  };
};

/**
 * Tạo tài khoản employee (chỉ cần username, password)
 */
const createEmployeeAccount = async ({ username, password }) => {
  // Kiểm tra username đã tồn tại chưa
  const existing = await Account.findOne({ where: { username } });
  if (existing) {
    throw new ApiError(400, "Username đã tồn tại.");
  }

  // Lấy role_id của Employee
  const employeeRole = await Role.findOne({ where: { role_name: "Employee" } });
  if (!employeeRole) {
    throw new ApiError(500, "Không tìm thấy role Employee trong hệ thống.");
  }

  // Hash password
  const password_hash = await bcrypt.hash(password, 10);

  // Tạo account mới
  const account = await Account.create({
    username,
    password_hash,
    email: `${username}@auto.local`, // Tạo email giả lập
    full_name: username, // Tạm thời dùng username làm tên
    role_id: employeeRole.role_id,
    status: 1,
  });

  // Trả về thông tin account (ẩn password)
  const plain = account.get({ plain: true });
  delete plain.password_hash;
  return plain;
};

module.exports = {
  getUserById,
  updateUser,
  getUserInvoices,
  getPointHistory,
  getMembers,
  getEmployees,
  createEmployeeAccount,
};

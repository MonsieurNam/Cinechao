const swaggerJsdoc = require("swagger-jsdoc");
const environment = require("./environment");

const swaggerOptions = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: environment.SWAGGER_TITLE,
      version: environment.SWAGGER_VERSION,
      description: environment.SWAGGER_DESCRIPTION,
    },
    servers: [
      {
        url: environment.API_BASE_URL,
        description: "Development server",
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
      schemas: {
        Showtime: {
          type: "object",
          properties: {
            movieShowtimeId: {
              type: "integer",
              description: "ID của suất chiếu",
              example: 1,
            },
            movieId: {
              type: "string",
              format: "uuid",
              description: "ID của phim",
              example: "a1b2c3d4-e5f6-7890-1234-567890abcdef",
            },
            cinemaRoomId: {
              type: "integer",
              description: "ID của phòng chiếu",
              example: 101,
            },
            startTime: {
              type: "string",
              format: "date-time",
              description: "Thời gian bắt đầu",
              example: "2024-10-26T19:00:00Z",
            },
            endTime: {
              type: "string",
              format: "date-time",
              description: "Thời gian kết thúc",
              example: "2024-10-26T21:15:00Z",
            },
            movie: {
              type: "object",
              properties: {
                movieNameEnglish: { type: "string", example: "Dune: Part Two" },
                posterUrl: {
                  type: "string",
                  format: "uri",
                  example: "http://example.com/poster.jpg",
                },
              },
            },
            cinemaRoom: {
              type: "object",
              properties: {
                cinemaRoomName: { type: "string", example: "Phòng chiếu 01" },
              },
            },
          },
        },
        ShowtimeInput: {
          type: "object",
          properties: {
            movieId: {
              type: "string",
              format: "uuid",
              description: "ID của phim (bắt buộc khi tạo)",
              example: "a1b2c3d4-e5f6-7890-1234-567890abcdef",
            },
            cinemaRoomId: {
              type: "integer",
              description: "ID của phòng chiếu (bắt buộc khi tạo)",
              example: 101,
            },
            startTime: {
              type: "string",
              format: "date-time",
              description: "Thời gian bắt đầu (bắt buộc khi tạo)",
              example: "2024-10-26T19:00:00Z",
            },
            endTime: {
              type: "string",
              format: "date-time",
              description: "Thời gian kết thúc (bắt buộc khi tạo)",
              example: "2024-10-26T21:15:00Z",
            },
          },
          required: ["movieId", "cinemaRoomId", "startTime", "endTime"],
        },
        LoginRequest: {
          type: "object",
          required: ["username", "password"],
          properties: {
            username: {
              type: "string",
              description: "Username của người dùng",
              example: "user123",
            },
            password: {
              type: "string",
              description: "Mật khẩu",
              example: "password123",
            },
          },
        },
        RegisterRequest: {
          type: "object",
          required: [
            "username",
            "password",
            "confirmPassword",
            "fullName",
            "email",
          ],
          properties: {
            username: {
              type: "string",
              description: "Username (3-50 ký tự, chỉ chữ cái và số)",
              example: "user123",
            },
            password: {
              type: "string",
              description: "Mật khẩu (6-50 ký tự)",
              example: "password123",
            },
            confirmPassword: {
              type: "string",
              description: "Xác nhận mật khẩu",
              example: "password123",
            },
            fullName: {
              type: "string",
              description: "Họ tên đầy đủ",
              example: "Nguyễn Văn A",
            },
            email: {
              type: "string",
              format: "email",
              description: "Địa chỉ email",
              example: "user@example.com",
            },
            phoneNumber: {
              type: "string",
              description: "Số điện thoại (10-11 số)",
              example: "0123456789",
            },
            address: {
              type: "string",
              description: "Địa chỉ",
              example: "123 Đường ABC, Quận 1, TP.HCM",
            },
          },
        },
        ForgotPasswordRequest: {
          type: "object",
          required: ["email"],
          properties: {
            email: {
              type: "string",
              format: "email",
              description: "Địa chỉ email",
              example: "user@example.com",
            },
          },
        },
        ResetPasswordRequest: {
          type: "object",
          required: ["email", "otp", "newPassword", "confirmPassword"],
          properties: {
            email: {
              type: "string",
              format: "email",
              description: "Địa chỉ email",
              example: "user@example.com",
            },
            otp: {
              type: "string",
              description: "Mã OTP 6 số",
              example: "123456",
            },
            newPassword: {
              type: "string",
              description: "Mật khẩu mới",
              example: "newpassword123",
            },
            confirmPassword: {
              type: "string",
              description: "Xác nhận mật khẩu mới",
              example: "newpassword123",
            },
          },
        },
        AuthResponse: {
          type: "object",
          properties: {
            success: {
              type: "boolean",
              example: true,
            },
            message: {
              type: "string",
              example: "Đăng nhập thành công!",
            },
            data: {
              type: "object",
              properties: {
                user: {
                  type: "object",
                  properties: {
                    id: {
                      type: "string",
                      format: "uuid",
                      example: "a1b2c3d4-e5f6-7890-1234-567890abcdef",
                    },
                    username: {
                      type: "string",
                      example: "user123",
                    },
                    fullName: {
                      type: "string",
                      example: "Nguyễn Văn A",
                    },
                    email: {
                      type: "string",
                      example: "user@example.com",
                    },
                    role: {
                      type: "string",
                      example: "member",
                    },
                  },
                },
                accessToken: {
                  type: "string",
                  example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
                },
                refreshToken: {
                  type: "string",
                  example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
                },
              },
            },
          },
        },
        UpdateProfilePayload: {
          type: "object",
          properties: {
            full_name: {
              type: "string",
              description: "User's full name",
              example: "Jane Doe",
            },
            email: {
              type: "string",
              format: "email",
              description: "User's email address",
              example: "jane.doe@example.com",
            },
            phone_number: {
              type: "string",
              description: "User's phone number",
              example: "0912345678",
            },
            address_detail: {
              type: "string",
              description: "User's address",
              example: "456 Oak Avenue",
            },
          },
        },
      },
    },
  },
  apis: ["./src/routes/**/*.js"], // Path to the API routes
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);

module.exports = swaggerSpec;

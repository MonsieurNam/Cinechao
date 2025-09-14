const axios = require("axios");
const { ConnectionPool } = require("mssql");

// Hàm chọn icon phù hợp dựa trên nội dung câu hỏi
const getItemIcon = (message) => {
  if (!message || typeof message !== "string") return "📌";

  const lowerMsg = message.toLowerCase();

  if (lowerMsg.includes("food") || lowerMsg.includes("drink") || lowerMsg.includes("snack")) return "🍿";
  if (lowerMsg.includes("showtime") || lowerMsg.includes("schedule") || lowerMsg.includes("movie time")) return "🎥";
  if (lowerMsg.includes("promotion") || lowerMsg.includes("discount") || lowerMsg.includes("deal")) return "🎁";
  if (lowerMsg.includes("ticket") || lowerMsg.includes("price")) return "🎫";

  return "📌";
};


// Load cấu hình từ biến môi trường
const {
  DB_HOST,
  DB_PORT,
  DB_NAME,
  DB_USERNAME,
  DB_PASSWORD,
  GEMINI_API_KEY
} = process.env;

// Danh sách các bảng bị hạn chế truy vấn
const restrictedTables = [
  "ACCOUNT",
  "INVOICE",
  "INVOICE_FOODDRINK",
  "INVOICE_SEAT",
  "ROLES",
  "SCORE_LOG"
];

// Khởi tạo pool kết nối SQL Server
let pool;

const initSqlDatabase = async () => {
  try {
    pool = new ConnectionPool({
      user: DB_USERNAME,
      password: DB_PASSWORD,
      server: DB_HOST,
      port: parseInt(DB_PORT, 10),
      database: DB_NAME,
      options: {
        encrypt: false,
        trustServerCertificate: true
      },
      requestTimeout: 300000
    });

    await pool.connect();
    console.log("✅ SQL Server connected successfully!");
  } catch (err) {
    console.error("❌ SQL Server connection error:", err);
    throw err;
  }
};

// Gọi Gemini 1.5 Flash API
const askGemini = async (prompt) => {
  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`;

    const response = await axios.post(
      endpoint,
      {
        contents: [
          {
            parts: [{ text: prompt }]
          }
        ]
      },
      {
        headers: {
          "Content-Type": "application/json"
        }
      }
    );

    const generatedText =
      response.data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "No response from Gemini.";
    return generatedText.trim();
  } catch (error) {
    console.error("❌ Lỗi gọi Gemini API:", JSON.stringify(error.response?.data || error, null, 2));
    throw new Error("Lỗi khi gọi Gemini API.");
  }
};

const greetings = ["hi", "hello", "hey"];
const goodbye = ["bye", "goodbye", "gudbye", "thanks", "thank", "thank you"];


// Xử lý câu hỏi đầu vào và trả kết quả SQL
const querySqlServer = async (message) => {
  if (!message || typeof message !== "string") {
    throw new Error("Missing question");
  }

  // Check if message is a greeting
  const normalizedMessage = message.toLowerCase().trim();

  const words = normalizedMessage.split(/\s+/); // tách các từ
  const isGreeting = greetings.some(greet => words.includes(greet));

  const isGoodbye = goodbye.some(bye => words.includes(bye));

  if (isGreeting) {
    return {
      sqlQuery: null,
      result: null,
      message: "👋 Hi there! I'm CineChao Assistant. Feel free to ask me anything about movies, showtimes, food, and more!"
    };
  }

  if (isGoodbye) {
    return {
      sqlQuery: null,
      result: null,
      message: "🙏 Thanks for chatting with CineChao! If you have any more questions later, feel free to come back anytime. Have a great day!"
    };
  }

  const prompt = `
You are a smart and friendly SQL assistant for the movie theater system "CineChao".

Only respond to questions written in English. If the user asks a question in Vietnamese or any other language, reply in the user interface with: "❌ Sorry, I only support English at the moment. Please ask your question in English."

The SQL Server database contains the following tables:

- ACCOUNT: user accounts and their details, contains accounts with columns such as:
    - ACCOUNT_ID
    - ROLE_ID
    - USERNAME
    - PASSWORD_HASH
    - FULL_NAME
    - EMAIL
    - PHONE_NUMBER
    - ADDRESS_DETAIL
    - STATUS
    - CREATED_AT
    - AVATAR_URL
- CINEMA_ROOM: details of cinema rooms, contains rooms with columns such as:
    - CINEMA_ROOM_ID
    - CINEMA_ROOM_NAME
- FEEDBACK: user feedback, contains feedback with columns such as:
    - FEEDBACK_ID
    - ACCOUNT_ID
    - MOVIE_ID
    - RATING
    - COMMENT
    - CREATE_AT
    - UPDATE_AT
- FOOD_DRINK: food and drink items available, contains food and drink with columns such as:
    - FOOD_DRINK_ID
    - FOOD_DRINK_NAME
    - QUANTITY
    - PRICE
    - TYPE
    - STATUS
    - FOOD_DRINK_URL
- GENRES: movie genres, contains genres with columns such as:
    - GENRES_ID
    - GENRES_NAME
- INVOICE: ticket purchases, contains invoices with columns such as:
    - INVOICE_ID 
    - ACCOUNT_ID 
    - BOOKING_DATE
    - TOTAL_AMOUNT
    - USE_SCORE
    - ADD_SCORE
    - PROMOTION_ID
    - PAYMENT_METHOD
    - CREATE_AT
    - MOVIE_ID 
    - SEAT_ID
    - FOOD_DRINK_ID
    - MOVIE_SHOWTIME_ID
    - STATUS 
- INVOICE_FOODDRINK: invoice details for food and drinks, contains invoice of food and drink with columns such as:
    - INVOICE_FOODDRINK_ID
    - INVOICE_ID
    - FOOD_DRINK_ID
    - QUANTITY
- INVOICE_SEAT: seat bookings in invoices, contains invoice of seat with columns such as:
    - INVOICE_SEAT_ID
    - INVOICE_ID
    - SEAT_ID
- MOVIE: movie information, contains movie with columns such as:
    - MOVIE_ID
    - MOVIE_NAME_ENGLISH
    - DIRECTOR
    - ACTOR
    - CONTENT
    - FROM_DATE
    - TO_DATE
    - TRAILER_URL
    - POSTER_URL
    - BANNER_URL
    - VERSION_ID
    - COMPANY_ID
    - RATING
    - DURATION
    - AGE_RATING  
    - STATUS:
      - STATUS = 1 means the movie is now showing.
      - STATUS = 0 means the movie is not showing or upcoming.
      When a user asks for "movies now showing", your SQL should use: STATUS = 1
- MOVIE_GENRES: relation between movies and genres, contains genres of movie with columns such as:
    - MOVIE_ID
    - GENRES_ID
- MOVIE_SHOWTIME: when a movie is shown, contains movie showtime with columns such as:
    - MOVIE_SHOWTIME_ID
    - MOVIE_ID (remember that you will not show this columns for user. You must show the MOVIE_NAME_ENGLISH instead MOVIE_ID)
    - CINEMA_ROOM_ID
    - START_TIME
    - END_TIME
- MOVIE_VERSION: different versions of the movie, contains with columns such as:
    - VERSION_ID
    - VERSION_NAME
    - PRICE
- PRODUCTION_COMPANY: movie production companies, contains production of company with columns such as:
    - COMPANY_ID
    - COMPANY_NAME
    - ADDRESS
    - PHONE
    - EMAIL
- PROMOTION: discount or promotional offers, contains promotion with columns such as:
    - PROMOTION_ID
    - PROMOTION_CODE
    - TITLE
    - DISCOUNT_LEVEL
    - DETAIL
    - START_TIME
    - END_TIME
    - IMAGE
    - QUANTITY
- ROLES: account roles, contains role with columns such as:
    - ROLE_ID
    - ROLE_NAME
- SCORE_LOG: rating logs, contains score log with columns such as:
    - SCORE_ID
    - ACCOUNT_ID
    - ACTION_TYPE
    - INVOICE_ID
    - SCORE
    - TIMESTAMP
- SEAT: seats in cinema rooms, contains seat with columns such as:
    - SEAT_ID
    - SEAT_TYPE_ID
    - SEAT_CODE
    - IS_ACTIVE
    - STATUS
- SEAT_HOLD: temporary holds for seats.
- SEAT_MAP: seat positions in rooms.
- SEAT_TYPE: types of seats, contains type of seat with columns such as:
    - SEAT_TYPE_ID
    - SEAT_TYPE_NAME
    - PRICE
- SHOWTIMESEAT: seat availability in each showtime.

Your task:
1. If the question can be answered using the schema, reply with a valid SQL Server query.
2. If the question is irrelevant or cannot be answered with available data, respond that the database does not support it.
3. Only return the SQL query without explanation or markdown formatting.

User question:
"${message}"
`;

  const geminiResponse = await askGemini(prompt);
  console.log("💬 Gemini response:", geminiResponse);

  // Trích xuất câu lệnh SQL từ phản hồi (loại bỏ markdown)
  let sqlMatch = geminiResponse.match(/SELECT[\s\S]*/i);
  let sqlQuery = sqlMatch ? sqlMatch[0].trim().replace(/;$/, "") : null;

  // Làm sạch SQL: xóa markdown và dấu ; cuối
  sqlQuery = sqlQuery
    ?.replace(/```sql/gi, "")
    ?.replace(/```/g, "")
    ?.replace(/;$/, "")
    ?.trim();

  // Nếu không có SQL hợp lệ
  if (!sqlQuery) {
    // Nếu Gemini phản hồi là không hỗ trợ ngôn ngữ
    if (geminiResponse.startsWith("❌ Sorry")) {
      return {
        sqlQuery: null,
        result: null,
        message: geminiResponse
      };
    }

    return {
      sqlQuery: null,
      result: null,
      message: "🤖❌ Unfortunately, your question doesn't match the topics I can assist with. Please ask something related to our movie services."
    };
  }

  // ✅ Kiểm tra có nhắc đến bảng bị hạn chế hay không
  const loweredQuery = sqlQuery.toUpperCase();
  const containsRestricted = restrictedTables.some(table => loweredQuery.includes(table));

  if (containsRestricted) {
    return {
      sqlQuery: null,
      result: null,
      message: "🔒 Sorry, for privacy reasons, I cannot provide information related to sensitive user data."
    };
  }

  // Thực hiện truy vấn nếu không vi phạm bảo mật
  try {
    const result = await pool.request().query(sqlQuery);
    const records = result.recordset;

    // Bản đồ ánh xạ tên cột cơ sở dữ liệu sang tên hiển thị thân thiện
    const displayNameMap = {
      MOVIE_NAME_ENGLISH: "Movie Name",
      DIRECTOR: "Director",
      ACTOR: "Actor",
      CONTENT: "Description",
      START_TIME: "Start Time",
      END_TIME: "End Time",
      FOOD_DRINK_NAME: "Item",
      PRICE: "Price",
      TYPE: "Category",
      PROMOTION_CODE: "Promotion Code",
      ROLE_NAME: "Role",
      CINEMA_ROOM_NAME: "Cinema Room",
      GENRES_NAME: "Genre",
      VERSION_NAME: "Version",
      COMPANY_NAME: "Production Company"
    };

    const icon = getItemIcon(message); // ✅ Dùng ngay message gốc
    let responseMessage;

    if (!records || records.length === 0) {
      responseMessage = "🤔 I couldn't find any data matching your request.";
    } else if (records.length === 1) {
      const row = records[0];
      const keys = Object.keys(row);

      if (keys.length === 1) {
        const value = row[keys[0]];
        const answerPrompt = `You are a helpful assistant. Given the question: "${message}" and the answer: "${value}", please respond with a friendly sentence starting with: "Thanks for asking CineChao, the information of your question is **${value}**". End the sentence with: "Is there anything else I can help you with? 😊". Do not include any other introduction or explanation.`;
        const friendlyAnswer = await askGemini(answerPrompt);
        responseMessage = `💬 ${friendlyAnswer}`;
      } else {
        responseMessage = `🔍 Here's what I found:\n` + keys.map(k => {
          const value = row[k];
          let displayValue = value;

          if ((value instanceof Date) || (typeof value === 'string' && !isNaN(Date.parse(value)))) {
            const dateObj = new Date(new Date(value).getTime() - 7 * 60 * 60 * 1000);
            displayValue = `${dateObj.toLocaleDateString('vi-VN')} in ${dateObj.toLocaleTimeString('vi-VN', {
              hour: '2-digit',
              minute: '2-digit'
            })}`;
          }

          return `- **${k}**: ${displayValue}`;
        }).join("\n");

      }
    } else {
      const idFieldMap = {
        MOVIE_SHOWTIME_ID: null,
        FOOD_DRINK_URL: null,
        QUANTITY: null,
        STATUS: null,
        IMAGE: null,
        MOVIE_ID: "MOVIE_NAME_ENGLISH",
        ROLE_ID: "ROLE_NAME",
        CINEMA_ROOM_ID: "CINEMA_ROOM_NAME",
        FOOD_DRINK_ID: "FOOD_DRINK_NAME",
        GENRES_ID: "GENRES_NAME",
        VERSION_ID: "VERSION_NAME",
        COMPANY_ID: "COMPANY_NAME",
        PROMOTION_ID: "PROMOTION_CODE"
      };

      const preview = records.slice(0, 3).map((row, idx) => {
        const lines = Object.entries(row)
          .filter(([key]) => {
            const mapped = idFieldMap[key];
            if (mapped === null) return false;
            if (mapped && row[mapped]) return false;
            return true;
          })
          .map(([key, value]) => {
            const displayName = displayNameMap[key] || key;

            // Chỉ định dạng lại nếu giá trị thực sự là Date object
            if (value instanceof Date) {
              const dateObj = new Date(new Date(value).getTime() - 7 * 60 * 60 * 1000);
              const formatted = `${dateObj.toLocaleDateString('vi-VN')} in ${dateObj.toLocaleTimeString('vi-VN', {
                hour: '2-digit',
                minute: '2-digit'
              })}`;
              return `**${displayName}**: ${formatted}`;
            }

            return `**${displayName}**: ${value}`;
          });


        return `**${icon} Item ${idx + 1}**\n${lines.join("\n")}`;
      }).join("\n\n\n");

      responseMessage = `📋 I found some results. I hope that these information will help you:\n\n${preview}`;
    }

    return {
      sqlQuery,
      result: result.recordset,
      message: responseMessage // ✅ trả về responseMessage thay vì ghi đè message gốc
    };
  } catch (error) {
    console.error("❌ Lỗi truy vấn SQL:", error.message);
    return {
      sqlQuery,
      error: error.message,
      message: "❌ Sorry, I couldn’t execute the SQL query. Please try again later."
    };
  }
};

module.exports = {
  initSqlDatabase,
  querySqlServer
};
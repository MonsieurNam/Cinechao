# 🎬 CineChao - Hệ Thống Quản Lý Rạp Chiếu Phim

> **FE Team 5** - Xây dựng tương lai của quản lý rạp chiếu phim

Hệ thống quản lý rạp chiếu phim toàn diện được phát triển bởi Frontend Team 5, tích hợp công nghệ web hiện đại và thiết kế hướng người dùng cho hoạt động rạp chiếu phim mượt mà.

## 👥 Thành Viên Nhóm

| ID           | Tên                 | Vai Trò               | Chuyên Môn                                 |
| ------------ | ------------------- | --------------------- | ------------------------------------------ |
| **SE172775** | Trần Thành Đạt      | BA, Fullstack         | Phân tích nghiệp vụ & Phát triển toàn diện |
| **CE180238** | Võ Phong Vinh       | Front-end             | React, TypeScript, UI/UX                   |
| **SE170116** | Phạm Việt Hàn       | Front-end             | React, TypeScript, Component Design        |
| **CE180059** | Phạm Phan Công Lệnh | Back-end              | Node.js, Express, SQL Server               |
| **CE180685** | Thái Phong Huân     | Back-end & AI Dev     | Node.js, AI Integration, Database          |
| **CE181939** | Nguyễn Ngô Nhật Nam | AI Dev & Front-end    | AI/ML, React, TypeScript                   |
| **CA182007** | Lê Thị Huỳnh Như    | Tester & Scrum Master | QA Testing, Project Management             |

## 🚀 Tổng Quan Dự Án

**CineChao** là hệ thống quản lý rạp chiếu phim hiện đại cách mạng hóa cách rạp phim hoạt động. Được xây dựng với công nghệ frontend tiên tiến, cung cấp giao diện trực quan cho cả nhân viên rạp phim và khách hàng.

### 🎯 Tính Năng Chính

- 🎭 **Quản Lý Phim**: CRUD hoàn chỉnh cho danh sách phim
- 🎫 **Đặt Vé Thông Minh**: Chọn ghế tương tác với tình trạng thời gian thực
- 👥 **Quản Lý Người Dùng**: Kiểm soát truy cập dựa trên vai trò (Admin/Employee/Customer)
- 📊 **Bảng Điều Khiển Analytics**: Theo dõi doanh thu và hiểu biết hiệu suất
- 🎨 **UI/UX Hiện Đại**: Thiết kế responsive với animation mượt mà
- 📱 **Mobile-First**: Tối ưu cho mọi kích thước thiết bị
- 🔐 **Xác Thực An Toàn**: JWT-based user authentication
- 🌐 **Đa Ngôn Ngữ**: Hỗ trợ nhiều ngôn ngữ
- 🤖 **AI Chatbot**: Hỗ trợ khách hàng thông minh
- 💳 **Thanh Toán Tích Hợp**: VNPay, Momo, thẻ ngân hàng
- 🍿 **Quản Lý Đồ Ăn/Đồ Uống**: Đặt món ăn và đồ uống
- 🎁 **Hệ Thống Khuyến Mãi**: Mã giảm giá và ưu đãi
- 📈 **Hệ Thống Điểm**: Tích lũy và sử dụng điểm thưởng

## 🛠️ Công Nghệ Sử Dụng

### Frontend (movie-theater/)

- **React 18** - React hiện đại với Hooks
- **TypeScript** - Phát triển type-safe
- **Vite** - Công cụ build siêu nhanh
- **Tailwind CSS** - Framework CSS utility-first
- **React Router DOM** - Client-side routing
- **Redux Toolkit** - State management
- **React Hook Form** - Form handling
- **Framer Motion** - Animation library
- **Radix UI** - Component primitives
- **Lucide React** - Icon library

### Backend (back-end/)

- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **SQL Server** - Database chính
- **Sequelize** - ORM
- **JWT** - Authentication
- **Nodemailer** - Email service
- **Cloudinary** - Image storage
- **Elasticsearch** - Search engine
- **Google AI** - AI/ML integration
- **VNPay** - Payment gateway
- **Swagger** - API documentation

### Development Tools

- **ESLint** - Code linting
- **Prettier** - Code formatting
- **Jest** - Testing framework
- **Git** - Version control
- **GitHub** - Repository hosting

## 📁 Cấu Trúc Dự Án

```
fe_team_5/
├── movie-theater/          # Frontend React Application
│   ├── src/
│   │   ├── app/           # App configuration
│   │   ├── components/    # Reusable UI components
│   │   ├── features/      # Feature-based modules
│   │   │   ├── auth/      # Authentication
│   │   │   ├── booking/   # Booking system
│   │   │   ├── home/      # Home page
│   │   │   ├── management/# Admin management
│   │   │   └── selling/   # Point of sale
│   │   ├── layouts/       # Layout components
│   │   ├── services/      # API services
│   │   ├── store/         # Redux store
│   │   ├── types/         # TypeScript types
│   │   └── utils/         # Utility functions
│   ├── public/            # Static assets
│   └── package.json       # Frontend dependencies
├── back-end/              # Backend Node.js API
│   ├── src/
│   │   ├── config/        # Configuration files
│   │   ├── controllers/   # Route controllers
│   │   ├── models/        # Database models
│   │   ├── routes/        # API routes
│   │   ├── services/      # Business logic
│   │   ├── middlewares/   # Express middlewares
│   │   ├── validators/    # Input validation
│   │   ├── utils/         # Utility functions
│   │   └── tests/         # Test files
│   ├── scripts/           # Database scripts
│   └── package.json       # Backend dependencies
└── README.md              # This file
```

## 🚀 Hướng Dẫn Cài Đặt

### Yêu Cầu Hệ Thống

- Node.js (v16 trở lên)
- npm hoặc yarn
- SQL Server
- Git

### Cài Đặt Backend

1. **Clone repository**

   ```bash
   git clone https://github.com/fe-team-5/cinechao.git
   cd fe_team_5
   ```

2. **Cài đặt dependencies backend**

   ```bash
   cd back-end
   npm install
   ```

3. **Cấu hình môi trường**

   ```bash
   cp env.example .env
   # Chỉnh sửa file .env theo hướng dẫn trong ENVIRONMENT_SETUP.md
   ```

4. **Khởi tạo database**

   ```bash
   # Chạy script tạo database
   node scripts/sync-db.js
   ```

5. **Khởi động server**
   ```bash
   npm run dev
   ```

### Cài Đặt Frontend

1. **Cài đặt dependencies frontend**

   ```bash
   cd movie-theater
   npm install
   ```

2. **Khởi động development server**

   ```bash
   npm run dev
   ```

3. **Mở trình duyệt**
   ```
   http://localhost:5173
   ```

## 🗄️ Cấu Trúc Database

### Các Bảng Chính

- **ACCOUNT** - Quản lý tài khoản người dùng
- **MOVIE** - Thông tin phim
- **MOVIE_SHOWTIME** - Lịch chiếu phim
- **CINEMA_ROOM** - Phòng chiếu
- **SEAT** - Ghế ngồi
- **INVOICE** - Hóa đơn
- **INVOICE_TICKET** - Chi tiết vé
- **FOOD_DRINK** - Đồ ăn/đồ uống
- **PROMOTION** - Khuyến mãi
- **SCORE_LOG** - Lịch sử điểm

### Mối Quan Hệ

- Một phim có nhiều lịch chiếu
- Một phòng chiếu có nhiều ghế
- Một hóa đơn có nhiều vé
- Một tài khoản có nhiều hóa đơn

## 🌿 Chiến Lược Branch

Chúng tôi tuân theo **Git Flow**:

- `main` - Code sẵn sàng production
- `develop` - Branch tích hợp tính năng
- `feature/*` - Phát triển tính năng riêng lẻ
- `hotfix/*` - Sửa lỗi quan trọng
- `release/*` - Chuẩn bị release

### Quy Ước Đặt Tên Branch

```
feature/movie-management
feature/booking-system
bugfix/seat-selection-issue
hotfix/critical-payment-bug
```

## 📋 Quy Ước Commit

Sử dụng **Conventional Commits**:

```
feat: thêm tính năng mới
fix: sửa lỗi
docs: thay đổi tài liệu
style: thay đổi định dạng
refactor: refactor code
test: thêm test
chore: công việc bảo trì
```

### Ví Dụ

```bash
git commit -m "feat: implement seat selection component"
git commit -m "fix: resolve booking confirmation bug"
git commit -m "docs: update API documentation"
```

## 🧪 Testing & Chất Lượng

- **Code Review**: Tất cả PR cần 2+ approval
- **ESLint**: Linting code tự động
- **Prettier**: Định dạng code nhất quán
- **TypeScript**: Kiểm tra type
- **Jest**: Unit testing
- **Manual Testing**: Tương thích cross-browser

## 📊 Trạng Thái Dự Án

| Tính Năng             | Trạng Thái    | Người Phụ Trách     | Tiến Độ |
| --------------------- | ------------- | ------------------- | ------- |
| Quản Lý Phim          | ✅ Hoàn Thành | Phạm Phan Công Lệnh | 100%    |
| Hệ Thống Đặt Vé       | ✅ Hoàn Thành | Võ Phong Vinh       | 100%    |
| Xác Thực Người Dùng   | ✅ Hoàn Thành | Thái Phong Huân     | 100%    |
| Bảng Điều Khiển Admin | ✅ Hoàn Thành | Trần Thành Đạt      | 100%    |
| Tích Hợp Thanh Toán   | ✅ Hoàn Thành | Nguyễn Ngô Nhật Nam | 100%    |
| AI Chatbot            | ✅ Hoàn Thành | Nguyễn Ngô Nhật Nam | 100%    |
| Hệ Thống Điểm         | ✅ Hoàn Thành | Lê Thị Huỳnh Như    | 100%    |
| Quản Lý Đồ Ăn/Đồ Uống | ✅ Hoàn Thành | Phạm Việt Hàn       | 100%    |

## 🎨 Hệ Thống Thiết Kế

- **Màu Chính**: Orange (#f97316)
- **Màu Phụ**: Gray (#1f2937)
- **Typography**: Montserrat (headings), Roboto (body)
- **Spacing**: Hệ thống 8px grid
- **Components**: Thư viện UI component tái sử dụng

## 📚 Tài Liệu

- [Hướng Dẫn Cài Đặt Backend](./back-end/ENVIRONMENT_SETUP.md)
- [Cấu Trúc Database](./back-end/README_DATABASE.md)
- [API Documentation](./back-end/src/routes/)
- [Component Library](./movie-theater/src/components/)
- [Deployment Guide](./docs/deployment.md)

## 🚀 Deployment

### Development

- **Frontend URL**: `http://localhost:5173`
- **Backend URL**: `http://localhost:8080`
- **Auto-deploy**: On push to `develop`

### Production

- **Frontend URL**: `https://cinechao.vercel.app`
- **Backend URL**: `https://cinechao-api.herokuapp.com`
- **Deploy**: Manual from `main` branch

## 🤝 Đóng Góp

1. **Fork** repository
2. **Tạo** feature branch
3. **Commit** changes với conventional commits
4. **Push** to your fork
5. **Submit** Pull Request

### Checklist Code Review

- [ ] Code tuân theo quy ước dự án
- [ ] TypeScript types được định nghĩa đúng
- [ ] Components responsive
- [ ] Không có console errors
- [ ] Tested trên nhiều trình duyệt

## 📞 Hỗ Trợ & Liên Hệ

- **Team Lead**: Trần Thành Đạt - [SE172775@fpt.edu.vn](mailto:SE172775@fpt.edu.vn)
- **Project Issues**: [GitHub Issues](https://github.com/fe-team-5/cinechao/issues)
- **Team Chat**: Discord/Slack Channel

## 📄 License

Dự án này được cấp phép theo MIT License - xem file [LICENSE](LICENSE) để biết chi tiết.

---

## 🏆 Thành Tựu

- ✅ React 18 hiện đại với TypeScript
- ✅ Thiết kế responsive với Tailwind CSS
- ✅ Kiến trúc component-based
- ✅ Git workflow với branching đúng cách
- ✅ Chất lượng code với ESLint & Prettier
- ✅ Tích hợp AI/ML với Google AI
- ✅ Hệ thống thanh toán đa dạng
- ✅ Real-time booking system
- ✅ Comprehensive testing suite

---

**Được tạo với ❤️ bởi FE Team 5**

_Xây dựng tương lai của quản lý rạp chiếu phim, một commit tại một thời điểm._

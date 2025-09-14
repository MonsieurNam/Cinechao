# 🚀 SETUP - CineChao Backend

> **Quick Start Guide** - Hướng dẫn setup nhanh CineChao Backend với SQL Server

## 📋 Prerequisites

Đảm bảo máy tính đã cài đặt:

- **Node.js 18+** ([Download](https://nodejs.org/))
- **npm 8+** hoặc **yarn**
- **SQL Server 2019+** ([Download](https://www.microsoft.com/en-us/sql-server/sql-server-downloads))
- **SQL Server Management Studio** ([Download](https://docs.microsoft.com/en-us/sql/ssms/download-sql-server-management-studio-ssms))
- **Git** ([Download](https://git-scm.com/))

---

## ⚡ Quick Setup (5 phút)

### **1. Clone & Install**

```bash
# Clone repository
git clone https://github.com/fe-team-5/cinechao-backend.git
cd cinechao-backend/back-end

# Install dependencies
npm install
```

### **2. SQL Server Setup**

#### **Option A: SQL Server Management Studio**

1. Mở **SQL Server Management Studio**
2. Connect to local instance
3. Tạo database mới:

```sql
CREATE DATABASE cinechao_db;
```

#### **Option B: Command Line**

```bash
# Connect to SQL Server
sqlcmd -S localhost -E

# Create database
CREATE DATABASE cinechao_db;
GO
quit
```

### **3. Environment Configuration**

```bash
# Copy environment file
cp .env.example .env

# Edit với thông tin của bạn
code .env  # hoặc nano .env
```

**Minimum .env config:**

```env
NODE_ENV=development
PORT=5000

# SQL Server Database
DB_HOST=localhost
DB_PORT=1433
DB_NAME=cinechao_db
DB_USERNAME=sa
DB_PASSWORD=YourSQLServerPassword

# JWT (generate từ https://randomkeygen.com/)
JWT_SECRET=your-super-secret-jwt-key-minimum-32-characters
JWT_EXPIRE=7d

# URLs
CLIENT_URL=http://localhost:3000
API_URL=http://localhost:5000
```

### **4. Database & Data Setup**

```bash
# Run database migrations (tạo tables)
npm run migrate

# Seed sample data
npm run seed

# Tạo admin account
npm run create-admin
```

### **5. Start Development Server**

```bash
npm run dev
```

🎉 **Done!** Server chạy tại: http://localhost:5000

**API Docs**: http://localhost:5000/api-docs

---

## 📁 Project Structure

```
back-end/
├── src/
│   ├── controllers/     # Business logic
│   ├── models/          # Database models (Sequelize)
│   ├── routes/          # API routes
│   ├── middleware/      # Custom middleware
│   ├── utils/           # Helper functions
│   ├── config/          # Configuration files
│   └── scripts/         # Database scripts
├── uploads/             # File uploads (local)
├── logs/                # Application logs
├── .env                 # Environment variables
├── .env.example         # Environment template
├── package.json         # Dependencies
└── server.js            # Entry point
```

---

## 🗄️ Database Models

### **User Model**

```javascript
const User = sequelize.define("User", {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
  },
  role: {
    type: DataTypes.ENUM("customer", "employee", "admin"),
    defaultValue: "customer",
  },
});
```

### **Movie Model**

```javascript
const Movie = sequelize.define("Movie", {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  duration: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  status: {
    type: DataTypes.ENUM("coming-soon", "now-showing", "ended"),
    defaultValue: "coming-soon",
  },
});
```

---

## 🔗 API Endpoints

### **Authentication**

- `POST /api/auth/register` - Đăng ký
- `POST /api/auth/login` - Đăng nhập
- `GET /api/auth/profile` - Profile user
- `POST /api/auth/logout` - Đăng xuất

### **Movies**

- `GET /api/movies` - Danh sách phim
- `GET /api/movies/:id` - Chi tiết phim
- `POST /api/movies` - Tạo phim (Admin)
- `PUT /api/movies/:id` - Cập nhật phim (Admin)

### **Bookings**

- `GET /api/bookings` - Lịch sử đặt vé
- `POST /api/bookings` - Đặt vé mới
- `GET /api/bookings/:id` - Chi tiết booking
- `PUT /api/bookings/:id/cancel` - Hủy vé

**Full API Documentation**: http://localhost:5000/api-docs

---

## 🛠 Development Commands

```bash
# Development
npm run dev              # Start với nodemon
npm start               # Start production mode

# Database
npm run migrate         # Chạy migrations
npm run migrate:undo    # Undo migration
npm run seed           # Seed sample data
npm run clear          # Xóa tất cả data

# Utilities
npm run create-admin    # Tạo admin user
npm run generate-data   # Generate fake data
npm test               # Run tests
npm run lint           # Check code style
```

---

## 🔧 Troubleshooting

### **Common Issues**

#### **1. SQL Server Connection Failed**

```bash
❌ Error: Login failed for user 'sa'
```

**Solution:**

1. Check SQL Server service đang chạy
2. Verify SQL Server Authentication mode (Mixed Mode)
3. Restart SQL Server service
4. Check firewall cho port 1433

```sql
-- Enable mixed mode authentication
EXEC xp_instance_regwrite N'HKEY_LOCAL_MACHINE',
N'Software\Microsoft\MSSQLServer\MSSQLServer', N'LoginMode', REG_DWORD, 2;
```

#### **2. Database không tồn tại**

```bash
❌ Error: Cannot open database "cinechao_db"
```

**Solution:**

```sql
-- Tạo database manually
CREATE DATABASE cinechao_db;
```

#### **3. Migration failed**

```bash
❌ Error: Sequelize CLI not found
```

**Solution:**

```bash
# Install Sequelize CLI globally
npm install -g sequelize-cli

# Or use local version
npx sequelize-cli db:migrate
```

#### **4. JWT Token Issues**

```bash
❌ Error: jwt malformed
```

**Solution:**

- Check `JWT_SECRET` trong `.env`
- Ensure JWT_SECRET có ít nhất 32 characters
- Restart server sau khi thay đổi .env

#### **5. Port already in use**

```bash
❌ Error: EADDRINUSE :::5000
```

**Solution:**

```bash
# Kill process sử dụng port 5000
npx kill-port 5000

# Hoặc change port trong .env
PORT=5001
```

### **Performance Tips**

#### **Database Optimization**

```sql
-- Add indexes cho performance
CREATE INDEX IX_Movies_Status ON Movies(status);
CREATE INDEX IX_Users_Email ON Users(email);
CREATE INDEX IX_Bookings_UserMovie ON Bookings(userId, movieId);
```

#### **Query Optimization**

```javascript
// Use includes để load related data
const movies = await Movie.findAll({
  include: ["showtimes", "reviews"],
  where: { status: "now-showing" },
});

// Use pagination
const { page = 1, limit = 10 } = req.query;
const offset = (page - 1) * limit;
const movies = await Movie.findAndCountAll({ offset, limit });
```

---

## 📚 Next Steps

### **1. Frontend Integration**

```javascript
// Example API call từ frontend
const response = await fetch("http://localhost:5000/api/movies", {
  headers: {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  },
});
const movies = await response.json();
```

### **2. Add Features**

- [ ] Real-time notifications với Socket.io
- [ ] Redis caching cho performance
- [ ] Image resizing với Sharp
- [ ] Background jobs với Bull Queue
- [ ] Rate limiting per user
- [ ] API versioning

### **3. Production Setup**

- [ ] Setup CI/CD pipeline
- [ ] Docker containerization
- [ ] Load balancer configuration
- [ ] Monitoring với PM2
- [ ] SSL certificate setup
- [ ] Database backup strategy

### **4. Security Enhancements**

- [ ] Input sanitization
- [ ] SQL injection prevention
- [ ] XSS protection
- [ ] CSRF tokens
- [ ] Request validation
- [ ] API key authentication

---

## 🎯 Team Workflow

### **Development Process**

1. **Pull latest code**: `git pull origin main`
2. **Create feature branch**: `git checkout -b feature/booking-system`
3. **Make changes và test**
4. **Commit với convention**: `git commit -m "feat: add booking functionality"`
5. **Push và create PR**: `git push origin feature/booking-system`
6. **Code review và merge**

### **Database Changes**

1. **Create migration**: `npm run migrate:create add-theaters-table`
2. **Edit migration file** trong `src/migrations/`
3. **Run migration**: `npm run migrate`
4. **Update model** trong `src/models/`
5. **Test changes**

### **Testing Strategy**

```bash
# Unit tests
npm test controllers/movieController.test.js

# Integration tests
npm test routes/movies.test.js

# E2E tests
npm run test:e2e
```

---

## 🆘 Getting Help

### **Documentation**

- **API Docs**: http://localhost:5000/api-docs
- **Database Schema**: Check `src/models/` folder
- **Code Examples**: Check `src/controllers/` folder

### **Resources**

- [Sequelize Documentation](https://sequelize.org/docs/v6/)
- [Express.js Guide](https://expressjs.com/en/guide/)
- [SQL Server Docs](https://docs.microsoft.com/en-us/sql/)
- [Node.js Best Practices](https://github.com/goldbergyoni/nodebestpractices)

### **Team Support**

- **Slack Channel**: #backend-team
- **Code Review**: Create PR for feedback
- **Weekly Sync**: Every Monday 9:00 AM

---

**Happy Coding! 🚀**

_Nếu gặp issue nào không solve được, hãy tạo GitHub Issue hoặc ping team trong Slack._

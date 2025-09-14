# 🎬 CineChao ERD and Database

## 📋 Mục lục

- [Giới thiệu](#-giới-thiệu)
- [Các Table và Field](#-các-table-và-field)
- [Relationship giữa các Table](#-relationship-giữa-các-table)

## 📖 Giới thiệu

**CineChao** là hệ thống backend hoàn chỉnh cho việc quản lý rạp chiếu phim, được phát triển bởi **FE Team 5**. Dưới đây là giới thiệu hoàn chỉnh về các **Field**, **Table** và các **Relationship** trong hệ thống quản lý rạp chiếu phim. Bao gồm quản lý vai trò người dùng, lịch chiếu phim, sơ đồ ghế, đặt vé, khuyến mãi, gọi món ăn/uống và quản lý vé xem phim.

## 📊 Các Table và Field

### 👤 ACCOUNT (Tài khoản người dùng)

| Field              | Kiểu dữ liệu           | Mô tả                     |
| ------------------ | ---------------------- | ------------------------- |
| **ACCOUNT_ID**     | `uniqueidentifier(PK)` | ID duy nhất của tài khoản |
| **ROLE_ID**        | `int`                  | Tham chiếu bảng ROLES     |
| **USERNAME**       | `varchar`              | Tên đăng nhập             |
| **PASSWORD_HASH**  | `varchar`              | Mật khẩu đã mã hóa        |
| **FULL_NAME**      | `varchar`              | Họ tên đầy đủ             |
| **EMAIL**          | `varchar`              | Địa chỉ email             |
| **PHONE_NUMBER**   | `varchar`              | Số điện thoại             |
| **ADDRESS_DETAIL** | `varchar`              | Địa chỉ cụ thể            |
| **STATUS**         | `int`                  | Trạng thái hoạt động      |
| **CREATED_AT**     | `datetime`             | Thời gian tạo tài khoản   |

### 🧑‍💼 ROLES (Vai trò)

| Field         | Kiểu dữ liệu | Mô tả                                |
| ------------- | ------------ | ------------------------------------ |
| **ROLE_ID**   | `int(PK)`    | ID vai trò                           |
| **ROLE_NAME** | `varchar`    | Tên vai trò(admin, employee, member) |

### 🏢 CINEMA_ROOM (Phòng chiếu phim)

| Field                | Kiểu dữ liệu | Mô tả           |
| -------------------- | ------------ | --------------- |
| **CINEMA_ROOM_ID**   | `int(PK)`    | ID phòng chiếu  |
| **CINEMA_ROOM_NAME** | `varchar`    | Tên phòng chiếu |

### 💺 SEAT (Ghế)

| Field            | Kiểu dữ liệu | Mô tả                                         |
| ---------------- | ------------ | --------------------------------------------- |
| **SEAT_ID**      | `int (PK)`   | ID ghế                                        |
| **SEAT_TYPE_ID** | `int (FK)`   | Tham chiếu đến SEAT_TYPE                      |
| **SEAT_CODE**    | `varchar`    | Mã ghế (ví dụ: A1, B2)                        |
| **IS_ACTIVE**    | `bool`       | Ghế có đang được sử dụng hay không            |
| **STATUS**       | `enum`       | Trạng thái: available, held, selected, booked |

### 🗺️ SEAT_MAP (Sơ đồ ghế)

| Field                 | Kiểu dữ liệu | Mô tả                           |
| --------------------- | ------------ | ------------------------------- |
| **SEAT_MAP_ID**       | `int (PK)`   | ID sơ đồ ghế                    |
| **CINEMA_ROOM_ID**    | `int (FK)`   | Tham chiếu đến `CINEMA_ROOM`    |
| **SEAT_ID**           | `int (FK)`   | Tham chiếu đến `SEAT`           |
| **MOVIE_SHOWTIME_ID** | `int (FK)`   | Tham chiếu đến `MOVIE_SHOWTIME` |

### 🎬 MOVIE (Phim)

| Field                  | Kiểu dữ liệu           | Mô tả                               |
| ---------------------- | ---------------------- | ----------------------------------- |
| **MOVIE_ID**           | `uniqueidentifier(PK)` | ID phim                             |
| **MOVIE_NAME_ENGLISH** | `varchar`              | Tên phim tiếng Anh                  |
| **MOVIE_NAME_VN**      | `varchar`              | Tên phim tiếng Việt                 |
| **DIRECTOR**           | `varchar`              | Đạo diễn                            |
| **ACTOR**              | `varchar`              | Diễn viên                           |
| **CONTENT**            | `text`                 | Nội dung phim                       |
| **FROM_DATE**          | `date`                 | Ngày bắt đầu chiếu                  |
| **TO_DATE**            | `date`                 | Ngày kết thúc chiếu                 |
| **TRAILER_URL**        | `varchar`              | Link trailer                        |
| **POSTER_URL**         | `varchar`              | Link poster                         |
| **BANNER_URL**         | `varchar`              | Link banner                         |
| **DURATION**           | `int`                  | Thời lượng phim (phút)              |
| **VERSION_ID**         | `int (FK)`             | Tham chiếu đến `MOVIE_VERSION`      |
| **COMPANY_ID**         | `int (FK)`             | Tham chiếu đến `PRODUCTION_COMPANY` |
| **GENRES_ID**          | `int (FK)`             | Tham chiếu đến `GENRES`             |
| **RATING**             | `int`                  | Xếp hạng của phim                   |

### ⏱️ MOVIE_SHOWTIME (Lịch chiếu phim)

| Field                 | Kiểu dữ liệu           | Mô tả                      |
| --------------------- | ---------------------- | -------------------------- |
| **MOVIE_SHOWTIME_ID** | `int (PK)`             | ID lịch chiếu              |
| **MOVIE_ID**          | `uniqueidentifier(FK)` | Tham chiếu đến MOVIE       |
| **CINEMA_ROOM_ID**    | `int (FK)`             | Tham chiếu đến CINEMA_ROOM |
| **START_TIME**        | `datetime`             | Thời gian bắt đầu chiếu    |
| **END_TIME**          | `datetime`             | Thời gian kết thúc chiếu   |

### ⏳ SEAT_HOLD (Giữ ghế tạm thời)

| Field                 | Kiểu dữ liệu            | Mô tả                            |
| --------------------- | ----------------------- | -------------------------------- |
| **SEAT_HOLD_ID**      | `int (PK)`              | ID giữ ghế                       |
| **MOVIE_SHOWTIME_ID** | `int (FK)`              | Tham chiếu đến MOVIE_SHOWTIME    |
| **SEAT_ID**           | `int (FK)`              | Tham chiếu đến SEAT              |
| **ACCOUNT_ID**        | `uniqueidentifier (FK)` | (Có thể null) Tham chiếu ACCOUNT |
| **HOLD_TIME**         | `timestamp`             | Thời điểm bắt đầu giữ ghế        |
| **EXPIRE_TIME**       | `timestamp`             | Thời gian hết giữ ghế            |

### 🧾 INVOICE (Hóa đơn)

| Field              | Kiểu dữ liệu            | Mô tả                                   |
| ------------------ | ----------------------- | --------------------------------------- |
| **INVOICE_ID**     | `uniqueidentifier(PK)`  | ID hóa đơn                              |
| **ACCOUNT_ID**     | `uniqueidentifier (FK)` | Tham chiếu đến ACCOUNT                  |
| **BOOKING_DATE**   | `datetime`              | Ngày đặt vé                             |
| **TOTAL_AMOUNT**   | `decimal`               | Tổng số tiền                            |
| **USE_SCORE**      | `int`                   | Điểm đã sử dụng                         |
| **ADD_SCORE**      | `int`                   | Điểm được cộng                          |
| **PROMOTION_ID**   | `uniqueidentifier(FK)`  | (Có thể null) Tham chiếu PROMOTION      |
| **PAYMENT_METHOD** | `varchar`               | Hình thức thanh toán (cash, card, momo) |
| **CREATED_AT**     | `datetime`              | Thời gian tạo hóa đơn                   |

### 🎟️ INVOICE_TICKET (Chi tiết vé)

| Field                   | Kiểu dữ liệu           | Mô tả                                        |
| ----------------------- | ---------------------- | -------------------------------------------- |
| **INVOICE_TICKET_ID**   | `uniqueidentifier(PK)` | ID dòng vé                                   |
| **INVOICE_TICKET_CODE** | `varchar`              | Invoice ticket code                          |
| **INVOICE_ID**          | `uniqueidentifier(FK)` | Tham chiếu đến INVOICE                       |
| **MOVIE_ID**            | `uniqueidentifier(FK)` | Tham chiếu đến MOVIE                         |
| **SEAT_ID**             | `int (FK)`             | Tham chiếu đến SEAT                          |
| **FOOD_DRINK_ID**       | `int (FK)`             | Tham chiếu đến FOOD_DRINK                    |
| **MOVIE_SHOWTIME_ID**   | `int (FK)`             | Tham chiếu đến MOVIE_SHOWTIME                |
| **IS_SCORE_CONVERTED**  | `bool`                 | Có dùng điểm quy đổi không                   |
| **STATUS**              | `enum`                 | Trạng thái: active, printed, cancelled, used |
| **PRICE**               | `decimal`              | Giá vé                                       |

### 🍿 FOOD_DRINK (Đồ ăn/uống)

| Field               | Kiểu dữ liệu | Mô tả              |
| ------------------- | ------------ | ------------------ |
| **FOOD_DRINK_ID**   | `int (PK)`   | ID món ăn/đồ uống  |
| **FOOD_DRINK_NAME** | `varchar`    | Tên món ăn/đồ uống |
| **QUANTITY**        | `int`        | Số lượng tồn kho   |
| **PRICE**           | `decimal`    | Giá bán            |

### 🔖 PROMOTION (Khuyến mãi)

| Field              | Kiểu dữ liệu           | Mô tả                   |
| ------------------ | ---------------------- | ----------------------- |
| **PROMOTION_ID**   | `uniqueidentifier(PK)` | ID khuyến mãi           |
| **PROMOTION_CODE** | `varchar`              | Code khuyến mãi         |
| **TITLE**          | `varchar`              | Tiêu đề khuyến mãi      |
| **DISCOUNT_LEVEL** | `int`                  | Mức giảm giá            |
| **DETAIL**         | `text`                 | Chi tiết khuyến mãi     |
| **START_TIME**     | `datetime`             | Bắt đầu áp dụng         |
| **END_TIME**       | `datetime`             | Kết thúc khuyến mãi     |
| **IMAGE**          | `varchar`              | Hình ảnh                |
| **QUANTITY**       | `int`                  | Số lượt áp dụng còn lại |

### 🎯 SCORE_LOG (Lịch sử điểm)

| Field           | Kiểu dữ liệu            | Mô tả                    |
| --------------- | ----------------------- | ------------------------ |
| **SCORE_ID**    | `int (PK)`              | ID lịch sử điểm          |
| **ACCOUNT_ID**  | `uniqueidentifier (FK)` | Tham chiếu đến ACCOUNT   |
| **ACTION_TYPE** | `varchar`               | Hành động ảnh hưởng điểm |
| **INVOICE_ID**  | `int (FK)`              | Tham chiếu đến INVOICE   |
| **SCORE**       | `int`                   | Số điểm thay đổi         |
| **TIMESTAMP**   | `datetime`              | Thời điểm ghi nhận       |

### 🏢 PRODUCTION_COMPANY (Hãng sản xuất)

| Field            | Kiểu dữ liệu | Mô tả                |
| ---------------- | ------------ | -------------------- |
| **COMPANY_ID**   | `int (PK)`   | ID công ty           |
| **COMPANY_NAME** | `varchar`    | Tên công ty sản xuất |
| **ADDRESS**      | `varchar`    | Địa chỉ              |
| **PHONE**        | `varchar`    | Số điện thoại        |
| **EMAIL**        | `varchar`    | Email liên hệ        |

### 📺 MOVIE_VERSION (Phiên bản phim)

| Field            | Kiểu dữ liệu | Mô tả                 |
| ---------------- | ------------ | --------------------- |
| **VERSION_ID**   | `int (PK)`   | ID phiên bản          |
| **VERSION_NAME** | `varchar`    | Ví dụ: 2D, 3D, IMAX   |
| **PRICE**        | `decimal`    | Giá cho phiên bản này |

### 🪑 SEAT_TYPE (Loại ghế)

| Field              | Kiểu dữ liệu | Mô tả                          |
| ------------------ | ------------ | ------------------------------ |
| **SEAT_TYPE_ID**   | `int (PK)`   | ID loại ghế                    |
| **SEAT_TYPE_NAME** | `enum`       | Một trong: normal, VIP, couple |
| **PRICE**          | `decimal`    | Giá cho loại ghế               |

### 🎭 GENRES (Thể loại phim)

| Field           | Kiểu dữ liệu | Mô tả        |
| --------------- | ------------ | ------------ |
| **GENRES_ID**   | `int (PK)`   | ID thể loại  |
| **GENRES_NAME** | `varchar`    | Tên thể loại |

## Relationship giữa các Table

### 🔗 Các mối quan hệ và loại quan hệ

- **MOVIE_VERSION** → **MOVIE** `(1-N)`: Một phiên bản có nhiều phim
- **PRODUCTION_COMPANY** → **MOVIE** `(1-N)`: Một công ty sản xuất nhiều phim
- **GENRES** → **MOVIE** `(1-N)`: Một thể loại có nhiều phim
- **MOVIE** → **MOVIE_SHOWTIME** `(1-N)`: Một phim có nhiều lịch chiếu
- **CINEMA_ROOM** → **MOVIE_SHOWTIME** `(1-N)`: Một phòng chiếu có nhiều lịch chiếu
- **CINEMA_ROOM** → **SEAT_MAP** `(1-N)`: Một phòng có nhiều sơ đồ ghế
- **SEAT** → **SEAT_MAP** `(1-N)`: Một ghế xuất hiện trong nhiều sơ đồ
- **MOVIE_SHOWTIME** → **SEAT_MAP** `(1-N)`: Một suất chiếu có nhiều ghế
- **SEAT_TYPE** → **SEAT** `(1-N)`: Một loại ghế có nhiều ghế
- **MOVIE_SHOWTIME** → **SEAT_HOLD** `(1-N)`: Một suất chiếu có nhiều ghế được giữ
- **SEAT** → **SEAT_HOLD** `(1-N)`: Một ghế có thể được giữ nhiều lần
- **ACCOUNT** → **SEAT_HOLD** `(1-N)`: Một tài khoản có thể giữ nhiều ghế
- **ACCOUNT** → **INVOICE** `(1-N)`: Một tài khoản có nhiều hóa đơn
- **PROMOTION** → **INVOICE** `(1-N)`: Một khuyến mãi có thể được dùng ở nhiều hóa đơn
- **INVOICE** → **INVOICE_TICKET** `(1-N)`: Một hóa đơn có nhiều vé
- **MOVIE** → **INVOICE_TICKET** `(1-N)`: Một phim có thể có nhiều vé
- **SEAT** → **INVOICE_TICKET** `(1-N)`: Một ghế có thể được bán nhiều lần
- **FOOD_DRINK** → **INVOICE_TICKET** `(1-N)`: Một món có thể nằm trong nhiều vé
- **MOVIE_SHOWTIME** → **INVOICE_TICKET** `(1-N)`: Một suất chiếu có nhiều vé
- **ACCOUNT** → **SCORE_LOG** `(1-N)`: Một tài khoản có nhiều lần thay đổi điểm
- **INVOICE** → **SCORE_LOG** `(1-N)`: Một hóa đơn có thể sinh ra nhiều log điểm

## 📋 Database Migrations

### 🔄 Migration: Thêm cột DURATION vào bảng MOVIE

**Mục đích:** Thêm cột `DURATION` để lưu trữ thời lượng phim (phút) và tính toán `end_time` dựa trên `start_time + duration`.

**Files liên quan:**

- `scripts/add-duration-to-movie.sql` - Script SQL thuần
- `scripts/add-duration-migration.js` - Script Node.js với logic thông minh
- `scripts/README_DURATION_MIGRATION.md` - Hướng dẫn chi tiết

**Cách thực hiện:**

```bash
cd back-end
node scripts/add-duration-migration.js
```

**Thay đổi trong code:**

- Cập nhật `src/models/Movie.js` - Thêm field duration
- Cập nhật `src/services/selling-service.js` - Tính toán end_time từ duration

**Lưu ý:** Backup database trước khi chạy migration!

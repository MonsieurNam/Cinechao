# 🎬 Dự án Movie Theater - Cấu trúc thư mục FE

Dưới đây là hướng dẫn cấu trúc thư mục `src/` cho team frontend. Cấu trúc theo hướng **Feature-based Modular**, phù hợp cho dự án lớn, dễ mở rộng, dễ maintain, và bám sát tài liệu SRS.

---

## 📁 Cấu trúc chính

src/
├── app/ # Cấu hình app: router, redux store,...
├── assets/ # Hình ảnh, font, icon...
├── components/ # Component tái sử dụng (Button, Modal, Table,...)
├── constants/ # Các hằng số dùng chung: routePath, role, status,...
├── features/ # Các module chức năng chính
├── hooks/ # Các custom hooks toàn app
├── layouts/ # Layouts như AdminLayout, GuestLayout,...
├── pages/ # Nếu dùng router theo dạng page dir (nếu không dùng routes/)
├── services/ # Gọi API không thuộc feature cụ thể
├── types/ # Global types: User, Ticket, etc.
└── utils/ # Các hàm tiện ích: formatCurrency, debounce, validate,...

---

## 📦 `features/` – Theo chức năng chính

features/
├── auth/ # Đăng nhập / đăng ký
├── booking/ # Đặt vé cho member (3.1.4)
├── selling/ # Bán vé cho nhân viên (3.1.5)
├── management/ # Quản lý khuyến mãi, phòng chiếu, phim, vé...
│ ├── tickets/
│ ├── movies/
│ ├── promotions/
│ └── cinemaRooms/
├── users/ # Quản lý user: Member, Employee, Admin
│ ├── members/
│ ├── employees/
│ └── admin/

Trong mỗi module có thể chứa:

components/ # Component UI cục bộ  
pages/ # Màn hình chính  
hooks/ # Logic cụ thể cho chức năng  
services/ # API call riêng cho module  
types.ts # Interface của riêng module

---

## 🔄 Ví dụ cụ thể – `features/booking/`

features/booking/
├── pages/
│ ├── SelectShowtimePage.tsx
│ ├── SelectSeatPage.tsx
│ ├── ConfirmBookingPage.tsx
│ └── TicketInfoPage.tsx
├── components/
│ ├── SeatItem.tsx
│ └── SeatMap.tsx
├── hooks/
│ └── useSelectSeat.ts
├── services/
│ └── bookingAPI.ts
└── types.ts

---

## 👨‍💻 Ghi chú cho dev mới

- **Luôn tạo `README.md` trong folder feature** nếu logic phức tạp.
- Gọi API? → Tạo file `services/[feature]API.ts`
- Dùng hook riêng? → Tạo `hooks/useXyz.ts`
- Cần type riêng? → Tạo `types.ts` trong feature đó.

---

## 📌 Nguyên tắc tổng quát

| Tên thư mục | Dùng cho gì?                                   |
| ----------- | ---------------------------------------------- |
| components/ | Reusable UI components (Button, Modal, ...)    |
| features/   | Chức năng chính, tương ứng module trong SRS    |
| layouts/    | UI khung, gắn route / menu / role              |
| services/   | API toàn cục hoặc không thuộc feature cụ thể   |
| constants/  | Enum, hằng số, regex, role, routePath          |
| utils/      | Hàm tiện ích (ví dụ: `formatDate`, `debounce`) |
| types/      | Type toàn hệ thống                             |

---

## 🧭 Gợi ý đặt tên nhất quán

| Loại tệp / thư mục | Quy tắc đặt tên               |
| ------------------ | ----------------------------- |
| Thư mục feature    | `camelCase` hoặc `kebab-case` |
| Component UI       | `PascalCase` (VD: `SeatItem`) |
| Hook               | `useXyz.ts`                   |
| API service        | `xxxAPI.ts`                   |
| Type file          | `types.ts`                    |

---

## 📚 Tham khảo thêm

- Tài liệu SRS: `Movie Theater_SRS_v1.2.pdf`
- Các Use Case mapping nằm trong `features/` tương ứng theo `3.1.x`

---

**🔥 Ghi nhớ:**  
Mọi chức năng đều nằm trong `features/`.  
Nếu bạn không biết code nên đặt ở đâu, hãy hỏi:  
**"Nó thuộc tính năng nào trong rạp chiếu phim?"**  
→ đó là nơi đúng để đặt.

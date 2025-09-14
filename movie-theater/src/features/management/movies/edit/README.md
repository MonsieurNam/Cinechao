# Edit Movie Form với Save Changes

## Tính năng mới: Save Changes

Form edit movie hiện tại đã được cải tiến với tính năng **Save Changes** cho phép người dùng lưu thay đổi ngay lập tức mà không cần phải đi qua tất cả các bước.

### Cách hoạt động

1. **Nút Save Changes**: Xuất hiện bên trái nút "Next" trong mode edit
2. **Trạng thái Disabled**: Nút sẽ bị disable khi không có thay đổi nào
3. **Theo dõi thay đổi**: Hệ thống tự động so sánh dữ liệu hiện tại với dữ liệu gốc
4. **Lưu ngay lập tức**: Khi bấm Save Changes, thay đổi sẽ được lưu ngay

### Các trường được theo dõi thay đổi

- **Basic Information**: title, director, duration, ageRating
- **Content & Media**: content, trailer, cast, fromDate, toDate
- **Genre & Version**: genres, version
- **Images**: poster, banner (khi upload file mới)

### Luồng hoạt động

1. **Khởi tạo**: Dữ liệu gốc được lưu trữ khi component mount
2. **Theo dõi**: Mỗi khi user thay đổi input, hệ thống so sánh với dữ liệu gốc
3. **Hiển thị**: Nút Save Changes được enable/disable dựa trên việc có thay đổi hay không
4. **Lưu**: Khi bấm Save Changes, API update được gọi ngay lập tức
5. **Cập nhật**: Sau khi lưu thành công, dữ liệu gốc được cập nhật

### Cấu trúc code

#### MovieFormTabs.tsx

- Thêm props `onSaveChanges` và `hasChanges`
- Hiển thị nút Save Changes cho mode edit
- Styling phù hợp với design system

#### EditMovieFormWithTabs.tsx

- Thêm state `originalData` để lưu dữ liệu gốc
- Hàm `hasChanges()` để so sánh thay đổi
- Hàm `handleSaveChanges()` để xử lý lưu thay đổi
- Logic theo dõi thay đổi real-time

### Lợi ích

1. **UX tốt hơn**: User có thể lưu thay đổi bất cứ lúc nào
2. **Tiết kiệm thời gian**: Không cần đi qua tất cả các bước
3. **An toàn**: Chỉ lưu khi có thay đổi thực sự
4. **Feedback rõ ràng**: Nút disabled khi không có thay đổi

### Debug

Để debug tính năng này, console sẽ hiển thị:

- Thông tin về các trường đã thay đổi
- So sánh dữ liệu gốc và hiện tại
- Trạng thái của file upload

### Sử dụng

```tsx
<EditMovieFormWithTabs
  initialData={movieData}
  onCancel={handleCancel}
  movieId={movieId}
  isLoading={loading}
/>
```

Tính năng sẽ tự động hoạt động khi component được render trong mode edit.

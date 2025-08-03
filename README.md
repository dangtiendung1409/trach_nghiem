# Ứng dụng Trắc nghiệm

Ứng dụng web làm trắc nghiệm với khả năng nhúng file JSON, được xây dựng bằng HTML, CSS, JavaScript và Bootstrap.

## Tính năng

- ✅ Tải file JSON chứa câu hỏi trắc nghiệm
- ✅ Tạo bài trắc nghiệm mẫu
- ✅ Giao diện hiện đại và responsive
- ✅ Điều hướng câu hỏi dễ dàng
- ✅ Thanh tiến độ trực quan
- ✅ Tính điểm và hiển thị kết quả
- ✅ Xem lại đáp án chi tiết
- ✅ Hỗ trợ điều khiển bằng bàn phím
- ✅ Thông báo toast
- ✅ Hiệu ứng animation đẹp mắt
- ✅ **Công cụ kiểm tra JSON** (mới)
- ✅ **Thông báo lỗi chi tiết** (mới)

## Cách sử dụng

### 1. Mở ứng dụng

- Mở file `index.html` trong trình duyệt web
- Hoặc sử dụng live server để chạy ứng dụng

### 2. Tải bài trắc nghiệm

Có 2 cách để có bài trắc nghiệm:

**Cách 1: Tải file JSON**

- Click vào "Chọn file" và chọn file JSON
- Click "Bắt đầu làm bài"

**Cách 2: Tạo bài mẫu**

- Click "Tạo bài mẫu" để sử dụng bài có sẵn
- Click "Bắt đầu làm bài"

### 3. Làm bài trắc nghiệm

- Đọc câu hỏi và chọn đáp án
- Sử dụng nút "Trước/Tiếp" để điều hướng
- Hoặc sử dụng phím mũi tên ← → để di chuyển
- Sử dụng phím 1, 2, 3, 4 để chọn đáp án
- Nhấn Enter để nộp bài (khi đã trả lời hết)

### 4. Xem kết quả

- Sau khi nộp bài, xem điểm số và thống kê
- Click "Xem lại đáp án" để xem chi tiết
- Click "Làm lại" để làm lại bài

## Cấu trúc file JSON

File JSON phải có cấu trúc như sau:

```json
{
  "title": "Tiêu đề bài trắc nghiệm",
  "description": "Mô tả bài trắc nghiệm",
  "timeLimit": 30,
  "questions": [
    {
      "id": 1,
      "question": "Nội dung câu hỏi?",
      "options": ["Đáp án A", "Đáp án B", "Đáp án C", "Đáp án D"],
      "correctAnswer": 0,
      "explanation": "Giải thích đáp án (tùy chọn)"
    }
  ]
}
```

### Giải thích các trường:

- `title`: Tiêu đề bài trắc nghiệm
- `description`: Mô tả bài trắc nghiệm
- `timeLimit`: Thời gian làm bài (phút, tùy chọn)
- `questions`: Mảng các câu hỏi
  - `id`: ID câu hỏi
  - `question`: Nội dung câu hỏi
  - `options`: Mảng 4 đáp án
  - `correctAnswer`: Index của đáp án đúng (0-3)
  - `explanation`: Giải thích đáp án (tùy chọn)

## 🔧 Công cụ kiểm tra JSON

Nếu gặp lỗi khi tải file JSON, hãy sử dụng công cụ kiểm tra:

1. Mở file `json-validator.html` trong trình duyệt
2. Dán JSON vào ô nhập liệu
3. Click "Kiểm tra" để xem lỗi chi tiết
4. Sử dụng "Format" để format JSON đẹp hơn
5. Tải xuống file JSON đã kiểm tra

### Các lỗi thường gặp:

- **Lỗi cú pháp JSON**: Dấu phẩy, ngoặc không đúng
- **Thiếu trường bắt buộc**: `questions`, `question`, `options`, `correctAnswer`
- **Sai kiểu dữ liệu**: `correctAnswer` phải là số, `options` phải là mảng
- **Đáp án rỗng**: Các đáp án không được để trống
- **Index không hợp lệ**: `correctAnswer` phải từ 0 đến số đáp án - 1

## Điều khiển bằng bàn phím

- **← →**: Di chuyển giữa các câu hỏi
- **1, 2, 3, 4**: Chọn đáp án tương ứng
- **Enter**: Nộp bài (khi đã trả lời hết)

## Thư viện sử dụng

- **Bootstrap 5.3.0**: Framework CSS
- **Font Awesome 6.0.0**: Icon library
- **Vanilla JavaScript**: Logic xử lý

## Cấu trúc file

```
├── index.html              # File HTML chính
├── styles.css              # File CSS tùy chỉnh
├── script.js               # File JavaScript
├── sample-quiz.json        # File JSON mẫu (lịch sử)
├── simple-quiz.json        # File JSON mẫu đơn giản
├── json-validator.html     # Công cụ kiểm tra JSON
└── README.md               # Hướng dẫn sử dụng
```

## Tính năng nâng cao

### Responsive Design

- Tương thích với mọi kích thước màn hình
- Giao diện tối ưu cho mobile

### Animation & Effects

- Hiệu ứng fade-in khi tải trang
- Animation hover cho các nút và option
- Transition mượt mà

### User Experience

- Toast notification cho các hành động
- Confirm dialog khi nộp bài chưa hoàn thành
- Progress bar trực quan
- **Thông báo lỗi chi tiết với vị trí lỗi**

### Debug & Validation

- **Công cụ kiểm tra JSON riêng biệt**
- **Hiển thị lỗi chi tiết với dòng, cột**
- **Auto-format JSON**
- **Tải xuống file đã kiểm tra**

## Tùy chỉnh

### Thay đổi màu sắc

Chỉnh sửa file `styles.css`:

```css
:root {
  --primary-color: #667eea;
  --secondary-color: #764ba2;
  --success-color: #56ab2f;
  --danger-color: #dc3545;
}
```

### Thêm câu hỏi mới

Tạo file JSON mới theo cấu trúc đã định và tải vào ứng dụng.

## Hỗ trợ

Nếu gặp vấn đề hoặc có câu hỏi, vui lòng kiểm tra:

1. **Sử dụng JSON Validator**: Mở `json-validator.html` để kiểm tra file JSON
2. **Kiểm tra Console**: Mở Developer Tools (F12) để xem lỗi chi tiết
3. **File JSON có đúng cấu trúc không**: Tham khảo cấu trúc mẫu
4. **Trình duyệt có hỗ trợ JavaScript không**: Thử trình duyệt khác
5. **File có được tải đúng không**: Kiểm tra định dạng file

### Các file mẫu để test:

- `simple-quiz.json`: Bài trắc nghiệm đơn giản 3 câu
- `sample-quiz.json`: Bài trắc nghiệm lịch sử 10 câu

## Phiên bản

- **Version**: 1.1.0
- **Ngày tạo**: 2024
- **Tác giả**: AI Assistant

---

**Lưu ý**: Ứng dụng này hoạt động hoàn toàn ở client-side, không cần server. Tất cả dữ liệu được xử lý trong trình duyệt.

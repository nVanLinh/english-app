# Copilot Instructions for Do_an_FE

## Mục đích dự án

Đây là dự án web học tiếng Anh, sử dụng ReactJS (Ant Design UI)

## Quy tắc code

- Sử dụng React functional components.
- Ưu tiên Ant Design cho UI (Button, Card, Avatar, Typography, Row, Col, Carousel...).
- Trang web có 2 vai trò là người dùng (học viên) và quản trị viên.
- Sử dụng className cho styling, có thể dùng TailwindCSS hoặc CSS module nếu cần.
- Đặt tên biến và hàm dùng `camelCase`, component dùng `PascalCase`.
- Đảm bảo code dễ mở rộng, dễ bảo trì.
- Không để console.log trong production.
- Đảm bảo responsive cho mọi component.

## Quy tắc commit

- Viết commit message ngắn gọn, rõ ràng, tiếng Anh.
- Ví dụ: `feat: add testimonial section`, `fix: responsive for course cards`

## Quy tắc bổ sung

- Khi thêm trang mới, tạo file trong thư mục `src/pages`.
- Khi thêm component dùng lại, tạo trong `src/components`.
- Khi thêm API, tạo file trong `src/api`.
- Khi thêm style, ưu tiên dùng className hoặc tạo file trong `src/styles`.

## Lệnh chạy dự án

- Để chạy dự án, dùng:
  ```
  npm start
  ```
- Đảm bảo script `"start"` đã được cấu hình trong `package.json`.

## Gợi ý mở rộng

- Có thể thêm chức năng đăng nhập, đăng ký, quản lý khóa học, bài kiểm tra, bảng xếp hạng.
- Có thể tích hợp thêm Redux hoặc Context API nếu cần quản lý state phức tạp.

---

\*\*Luôn tuân thủ các quy tắc trên khi tạo, sửa hoặc review code

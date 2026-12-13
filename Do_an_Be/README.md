# Backend Do_an_BE

## Thiết lập môi trường

1. Cài đặt các package cần thiết:
   ```bash
   npm install express pg dotenv
   ```
2. Sửa file `.env` với thông tin kết nối PostgreSQL:
   ```env
   DATABASE_URL=postgresql://username:password@localhost:5432/dbname
   ```
3. Chạy server:
   ```bash
   npm start
   ```

## Kiểm tra kết nối database

- Truy cập `http://localhost:3001/` để kiểm tra kết nối PostgreSQL.

import express from 'express';
import dotenv from 'dotenv';
import sequelize from './config/database.js';
import cors from 'cors';
import routes from './routes/index.js';

dotenv.config();

const app = express();
const port = process.env.PORT;

// 🟢 CORS phải đặt TRƯỚC routes
app.use(cors());

// Middleware để đọc JSON body
app.use(express.json());

// Route test backend
app.get('/', (req, res) => {
  res.send('Backend is running!');
});

routes(app);

// Route test API
app.get('/api/test', (req, res) => {
  res.json({ message: 'API is working!' });
});


//Kết nối DB và khởi động server

(
  async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ Đã kết nối tới PostgreSQL thành công');

    app.listen(port, () => {
      console.log(`🚀 Server chạy tại http://localhost:${port}`);
    });
  } catch (error) {
    console.error('❌ Kết nối DB thất bại:', error);
  }
}
)(); 

// IIFE: Immediately Invoked Function Expression
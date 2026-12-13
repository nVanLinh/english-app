import express from "express";
import { getProgressOverviewController, getAllProgressController } from "../controllers/progressController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

// Tổng quan tiến độ học tập của user (theo course hoặc tất cả course đã ghi danh)
router.get('/overview', authMiddleware, getProgressOverviewController);

// Lấy tất cả progress records cho dashboard (admin)
router.get('/all', authMiddleware, getAllProgressController);

export default router;
import express from "express";
import {
  getFlashcardStatsController,
  getLearningVocabularySetsController,
  updateFlashcardProgressController,
  startLearningVocabularySetController,
  getFlashcardProgressByVocabularySetController,
} from "../controllers/flashcardProgressController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

// Tất cả routes đều cần authentication
router.use(authMiddleware);

// Lấy thống kê học từ vựng của user
router.get("/stats", getFlashcardStatsController);

// Lấy danh sách bộ từ vựng đang học
router.get("/learning-sets", getLearningVocabularySetsController);

// Cập nhật trạng thái học từ vựng
router.post("/update-progress", updateFlashcardProgressController);

// Bắt đầu học bộ từ vựng mới
router.post("/start-learning", startLearningVocabularySetController);

// Lấy trạng thái học tập của flashcards trong một bộ từ vựng
router.get("/vocabulary-set/:vocabularySetId", getFlashcardProgressByVocabularySetController);

export default router;

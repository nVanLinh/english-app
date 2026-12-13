import express from "express";
import { createFlashcardController, deleteFlashcardController, getFlashcardByIdController, getFlashcardsByVocabularySetIdController, getFlashcardsController, updateFlashcardController, exportFlashcardsToExcelController, importFlashcardsFromExcelController } from "../controllers/flashcardController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import multer from "multer";

const router = express.Router();

// Configure multer for file upload
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' ||
        file.mimetype === 'application/vnd.ms-excel') {
      cb(null, true);
    } else {
      cb(new Error('Chỉ chấp nhận file Excel (.xlsx, .xls)'), false);
    }
  }
});

router.post('/getAllFlashcard', authMiddleware, getFlashcardsController);

router.get('/:id/getDetailFlashcard', authMiddleware, getFlashcardByIdController);

router.get('/:vocabulary_set_id/byVocabularySet', authMiddleware, getFlashcardsByVocabularySetIdController);

router.post('/createFlashcard', authMiddleware, createFlashcardController);

router.put('/:id/updateFlashcard', authMiddleware, updateFlashcardController);

router.delete('/:id/deleteFlashcard', authMiddleware, deleteFlashcardController);

// Export and Import routes
router.post('/export-excel', authMiddleware, exportFlashcardsToExcelController);

router.post('/import-excel', authMiddleware, upload.single('file'), importFlashcardsFromExcelController);

export default router;
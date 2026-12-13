import express from "express";
import multer from "multer";
import { createExerciseQuestionController, deleteExerciseQuestionController, getAllExerciseQuestionsController, getExerciseQuestionByIdController, updateExerciseQuestionController, exportExerciseQuestionsToExcelController, importExerciseQuestionsFromExcelController } from "../controllers/exerciseQuestionController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

// Cấu hình multer để xử lý file upload
const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' || 
        file.mimetype === 'application/vnd.ms-excel') {
      cb(null, true);
    } else {
      cb(new Error('Chỉ cho phép file Excel (.xlsx, .xls)'), false);
    }
  }
});

const router = express.Router();

router.post('/getAllExerciseQuestions', getAllExerciseQuestionsController);

router.get('/:id/getExerciseQuestionById', getExerciseQuestionByIdController);

router.post('/createExerciseQuestion', authMiddleware, createExerciseQuestionController);

router.put('/:id/updateExerciseQuestion', authMiddleware, updateExerciseQuestionController);

router.delete('/:id/deleteExerciseQuestion', authMiddleware, deleteExerciseQuestionController);

// Export và Import Excel routes
router.post('/export-excel', authMiddleware, exportExerciseQuestionsToExcelController);

router.post('/import-excel', authMiddleware, upload.single('file'), importExerciseQuestionsFromExcelController);

export default router;

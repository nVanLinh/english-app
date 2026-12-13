import express from 'express';
import multer from 'multer';
import { 
  createPlacementTestQuestionController, 
  deletePlacementTestQuestionController, 
  getPlacementTestQuestionByIdController, 
  getPlacementTestQuestionsController, 
  updatePlacementTestQuestionController,
  exportPlacementTestQuestionsToExcelController,
  importPlacementTestQuestionsFromExcelController,
  exportPlacementTestTemplateController
} from '../controllers/placementTestQuestionController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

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

router.post('/getAllPlacementTestQuestions', getPlacementTestQuestionsController);

// API để lấy câu hỏi placement test cho student (không cần auth)
router.post('/getQuestionsForTest', getPlacementTestQuestionsController);

router.get('/:id/getDetailPlacementTestQuestion', getPlacementTestQuestionByIdController);

router.post('/createPlacementTestQuestion', authMiddleware, createPlacementTestQuestionController);

router.put('/:id/updatePlacementTestQuestion', authMiddleware, updatePlacementTestQuestionController);

router.delete('/:id/deletePlacementTestQuestion', authMiddleware, deletePlacementTestQuestionController);

// Export và Import Excel routes
router.get('/export-template', authMiddleware, exportPlacementTestTemplateController);

router.post('/export-excel', authMiddleware, exportPlacementTestQuestionsToExcelController);

router.post('/import-excel', authMiddleware, upload.single('file'), importPlacementTestQuestionsFromExcelController);

export default router;

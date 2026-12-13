import express from 'express';
import { 
  createPlacementTestResultController, 
  getPlacementTestResultByUserIdController,
  getPlacementTestResultByIdController,
  getAllPlacementTestResultsController,
  reviewPlacementTestResultController,
} from '../controllers/placementTestResultController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

// Submit placement test result
router.post('/submit', authMiddleware, createPlacementTestResultController);

// Get all placement test results with pagination
router.post('/getAllPlacementTestResults', authMiddleware, getAllPlacementTestResultsController);

// Get placement test results by user ID
router.get('/user/:user_id', authMiddleware, getPlacementTestResultByUserIdController);

// Get placement test result by ID
router.get('/:id', authMiddleware, getPlacementTestResultByIdController);

// Admin chấm điểm bài viết test đầu vào
router.put('/:id/review', authMiddleware, reviewPlacementTestResultController);


export default router;

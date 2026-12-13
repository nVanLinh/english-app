import express from 'express';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { 
  getDashboardStatsController,
  getPopularExercisesController,
  getPopularCoursesController,
  getAllUsersForDashboard,
  getAllEnrollmentsForDashboard,
  getAllCoursesForDashboard,
  getAllLessonsForDashboard,
  getAllPlacementTestResultsForDashboard,
  getAllVocabularySetsForDashboard,
  getAllFlashcardsForDashboard,
  getAllNewsForDashboard
} from '../controllers/dashboardController.js';

const router = express.Router();

// Dashboard statistics routes
router.get('/stats', authMiddleware, getDashboardStatsController);
router.get('/popular-exercises', authMiddleware, getPopularExercisesController);
router.get('/popular-courses', authMiddleware, getPopularCoursesController);

// Dashboard detail routes
router.get('/users', authMiddleware, getAllUsersForDashboard);
router.get('/enrollments', authMiddleware, getAllEnrollmentsForDashboard);
router.get('/courses', authMiddleware, getAllCoursesForDashboard);
router.get('/lessons', authMiddleware, getAllLessonsForDashboard);
router.get('/placement-test-results', authMiddleware, getAllPlacementTestResultsForDashboard);
router.get('/vocabulary-sets', authMiddleware, getAllVocabularySetsForDashboard);
router.get('/flashcards', authMiddleware, getAllFlashcardsForDashboard);
router.get('/news', authMiddleware, getAllNewsForDashboard);

export default router;
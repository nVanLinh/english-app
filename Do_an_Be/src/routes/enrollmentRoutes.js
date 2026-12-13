import { checkEnrollmentStatusController, getMyCoursesController, getEnrollmentCountByCourseController, getCourseEvaluationController } from '../controllers/enrollmentController.js';
import express from 'express';
import { createEnrollmentController, getEnrollmentsController, getAllEnrollmentsController, getEnrollmentByIdController, updateEnrollmentController, deleteEnrollmentController } from '../controllers/enrollmentController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/getAllEnrollments', authMiddleware, getAllEnrollmentsController);

router.get('/:id/getDetailEnrollment', authMiddleware, getEnrollmentByIdController);

router.post('/createEnrollment', authMiddleware, createEnrollmentController);

router.put('/:id/updateEnrollment', authMiddleware, updateEnrollmentController);

router.delete('/:id/deleteEnrollment', authMiddleware, deleteEnrollmentController);

router.get('/checkEnrollmentStatus', authMiddleware, checkEnrollmentStatusController);

// My courses of current user
router.get('/my-courses', authMiddleware, getMyCoursesController);

// Get enrollment count by course
router.get('/count-by-course/:courseId', authMiddleware, getEnrollmentCountByCourseController);

// Get course evaluation (average score and evaluation)
router.get('/evaluation/:courseId', authMiddleware, getCourseEvaluationController);

export default router;

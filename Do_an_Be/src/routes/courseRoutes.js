import express from 'express';
import { createCourseController, deleteCourseController, getCourseByIdController, getCoursesController, updateCourseController, getLatestCoursesController } from '../controllers/courseController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/getAllCourses', getCoursesController);

router.get('/latestCourses', getLatestCoursesController);

router.get('/:id/getDetailCourse', getCourseByIdController);

router.post('/createCourse', authMiddleware, createCourseController);

router.put('/:id/updateCourse', authMiddleware, updateCourseController);

router.delete('/:id/deleteCourse', authMiddleware, deleteCourseController);

export default router;
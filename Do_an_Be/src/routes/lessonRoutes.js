import express from "express";
import { createLessonController, deleteLessonController, getLessonByIdController, getLessonsByCourseIdController, getLessonsController, updateLessonController } from "../controllers/lessonController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post('/getAllLessons', authMiddleware, getLessonsController);

router.get('/:course_id/byCourse', getLessonsByCourseIdController);

router.get('/:id/getDetailLesson', authMiddleware, getLessonByIdController);

router.post('/createLesson', authMiddleware, createLessonController);

router.put('/:id/updateLesson', authMiddleware, updateLessonController);

router.delete('/:id/deleteLesson', authMiddleware, deleteLessonController);

export default router;
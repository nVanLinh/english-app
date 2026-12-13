import express from 'express';
import { createExerciseController, deleteExerciseController, getExerciseByIdController, getExercisesByLessonIdController, getExercisesController, updateExerciseController } from '../controllers/exerciseController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/getAllExercises', getExercisesController);

router.get('/:id/getDetailExercise', getExerciseByIdController);

router.get('/:lesson_id/byLesson', getExercisesByLessonIdController);

router.post('/createExercise', authMiddleware, createExerciseController);

router.put('/:id/updateExercise', authMiddleware, updateExerciseController);

router.delete('/:id/deleteExercise', authMiddleware, deleteExerciseController);

export default router;
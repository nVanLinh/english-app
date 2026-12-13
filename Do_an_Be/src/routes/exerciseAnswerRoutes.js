import express from "express";
import { createExerciseAnswerController, deleteExerciseAnswerController, getExerciseAnswerByIdController, getExerciseAnswersController, updateExerciseAnswerController, getExerciseAnswersByUserAndExerciseController, deleteExerciseAnswersByUserAndExerciseController } from "../controllers/exerciseAnswerController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post('/getAllExerciseAnswers', getExerciseAnswersController);

router.get('/:id/getDetailExerciseAnswer', getExerciseAnswerByIdController);

router.post('/createExerciseAnswer', authMiddleware, createExerciseAnswerController);

router.put('/:id/updateExerciseAnswer', authMiddleware, updateExerciseAnswerController);

router.delete('/:id/deleteExerciseAnswer', authMiddleware, deleteExerciseAnswerController);

// Routes mới cho LessonPage
router.get('/:userId/:exerciseId/getAnswersByUserAndExercise', authMiddleware, getExerciseAnswersByUserAndExerciseController);
router.delete('/:userId/:exerciseId/deleteAnswersByUserAndExercise', authMiddleware, deleteExerciseAnswersByUserAndExerciseController);

export default router;
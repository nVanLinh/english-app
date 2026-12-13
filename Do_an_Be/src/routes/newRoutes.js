import express from "express";
import { createNewController, deleteNewController, getNewByIdController, getNewBySlugController, getNewsController, getPublishedNewsController, updateNewController } from "../controllers/newController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post('/getAllNews', authMiddleware, getNewsController);

// Route cho học viên - không cần auth, chỉ lấy tin đã xuất bản
router.post('/getPublishedNews', getPublishedNewsController);

router.get('/:id/getDetailNews', authMiddleware, getNewByIdController);

router.get('/slug/:slug', getNewBySlugController);

router.post('/createNews', authMiddleware, createNewController);

router.put('/:id/updateNews', authMiddleware, updateNewController);

router.delete('/:id/deleteNews', authMiddleware, deleteNewController);

export default router;
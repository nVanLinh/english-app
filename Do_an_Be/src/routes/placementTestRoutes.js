import express from 'express';
import { 
  createPlacementTestController, 
  deletePlacementTestController, 
  getPlacementTestByIdController, 
  getPlacementTestsController, 
  updatePlacementTestController 
} from '../controllers/placementTestController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/getAllPlacementTests', getPlacementTestsController);

router.get('/:id/getDetailPlacementTest', getPlacementTestByIdController);

router.post('/createPlacementTest', authMiddleware, createPlacementTestController);

router.put('/:id/updatePlacementTest', authMiddleware, updatePlacementTestController);

router.delete('/:id/deletePlacementTest', authMiddleware, deletePlacementTestController);

export default router;

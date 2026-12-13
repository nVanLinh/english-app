import express from "express";
import { createVocabularySetController, deleteVocabularySetController, getVocabularySetByIdController, getVocabularySetsController, updateVocabularySetController } from "../controllers/vocabularySetController.js";

const router = express.Router();

router.post('/getAllVocabularySet', getVocabularySetsController);

router.get('/:id/getVocabularySetById', getVocabularySetByIdController);

router.post('/createVocabularySet', createVocabularySetController);

router.put('/:id/updateVocabularySet', updateVocabularySetController);

router.delete('/:id/deleteVocabularySet', deleteVocabularySetController);

export default router;
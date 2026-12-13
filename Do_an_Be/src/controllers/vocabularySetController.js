import { createVocabularySetService, deleteVocabularySetService, getVocabularySetByIdService, getVocabularySetsService, updateVocabularySetService } from "../services/vocabularySetService.js";

export const getVocabularySetsController = async (req, res) => {
  try {
    const result = await getVocabularySetsService(req.body);
    return res.json(result);
  } catch (err) {
    return res.status(500).json({
      message: err.message || 'Internal Server Error',
      status: 'err'
    });
  }
};

// GET by id
export const getVocabularySetByIdController = async (req, res) => {
  try {
    const result = await getVocabularySetByIdService(req.params.id);
    return res.json(result);
  } catch (err) {
    return res.status(500).json({
      message: err.message || 'Internal Server Error',
      status: 'err'
    });
  }
};

// POST
export const createVocabularySetController = async (req, res) => {
  try {
    const result = await createVocabularySetService(req.body);
    res.status(201).json(result);
  } catch (err) {
    return res.status(500).json({
      message: err.message || 'Internal Server Error',
      status: 'err'
    });
  }
};

// PUT
export const updateVocabularySetController = async (req, res) => {
  try {
    const result = await updateVocabularySetService(req.params.id, req.body);
    return res.json(result);
  } catch (err) {
    return res.status(500).json({
      message: err.message || 'Internal Server Error',
      status: 'err'
    });
  }
};

// DELETE
export const deleteVocabularySetController = async (req, res) => {
  try {
    const result = await deleteVocabularySetService(req.params.id);
    return res.json(result);
  } catch (err) {
    return res.status(500).json({
      message: err.message || 'Internal Server Error',
      status: 'err'
    });
  }
};
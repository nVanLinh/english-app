import { createFlashcardService, deleteFlashcardService, getFlashcardByIdService, getFlashcardsByVocabularySetIdService, getFlashcardsService, updateFlashcardService, exportFlashcardsToExcelService, importFlashcardsFromExcelService } from "../services/flashcardService.js";

export const getFlashcardsController = async (req, res) => {
  try {
    const response = await getFlashcardsService(req.body);
    return res.json(response);
  } catch (error) {
    return res.status(500).json({
      message: error.message || 'Internal Server Error',
      status: 'err'
    });
  }
}

export const getFlashcardByIdController = async (req, res) => {
  try {
    const { id } = req.params;
    const response = await getFlashcardByIdService(id);
    return res.json(response);
  } catch (error) {
    return res.status(500).json({
      message: error.message || 'Internal Server Error',
      status: 'err'
    });
  }
}

export const getFlashcardsByVocabularySetIdController = async (req, res) => {
  try {
    const { vocabulary_set_id } = req.params;
    const result = await getFlashcardsByVocabularySetIdService(vocabulary_set_id);
    return res.json(result);
  } catch (err) {
    return res.status(400).json({
      message: err.message
    });
  }
}

export const createFlashcardController = async (req, res) => {
  try {
    const { vocabulary_set_id, word, definition } = req.body
    if (vocabulary_set_id && word && definition) {
      const response = await createFlashcardService(req.body);
      return res.json(response);
    } else {
      return res.status(400).json({
        status: 'err',
        message: "Tham số là bắt buộc"
      });
    }
  } catch (error) {
    return res.status(500).json({
      message: error.message || 'Internal Server Error',
      status: 'err'
    });
  }
}

export const updateFlashcardController = async (req, res) => {
  try {
    const { id } = req.params
    const data = req.body
    if (id) {
      const response = await updateFlashcardService(id, data);
      if (response) {
        return res.json(response);
      } else {
        return res.status(500).json({
          status: 'err',
          message: 'Internal Server Error'
        })
      }
    }
  } catch (error) {
    return res.status(500).json({
      message: error.message || 'Internal Server Error',
      status: 'err'
    });
  }
}

export const deleteFlashcardController = async (req, res) => {
  try {
    const { id } = req.params;
    if (id) {
      const response = await deleteFlashcardService(id);
      if (response) {
        return res.json(response);
      } else {
        return res.status(500).json({
          status: 'err',
          message: 'Internal Server Error'
        });
      }
    }
  } catch (error) {
    return res.status(500).json({
      message: error.message || 'Internal Server Error',
      status: 'err'
    });
  }
}

// Export Excel controller
export const exportFlashcardsToExcelController = async (req, res) => {
  try {
    const response = await exportFlashcardsToExcelService(req.body);

    // Set headers for file download
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(response.filename)}"`);
    res.setHeader('Content-Length', response.data.length);

    // Send buffer directly
    res.end(response.data);
  } catch (error) {
    return res.status(500).json({
      message: error.message || 'Internal Server Error',
      status: 'err'
    });
  }
};

// Import Excel controller
export const importFlashcardsFromExcelController = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        status: 'err',
        message: 'Không có file được upload'
      });
    }

    const response = await importFlashcardsFromExcelService(req.file.buffer);
    return res.json(response);
  } catch (error) {
    return res.status(500).json({
      message: error.message || 'Internal Server Error',
      status: 'err'
    });
  }
};

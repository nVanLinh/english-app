import { 
  createPlacementTestQuestionService, 
  deletePlacementTestQuestionService, 
  getPlacementTestQuestionByIdService, 
  getPlacementTestQuestionsService, 
  updatePlacementTestQuestionService,
  exportPlacementTestQuestionsToExcelService,
  importPlacementTestQuestionsFromExcelService,
  exportPlacementTestTemplateService
} from "../services/placementTestQuestionService.js";

export const getPlacementTestQuestionsController = async (req, res) => {
  try {
    const response = await getPlacementTestQuestionsService(req.body);
    return res.json(response);
  } catch (error) {
    return res.status(500).json({
      message: error.message || 'Internal Server Error',
      status: 'err'
    });
  }
}

export const getPlacementTestQuestionByIdController = async (req, res) => {
  try {
    const { id } = req.params;
    const response = await getPlacementTestQuestionByIdService(id);
    return res.json(response);
  } catch (error) {
    return res.status(500).json({
      message: error.message || 'Internal Server Error',
      status: 'err'
    });
  }
}

export const createPlacementTestQuestionController = async (req, res) => {
  try {
    const { placement_test_id, question_text, correct_answer, question_type } = req.body;
    if (placement_test_id && question_text && (question_type === 'writing' || correct_answer)) {
      const response = await createPlacementTestQuestionService(req.body);
      return res.json(response);
    } else {
      return res.status(400).json({
        status: 'err',
        message: "placement_test_id, question_text và correct_answer (nếu không phải bài viết) là bắt buộc"
      });
    }
  } catch (error) {
    return res.status(500).json({
      message: error.message || 'Internal Server Error',
      status: 'err'
    });
  }
}

export const updatePlacementTestQuestionController = async (req, res) => {
  try {
    const { id } = req.params
    const data = req.body
    if (id) {
      const response = await updatePlacementTestQuestionService(id, data);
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

export const deletePlacementTestQuestionController = async (req, res) => {
  try {
    const { id } = req.params;
    if (id) {
      const response = await deletePlacementTestQuestionService(id);
      if (response) {
        return res.json(response);
      } else {
        return res.status(500).json({
          status: 'err',
          message: 'Internal Server Error'
        });
      }
    } else {
      return res.status(500).json({
        status: 'err',
        message: 'Placement Test Question ID is required'
      });
    }
  } catch (error) {
    return res.status(500).json({
      message: error.message || 'Internal Server Error',
      status: 'err'
    });
  }
}

// Export Excel controller
export const exportPlacementTestQuestionsToExcelController = async (req, res) => {
  try {
    const response = await exportPlacementTestQuestionsToExcelService(req.body);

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
export const importPlacementTestQuestionsFromExcelController = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        status: 'err',
        message: 'Không có file được upload'
      });
    }

    const response = await importPlacementTestQuestionsFromExcelService(req.file.buffer);
    return res.json(response);
  } catch (error) {
    return res.status(500).json({
      message: error.message || 'Internal Server Error',
      status: 'err'
    });
  }
};

export const exportPlacementTestTemplateController = async (req, res) => {
  try {
    const response = await exportPlacementTestTemplateService();
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(response.filename)}"`);
    res.setHeader('Content-Length', response.data.length);
    res.end(response.data);
  } catch (error) {
    return res.status(500).json({
      message: error.message || 'Internal Server Error',
      status: 'err'
    });
  }
};

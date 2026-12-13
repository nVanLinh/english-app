import { createExerciseQuestionService, deleteExerciseQuestionService, getAllExerciseQuestionsService, getExerciseQuestionByIdService, updateExerciseQuestionService, exportExerciseQuestionsToExcelService, importExerciseQuestionsFromExcelService } from "../services/exerciseQuestionService.js";

export const getAllExerciseQuestionsController = async (req, res) => {
  try {
    const response = await getAllExerciseQuestionsService(req.body);
    return res.json(response);
  } catch (error) {
    return res.status(500).json({
      message: error.message || 'Internal Server Error',
      status: 'err'
    });
  }
};

export const getExerciseQuestionByIdController = async (req, res) => {
  try {
    const { id } = req.params;
    const response = await getExerciseQuestionByIdService(id);
    return res.json(response);
  } catch (error) {
    return res.status(500).json({
      message: error.message || 'Internal Server Error',
      status: 'err'
    });
  }
};

export const createExerciseQuestionController = async (req, res) => {
  try {
    const { exercise_id, question_text, correct_answer, type } = req.body;
    if (exercise_id && question_text && (type === 'writing' || correct_answer)) {
      const response = await createExerciseQuestionService(req.body);
      return res.json(response);
    } else {
      return res.status(400).json({
        status: 'err',
        message: "Tham số là bắt buộc"
      })
    }
  } catch (error) {
    return res.status(500).json({
      message: error.message || 'Internal Server Error',
      status: 'err'
    });
  }
};

export const updateExerciseQuestionController = async (req, res) => {
  try {
    const { id } = req.params
    const data = req.body
    if (id) {
      const response = await updateExerciseQuestionService(id, data)
      if (response) {
        return res.json(response)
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
};

export const deleteExerciseQuestionController = async (req, res) => {
  try {
    const { id } = req.params;
    if (id) {
      const response = await deleteExerciseQuestionService(id);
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
        message: 'Exercise Question ID is required'
      });
    }
  } catch (error) {
    return res.status(500).json({
      message: error.message || 'Internal Server Error',
      status: 'err'
    });
  }
};

// Export Excel controller
export const exportExerciseQuestionsToExcelController = async (req, res) => {
  try {
    const response = await exportExerciseQuestionsToExcelService(req.body);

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
export const importExerciseQuestionsFromExcelController = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        status: 'err',
        message: 'Không có file được upload'
      });
    }

    const response = await importExerciseQuestionsFromExcelService(req.file.buffer);
    return res.json(response);
  } catch (error) {
    return res.status(500).json({
      message: error.message || 'Internal Server Error',
      status: 'err'
    });
  }
};

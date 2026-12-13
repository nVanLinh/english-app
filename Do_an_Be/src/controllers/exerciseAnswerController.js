import { createExerciseAnswerService, deleteExerciseAnswerService, getAllExerciseAnswersService, getExerciseAnswerByIdService, updateExerciseAnswerService, getExerciseAnswersByUserAndExerciseService, deleteExerciseAnswersByUserAndExerciseService } from "../services/exerciseAnswerService.js";

export const getExerciseAnswersController = async (req, res) => {
  try {
    const response = await getAllExerciseAnswersService(req.body);
    return res.json(response);
  } catch (error) {
    return res.status(500).json({
      message: error.message || 'Internal Server Error',
      status: 'err'
    });
  }
};

export const getExerciseAnswerByIdController = async (req, res) => {
  try {
    const { id } = req.params;
    const response = await getExerciseAnswerByIdService(id);
    return res.json(response);
  } catch (error) {
    return res.status(500).json({
      message: error.message || 'Internal Server Error',
      status: 'err'
    });
  }
};

export const createExerciseAnswerController = async (req, res) => {
  try {
    const { user_id, question_id } = req.body;
    if (user_id && question_id) {
      const response = await createExerciseAnswerService(req.body);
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

export const updateExerciseAnswerController = async (req, res) => {
  try {
    const { id } = req.params
    const data = req.body
    if (id) {
      const response = await updateExerciseAnswerService(id, data)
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

export const deleteExerciseAnswerController = async (req, res) => {
  try {
    const { id } = req.params;
    if (id) {
      const response = await deleteExerciseAnswerService(id);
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
        message: 'Exercise Answer ID is required'
      });
    }
  } catch (error) {
    return res.status(500).json({
      message: error.message || 'Internal Server Error',
      status: 'err'
    });
  }
};

// Lấy câu trả lời theo user và exercise
export const getExerciseAnswersByUserAndExerciseController = async (req, res) => {
  try {
    const { userId, exerciseId } = req.params;
    if (userId && exerciseId) {
      const response = await getExerciseAnswersByUserAndExerciseService(userId, exerciseId);
      return res.json(response);
    } else {
      return res.status(400).json({
        status: 'err',
        message: 'User ID và Exercise ID là bắt buộc'
      });
    }
  } catch (error) {
    return res.status(500).json({
      message: error.message || 'Internal Server Error',
      status: 'err'
    });
  }
};

// Xóa tất cả câu trả lời của user cho một exercise
export const deleteExerciseAnswersByUserAndExerciseController = async (req, res) => {
  try {
    const { userId, exerciseId } = req.params;
    if (userId && exerciseId) {
      const response = await deleteExerciseAnswersByUserAndExerciseService(userId, exerciseId);
      return res.json(response);
    } else {
      return res.status(400).json({
        status: 'err',
        message: 'User ID và Exercise ID là bắt buộc'
      });
    }
  } catch (error) {
    return res.status(500).json({
      message: error.message || 'Internal Server Error',
      status: 'err'
    });
  }
};

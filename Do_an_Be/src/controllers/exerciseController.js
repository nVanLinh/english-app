import { createExerciseService, deleteExerciseService, getExerciseByIdService, getExercisesByLessonIdService, getExercisesService, updateExerciseService } from "../services/exerciseService.js";

export const getExercisesController = async (req, res) => {
  try {
    const response = await getExercisesService(req.body);
    return res.json(response);
  } catch (error) {
    return res.status(500).json({
      message: error.message || 'Internal Server Error',
      status: 'err'
    });
  }
}

export const getExerciseByIdController = async (req, res) => {
  try {
    const { id } = req.params;
    const response = await getExerciseByIdService(id);
    return res.json(response);
  } catch (error) {
    return res.status(500).json({
      message: error.message || 'Internal Server Error',
      status: 'err'
    });
  }
}

export const getExercisesByLessonIdController = async (req, res) => {
  try {
    const { lesson_id } = req.params;
    const result = await getExercisesByLessonIdService(lesson_id);
    return res.json(result);
  } catch (err) {
    return res.status(400).json({ message: err.message });
  }
}

export const createExerciseController = async (req, res) => {
  try {
    const { lesson_id, title } = req.body;
    if (lesson_id && title) {
      const response = await createExerciseService(req.body);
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

export const updateExerciseController = async (req, res) => {
  try {
    const { id } = req.params
    const data = req.body
    if (id) {
      const response = await updateExerciseService(id, data);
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

export const deleteExerciseController = async (req, res) => {
  try {
    const { id } = req.params;
    if (id) {
      const response = await deleteExerciseService(id);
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
import { getLessonsByCourseIdService } from "../services/lessonService.js";
import { createLessonService, deleteLessonService, getLessonByIdService, getLessonsService, updateLessonService } from "../services/lessonService.js";

export const getLessonsController = async (req, res) => {
  try {
    const response = await getLessonsService(req.body);
    return res.json(response);
  } catch (error) {
    return res.status(500).json({
      message: error.message || 'Internal Server Error',
      status: 'err'
    });
  }
}

export const getLessonByIdController = async (req, res) => {
  try {
    const { id } = req.params;
    const response = await getLessonByIdService(id);
    return res.json(response);
  } catch (error) {
    return res.status(500).json({
      message: error.message || 'Internal Server Error',
      status: 'err'
    });
  }
}

export const getLessonsByCourseIdController = async (req, res) => {
  try {
    const { course_id } = req.params;
    const response = await getLessonsByCourseIdService(course_id);
    return res.json(response);
  } catch (error) {
    return res.status(500).json({
      message: error.message || 'Internal Server Error',
      status: 'err'
    });
  }
};

export const createLessonController = async (req, res) => {
  try {
    const { course_id, title } = req.body
    if (course_id && title) {
      const response = await createLessonService(req.body);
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

export const updateLessonController = async (req, res) => {
  try {
    const { id } = req.params
    const data = req.body
    if (id) {
      const response = await updateLessonService(id, data);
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

export const deleteLessonController = async (req, res) => {
  try {
    const { id } = req.params;
    if (id) {
      const response = await deleteLessonService(id);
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

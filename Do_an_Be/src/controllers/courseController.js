import { getLatestCoursesService } from "../services/courseService.js";
import { createCourseService, deleteCourseService, getCourseByIdService, getCoursesService, updateCourseService } from "../services/courseService.js";

export const getCoursesController = async (req, res) => {
  try {
    const response = await getCoursesService(req.body)
    return res.json(response)
  } catch (error) {
    return res.status(500).json({
      message: error.message || 'Internal Server Error',
      status: 'err'
    });
  }
};

export const getLatestCoursesController = async (req, res) => {
  try {
    const response = await getLatestCoursesService();
    return res.json(response);
  } catch (error) {
    return res.status(500).json({
      message: error.message || 'Internal Server Error',
      status: 'err'
    });
  }
};

export const getCourseByIdController = async (req, res) => {
  try {
    const { id } = req.params;
    const response = await getCourseByIdService(id);
    return res.json(response);
  } catch (error) {
    return res.status(500).json({
      message: error.message || 'Internal Server Error',
      status: 'err'
    });
  }
};

export const createCourseController = async (req, res) => {
  try {
    const { title } = req.body;
    if (title) {
      const response = await createCourseService(req.body);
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

export const updateCourseController = async (req, res) => {
  try {
    const { id } = req.params
    const data = req.body
    if (id) {
      const response = await updateCourseService(id, data)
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

export const deleteCourseController = async (req, res) => {
  try {
    const { id } = req.params;
    if (id) {
      const response = await deleteCourseService(id);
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
        message: 'Course ID is required'
      });
    }
  } catch (error) {
    return res.status(500).json({
      message: error.message || 'Internal Server Error',
      status: 'err'
    });
  }
};

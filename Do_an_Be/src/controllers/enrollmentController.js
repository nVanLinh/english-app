import { checkEnrollmentStatusService, getMyCoursesService, getEnrollmentCountByCourseService, getCourseEvaluationService } from '../services/enrollmentService.js';
import { createEnrollmentService, getEnrollmentsService, getAllEnrollmentsService, getEnrollmentByIdService, updateEnrollmentService, deleteEnrollmentService } from '../services/enrollmentService.js';

// Lấy tất cả enrollments với pagination
export const getAllEnrollmentsController = async (req, res) => {
  try {
    const response = await getAllEnrollmentsService(req.body);
    return res.json(response);
  } catch (error) {
    return res.status(500).json({
      message: error.message || 'Internal Server Error',
      status: 'err'
    });
  }
};

// Lấy tất cả enrollments (legacy)
export const getEnrollmentsController = async (req, res) => {
  try {
    const response = await getEnrollmentsService(req.body);
    return res.json(response);
  } catch (error) {
    return res.status(500).json({
      message: error.message || 'Internal Server Error',
      status: 'err'
    });
  }
};

// Lấy chi tiết enrollment theo id
export const getEnrollmentByIdController = async (req, res) => {
  try {
    const { id } = req.params;
    const response = await getEnrollmentByIdService(id);
    return res.json(response);
  } catch (error) {
    return res.status(500).json({
      message: error.message || 'Internal Server Error',
      status: 'err'
    });
  }
};

// Tạo mới enrollment
export const createEnrollmentController = async (req, res) => {
  try {
    const response = await createEnrollmentService(req.body);
    return res.status(response.status === 'OK' ? 201 : 400).json(response);
  } catch (error) {
    return res.status(500).json({
      message: error.message || 'Internal Server Error',
      status: 'err'
    });
  }
};

// Cập nhật enrollment
export const updateEnrollmentController = async (req, res) => {
  try {
    const { id } = req.params;
    const response = await updateEnrollmentService(id, req.body);
    return res.json(response);
  } catch (error) {
    return res.status(500).json({
      message: error.message || 'Internal Server Error',
      status: 'err'
    });
  }
};

// Xóa enrollment
export const deleteEnrollmentController = async (req, res) => {
  try {
    const { id } = req.params;
    const response = await deleteEnrollmentService(id);
    return res.json(response);
  } catch (error) {
    return res.status(500).json({
      message: error.message || 'Internal Server Error',
      status: 'err'
    });
  }
};

// Check enrollment status
export const checkEnrollmentStatusController = async (req, res) => {
  try {
    const { user_id, course_id } = req.query;
    if (!user_id || !course_id) {
      return res.status(400).json({
        status: 'err',
        message: 'Missing user_id or course_id'
      });
    }
    const response = await checkEnrollmentStatusService(user_id, course_id);
    return res.json(response);
  } catch (error) {
    return res.status(500).json({
      status: 'err',
      message: error.message
    });
  }
};

// Lấy danh sách khoá học của user hiện tại (dựa trên token)
export const getMyCoursesController = async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ status: 'err', message: 'Unauthorized' });
    }
    const response = await getMyCoursesService(userId);
    return res.json(response);
  } catch (error) {
    return res.status(500).json({
      status: 'err',
      message: error.message
    });
  }
};

// Lấy số lượng học viên đăng ký theo khóa học
export const getEnrollmentCountByCourseController = async (req, res) => {
  try {
    const { courseId } = req.params;
    if (!courseId) {
      return res.status(400).json({
        status: 'err',
        message: 'Missing courseId parameter'
      });
    }
    const response = await getEnrollmentCountByCourseService(courseId);
    return res.json(response);
  } catch (error) {
    return res.status(500).json({
      status: 'err',
      message: error.message
    });
  }
};

// Lấy thông tin đánh giá khóa học
export const getCourseEvaluationController = async (req, res) => {
  try {
    const userId = req.user?.id;
    const { courseId } = req.params;
    
    if (!userId) {
      return res.status(401).json({
        status: 'err',
        message: 'Unauthorized'
      });
    }
    
    if (!courseId) {
      return res.status(400).json({
        status: 'err',
        message: 'Missing courseId parameter'
      });
    }
    
    const response = await getCourseEvaluationService(userId, courseId);
    return res.json(response);
  } catch (error) {
    return res.status(500).json({
      status: 'err',
      message: error.message
    });
  }
};

import {
  getDashboardStatsService,
  getPopularExercisesService,
  getPopularCoursesService
} from '../services/dashboardService.js';
import { getUsersController } from './userController.js';
import { getAllEnrollmentsController } from './enrollmentController.js';
import { getCoursesController } from './courseController.js';
import { getLessonsController } from './lessonController.js';
import { getAllPlacementTestResultsController } from './placementTestResultController.js';
import { getVocabularySetsController } from './vocabularySetController.js';
import { getFlashcardsController } from './flashcardController.js';
import { getNewsController } from './newController.js';

// Lấy thống kê tổng quan dashboard
export const getDashboardStatsController = async (req, res) => {
  try {
    const response = await getDashboardStatsService();
    return res.json(response);
  } catch (error) {
    return res.status(500).json({
      status: 'err',
      message: error.message
    });
  }
};

// Lấy bài tập được làm nhiều nhất
export const getPopularExercisesController = async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    const response = await getPopularExercisesService(parseInt(limit));
    return res.json(response);
  } catch (error) {
    return res.status(500).json({
      status: 'err',
      message: error.message
    });
  }
};

// Lấy khóa học phổ biến nhất
export const getPopularCoursesController = async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    const response = await getPopularCoursesService(parseInt(limit));
    return res.json(response);
  } catch (error) {
    return res.status(500).json({
      status: 'err',
      message: error.message
    });
  }
};

// Lấy tất cả người dùng cho dashboard
export const getAllUsersForDashboard = async (req, res) => {
  // Chuyển query params thành body để tương thích với controller hiện có
  req.body = {
    page: req.query.page || 1,
    limit: req.query.limit || 1000,
    keyword: req.query.search || ''
  };
  
  // Gọi controller đã có sẵn
  return getUsersController(req, res);
};

// Lấy tất cả đăng ký khóa học cho dashboard
export const getAllEnrollmentsForDashboard = async (req, res) => {
  // Chuyển query params thành body để tương thích với controller hiện có
  req.body = {
    page: req.query.page || 1,
    limit: req.query.limit || 1000,
    student: req.query.student || '',
    course: req.query.course || '',
    status: req.query.status || ''
  };
  
  // Gọi controller đã có sẵn
  return getAllEnrollmentsController(req, res);
};

// Lấy tất cả khóa học cho dashboard
export const getAllCoursesForDashboard = async (req, res) => {
  // Chuyển query params thành body để tương thích với controller hiện có
  req.body = {
    page: req.query.page || 1,
    limit: req.query.limit || 1000,
    title: req.query.title || ''
  };
  
  // Gọi controller đã có sẵn
  return getCoursesController(req, res);
};

// Lấy tất cả bài học cho dashboard
export const getAllLessonsForDashboard = async (req, res) => {
  // Chuyển query params thành body để tương thích với controller hiện có
  req.body = {
    page: req.query.page || 1,
    limit: req.query.limit || 1000,
    title: req.query.title || '',
    course_id: req.query.course_id || ''
  };
  
  // Gọi controller đã có sẵn
  return getLessonsController(req, res);
};

// Lấy tất cả kết quả placement test cho dashboard
export const getAllPlacementTestResultsForDashboard = async (req, res) => {
  // Chuyển query params thành body để tương thích với controller hiện có
  req.body = {
    page: req.query.page || 1,
    limit: req.query.limit || 1000,
    keyword: req.query.keyword || ''
  };
  
  // Gọi controller đã có sẵn
  return getAllPlacementTestResultsController(req, res);
};

// Lấy tất cả chủ đề từ vựng cho dashboard
export const getAllVocabularySetsForDashboard = async (req, res) => {
  // Chuyển query params thành body để tương thích với controller hiện có
  req.body = {
    page: req.query.page || 1,
    limit: req.query.limit || 1000,
    title: req.query.title || ''
  };
  
  // Gọi controller đã có sẵn
  return getVocabularySetsController(req, res);
};

// Lấy tất cả từ vựng cho dashboard
export const getAllFlashcardsForDashboard = async (req, res) => {
  // Chuyển query params thành body để tương thích với controller hiện có
  req.body = {
    page: req.query.page || 1,
    limit: req.query.limit || 1000,
    word: req.query.word || '',
    vocabulary_set_id: req.query.vocabulary_set_id || ''
  };
  
  // Gọi controller đã có sẵn
  return getFlashcardsController(req, res);
};

// Lấy tất cả tin tức cho dashboard
export const getAllNewsForDashboard = async (req, res) => {
  // Chuyển query params thành body để tương thích với controller hiện có
  req.body = {
    page: req.query.page || 1,
    limit: req.query.limit || 1000,
    title: req.query.title || ''
  };
  
  // Gọi controller đã có sẵn
  return getNewsController(req, res);
};




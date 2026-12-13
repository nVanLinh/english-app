import api from "../service/configService";

// Lấy tất cả người dùng cho dashboard
export const getAllUsersForDashboard = async (params = {}) => {
  const response = await api.get("/dashboard/users", { params });
  return response;
};

// Lấy tất cả đăng ký khóa học cho dashboard
export const getAllEnrollmentsForDashboard = async (params = {}) => {
  const response = await api.get("/dashboard/enrollments", { params });
  return response;
};

// Lấy tất cả khóa học cho dashboard
export const getAllCoursesForDashboard = async (params = {}) => {
  const response = await api.get("/dashboard/courses", { params });
  return response;
};

// Lấy tất cả bài học cho dashboard
export const getAllLessonsForDashboard = async (params = {}) => {
  const response = await api.get("/dashboard/lessons", { params });
  return response;
};

// Lấy tất cả kết quả placement test cho dashboard
export const getAllPlacementTestResultsForDashboard = async (params = {}) => {
  const response = await api.get("/dashboard/placement-test-results", { params });
  return response;
};

// Lấy tất cả chủ đề từ vựng cho dashboard
export const getAllVocabularySetsForDashboard = async (params = {}) => {
  const response = await api.get("/dashboard/vocabulary-sets", { params });
  return response;
};

// Lấy tất cả từ vựng cho dashboard
export const getAllFlashcardsForDashboard = async (params = {}) => {
  const response = await api.get("/dashboard/flashcards", { params });
  return response;
};

// Lấy tất cả tin tức cho dashboard
export const getAllNewsForDashboard = async (params = {}) => {
  const response = await api.get("/dashboard/news", { params });
  return response;
};

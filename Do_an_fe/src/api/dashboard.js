import api from "../service/configService";

// Lấy thống kê tổng quan dashboard
export const getDashboardStats = async () => {
  const response = await api.get("/dashboard/stats");
  return response;
};

// Lấy bài tập được làm nhiều nhất
export const getPopularExercises = async (limit = 10) => {
  const response = await api.get(`/dashboard/popular-exercises?limit=${limit}`);
  return response;
};

// Lấy khóa học phổ biến nhất
export const getPopularCourses = async (limit = 10) => {
  const response = await api.get(`/dashboard/popular-courses?limit=${limit}`);
  return response;
};




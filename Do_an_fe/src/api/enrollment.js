import api from "../service/configService"

export const getAllEnrollments = async (body) => {
  const response = await api.post("/enrollments/getAllEnrollments", body)
  return response;
}

export const getEnrollmentById = async (id) => {
  const response = await api.get(`/enrollments/${id}/getDetailEnrollment`)
  return response
}

export const createEnrollment = async (body) => {
  const response = await api.post("/enrollments/createEnrollment", body)
  return response
}

export const updateEnrollment = async (body) => {
  const response = await api.put(`/enrollments/${body.id}/updateEnrollment`, body)
  return response
}

export const deleteEnrollment = async (id) => {
  const response = await api.delete(`/enrollments/${id}/deleteEnrollment`)
  return response
}

export const checkEnrollmentStatus = async (user_id, course_id) => {
  const response = await api.get(`/enrollments/checkEnrollmentStatus?user_id=${user_id}&course_id=${course_id}`);
  return response;
};

export const getMyCourses = async () => {
  const response = await api.get(`/enrollments/my-courses`);
  return response;
};

export const getEnrollmentCountByCourse = async (courseId) => {
  const response = await api.get(`/enrollments/count-by-course/${courseId}`);
  return response;
};

export const getCourseEvaluation = async (courseId) => {
  const response = await api.get(`/enrollments/evaluation/${courseId}`);
  return response;
};
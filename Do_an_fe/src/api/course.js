import api from "../service/configService"

export const getAllCourse = async (body) => {
  const response = await api.post("/courses/getAllCourses", body)
  return response.data;
}

export const getLatestCourses = async () => {
  const response = await api.get("/courses/latestCourses")
  return response;
}

export const getCourseById = async (id) => {
  const response = await api.get(`/courses/${id}/getDetailCourse`)
  return response
}

export const createCourse = async (body) => {
  const response = await api.post("/courses/createCourse", body)
  return response
}

export const updateCourse = async (body) => {
  const response = await api.put(`/courses/${body.id}/updateCourse`, body)
  return response
}

export const deleteCourse = async (id) => {
  const response = await api.delete(`/courses/${id}/deleteCourse`)
  return response
}
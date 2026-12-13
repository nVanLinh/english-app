import api from "../service/configService"

export const getAllLesson = async (body) => {
  const response = await api.post("/lessons/getAllLessons", body)
  return response;
}

export const getLessonById = async (id) => {
  const response = await api.get(`/lessons/${id}/getDetailLesson`)
  return response
}

export const getLessonByCourseId = async (course_id) => {
  const response = await api.get(`/lessons/${course_id}/byCourse`)
  return response
}

export const createLesson = async (body) => {
  const response = await api.post("/lessons/createLesson", body)
  return response
}

export const updateLesson = async (body) => {
  const response = await api.put(`/lessons/${body.id}/updateLesson`, body)
  return response
}

export const deleteLesson = async (id) => {
  const response = await api.delete(`/lessons/${id}/deleteLesson`)
  return response
}
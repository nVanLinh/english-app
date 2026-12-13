import api from "../service/configService"

export const getAllExercise = async (body) => {
  const response = await api.post("/exercises/getAllExercises", body)
  return response;
}

export const getExerciseById = async (id) => {
  const response = await api.get(`/exercises/${id}/getDetailExercise`)
  return response
}

export const getExerciseByLessonId = async (lesson_id) => {
  const response = await api.get(`/exercises/${lesson_id}/byLesson`)
  return response
}

export const createExercise = async (body) => {
  const response = await api.post("/exercises/createExercise", body)
  return response
}

export const updateExercise = async (body) => {
  const response = await api.put(`/exercises/${body.id}/updateExercise`, body)
  return response
}

export const deleteExercise = async (id) => {
  const response = await api.delete(`/exercises/${id}/deleteExercise`)
  return response
}
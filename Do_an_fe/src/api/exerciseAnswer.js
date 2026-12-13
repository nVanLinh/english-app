import api from "../service/configService"

export const getAllExerciseAnswer = async (body) => {
  const response = await api.post("/answers/getAllExerciseAnswers", body)
  return response;
}

export const getExerciseAnswerById = async (id) => {
  const response = await api.get(`/answers/${id}/getDetailExerciseAnswer`)
  return response
}

export const createExerciseAnswer = async (body) => {
  const response = await api.post("/answers/createExerciseAnswer", body)
  return response
}

export const updateExerciseAnswer = async (body) => {
  const response = await api.put(`/answers/${body.id}/updateExerciseAnswer`, body)
  return response
}

export const deleteExerciseAnswer = async (id) => {
  const response = await api.delete(`/answers/${id}/deleteExerciseAnswer`)
  return response
}

// Lấy câu trả lời theo user và exercise
export const getExerciseAnswersByUserAndExercise = async (userId, exerciseId) => {
  const response = await api.get(`/answers/${userId}/${exerciseId}/getAnswersByUserAndExercise`)
  return response
}

// Xóa tất cả câu trả lời của user cho một exercise
export const deleteExerciseAnswersByUserAndExercise = async (userId, exerciseId) => {
  const response = await api.delete(`/answers/${userId}/${exerciseId}/deleteAnswersByUserAndExercise`)
  return response
}
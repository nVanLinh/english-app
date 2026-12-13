import api from "../service/configService"

export const getAllVocabularySet = async (body) => {
  const response = await api.post("/vocabulary-set/getAllVocabularySet", body)
  return response;
}

export const getVocabularySetById = async (id) => {
  const response = await api.get(`/vocabulary-set/${id}/getVocabularySetById`)
  return response
}

export const createVocabularySet = async (body) => {
  const response = await api.post("/vocabulary-set/createVocabularySet", body)
  return response
}

export const updateVocabularySet = async (body) => {
  const response = await api.put(`/vocabulary-set/${body.id}/updateVocabularySet`, body)
  return response
}

export const deleteVocabularySet = async (id) => {
  const response = await api.delete(`/vocabulary-set/${id}/deleteVocabularySet`)
  return response
}
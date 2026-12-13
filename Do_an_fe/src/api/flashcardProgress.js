import api from "../service/configService"

// Lấy thống kê học từ vựng của user
export const getFlashcardStats = async () => {
  const response = await api.get("/flashcard-progress/stats")
  return response
}

// Lấy danh sách bộ từ vựng đang học
export const getLearningVocabularySets = async () => {
  const response = await api.get("/flashcard-progress/learning-sets")
  return response
}

// Cập nhật trạng thái học từ vựng
export const updateFlashcardProgress = async (flashcardId, isCorrect) => {
  const response = await api.post("/flashcard-progress/update-progress", {
    flashcardId,
    isCorrect
  })
  return response
}

// Bắt đầu học bộ từ vựng mới
export const startLearningVocabularySet = async (vocabularySetId) => {
  const response = await api.post("/flashcard-progress/start-learning", {
    vocabularySetId
  })
  return response
}

// Lấy trạng thái học tập của flashcards trong một bộ từ vựng
export const getFlashcardProgressByVocabularySet = async (vocabularySetId) => {
  const response = await api.get(`/flashcard-progress/vocabulary-set/${vocabularySetId}`)
  return response
}

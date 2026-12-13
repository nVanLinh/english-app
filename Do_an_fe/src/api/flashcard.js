import api from "../service/configService"

export const getAllFlashcard = async (body) => {
  const response = await api.post("/flashcard/getAllFlashcard", body)
  return response;
}

export const getFlashcardById = async (id) => {
  const response = await api.get(`/flashcard/${id}/getDetailFlashcard`)
  return response
}

export const getFlashcardByVocabularySetId = async (vocabulary_set_id) => {
  const response = await api.get(`/flashcard/${vocabulary_set_id}/byVocabularySet`)
  return response
}

export const createFlashcard = async (body) => {
  const response = await api.post("/flashcard/createFlashcard", body)
  return response
}

export const updateFlashcard = async (body) => {
  const response = await api.put(`/flashcard/${body.id}/updateFlashcard`, body)
  return response
}

export const deleteFlashcard = async (id) => {
  const response = await api.delete(`/flashcard/${id}/deleteFlashcard`)
  return response
}

export const exportFlashcardsToExcel = async (filterParams = {}) => {
  try {
    const response = await api.post("/flashcard/export-excel", filterParams, {
      responseType: 'arraybuffer',
      headers: {
        'Accept': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      }
    });
    
    // Lấy filename từ header Content-Disposition với kiểm tra an toàn
    let filename = null;
    if (response.headers && response.headers['content-disposition']) {
      const contentDisposition = response.headers['content-disposition'];
      const filenameMatch = contentDisposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/);
      if (filenameMatch && filenameMatch[1]) {
        filename = decodeURIComponent(filenameMatch[1].replace(/['"]/g, ''));
      }
    }
    
    // Nếu không có filename từ header, tạo tên file mặc định
    if (!filename) {
      filename = `danh_sach_flashcard_${new Date().toISOString().split('T')[0]}.xlsx`;
    }
    
    return {
      data: response.data,
      filename: filename
    };
  } catch (error) {
    throw error;
  }
}

export const importFlashcardsFromExcel = async (file) => {
  const formData = new FormData()
  formData.append('file', file)
  const response = await api.post("/flashcard/import-excel", formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
  return response
}
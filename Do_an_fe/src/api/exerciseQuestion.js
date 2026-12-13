import api from "../service/configService"

export const getAllExerciseQuestion = async (body) => {
  const response = await api.post("/questions/getAllExerciseQuestions", body)
  return response;
}

export const getExerciseQuestionById = async (id) => {
  const response = await api.get(`/questions/${id}/getExerciseQuestionById`)
  return response
}

export const createExerciseQuestion = async (body) => {
  const response = await api.post("/questions/createExerciseQuestion", body)
  return response
}

export const updateExerciseQuestion = async (body) => {
  const response = await api.put(`/questions/${body.id}/updateExerciseQuestion`, body)
  return response
}

export const deleteExerciseQuestion = async (id) => {
  const response = await api.delete(`/questions/${id}/deleteExerciseQuestion`)
  return response
}

export const exportExerciseQuestionsToExcel = async (filterParams = {}) => {
  try {
    const response = await api.post("/questions/export-excel", filterParams, {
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
      filename = `danh_sach_cau_hoi_${new Date().toISOString().split('T')[0]}.xlsx`;
    }
    
    return {
      data: response.data,
      filename: filename
    };
  } catch (error) {
    throw error;
  }
}

export const importExerciseQuestionsFromExcel = async (file) => {
  const formData = new FormData()
  formData.append('file', file)
  const response = await api.post("/questions/import-excel", formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
  return response
}
import api from "../service/configService"

export const getAllPlacementTestQuestion = async (body) => {
  const response = await api.post("/placement-test-questions/getAllPlacementTestQuestions", body)
  return response;
}

export const getPlacementTestQuestionById = async (id) => {
  const response = await api.get(`/placement-test-questions/${id}/getDetailPlacementTestQuestion`)
  return response
}

export const createPlacementTestQuestion = async (body) => {
  const response = await api.post("/placement-test-questions/createPlacementTestQuestion", body)
  return response
}

export const updatePlacementTestQuestion = async (body) => {
  const response = await api.put(`/placement-test-questions/${body.id}/updatePlacementTestQuestion`, body)
  return response
}

export const deletePlacementTestQuestion = async (id) => {
  const response = await api.delete(`/placement-test-questions/${id}/deletePlacementTestQuestion`)
  return response
}

// API để lấy câu hỏi placement test cho student
export const getQuestionsForTest = async (body) => {
  const response = await api.post("/placement-test-questions/getQuestionsForTest", body)
  return response;
}

export const exportPlacementTestQuestionsToExcel = async (filterParams = {}) => {
  try {
    const response = await api.post("/placement-test-questions/export-excel", filterParams, {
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
      filename = `danh_sach_cau_hoi_test_dau_vao_${new Date().toISOString().split('T')[0]}.xlsx`;
    }
    
    return {
      data: response.data,
      filename: filename
    };
  } catch (error) {
    throw error;
  }
}

export const importPlacementTestQuestionsFromExcel = async (file) => {
  const formData = new FormData()
  formData.append('file', file)
  const response = await api.post("/placement-test-questions/import-excel", formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
  return response
}

export const downloadPlacementTestTemplate = async () => {
  const response = await api.get("/placement-test-questions/export-template", {
    responseType: 'arraybuffer',
    headers: {
      'Accept': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    }
  });
  return {
    data: response.data,
    filename: 'template_test_dau_vao_3_ky_nang.xlsx'
  };
}
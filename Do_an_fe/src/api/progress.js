import api from "../service/configService"

// export const deleteProgress = async (id) => {
//   const response = await api.delete(`/progress/${id}/deleteProgress`)
//   return response
// }

export const getProgressOverview = (params) => {
  return api.get("/progress/overview", { params });
};

export const getAllProgress = (params) => {
  return api.get("/progress/all", { params });
};
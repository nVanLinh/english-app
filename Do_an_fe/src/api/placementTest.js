import api from "../service/configService"

export const getAllPlacementTest = async (body) => {
  const response = await api.post("/placement-tests/getAllPlacementTests", body)
  return response;
}

export const getPlacementTestById = async (id) => {
  const response = await api.get(`/placement-tests/${id}/getDetailPlacementTest`)
  return response
}

export const createPlacementTest = async (body) => {
  const response = await api.post("/placement-tests/createPlacementTest", body)
  return response
}

export const updatePlacementTest = async (body) => {
  const response = await api.put(`/placement-tests/${body.id}/updatePlacementTest`, body)
  return response
}

export const deletePlacementTest = async (id) => {
  const response = await api.delete(`/placement-tests/${id}/deletePlacementTest`)
  return response
}

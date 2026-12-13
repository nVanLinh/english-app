import api from "../service/configService"

export const submitPlacementTestResult = async (body) => {
  const response = await api.post("/placement-test-results/submit", body)
  return response;
}

export const getPlacementTestResultByUserId = async (userId) => {
  const response = await api.get(`/placement-test-results/user/${userId}`)
  return response
}

export const getPlacementTestResultById = async (id) => {
  const response = await api.get(`/placement-test-results/${id}`)
  return response
}

export const getAllPlacementTestResults = async (body) => {
  const response = await api.post("/placement-test-results/getAllPlacementTestResults", body)
  return response;
}

export const reviewPlacementTestResult = async (id, body) => {
  const response = await api.put(`/placement-test-results/${id}/review`, body)
  return response;
}
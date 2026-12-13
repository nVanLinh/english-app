import api from "../service/configService"

export const getAllUser = async (body) => {
  const response = await api.post("/auth/getAllUsers", body)
  return response;
}

export const getUserById = async (id) => {
  const response = await api.get(`/auth/${id}/getDetailUser`)
  return response
}

export const createUser = async (body) => {
  const response = await api.post("/auth/createUser", body)
  return response
}

export const updateUser = async (body) => {
  const response = await api.put(`/auth/${body.id}/updateUser`, body)
  return response
}

export const deleteUser = async (id) => {
  const response = await api.delete(`/auth/${id}/deleteUser`)
  return response
}

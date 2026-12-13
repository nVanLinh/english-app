import api from "../service/configService"

export const getAllNews = async (body) => {
  const response = await api.post("/news/getAllNews", body)
  return response;
}

export const getPublishedNews = async (body) => {
  const response = await api.post("/news/getPublishedNews", body)
  return response;
}

export const getNewsById = async (id) => {
  const response = await api.get(`/news/${id}/getDetailNews`)
  return response
}

export const getNewsBySlug = async (slug) => {
  const response = await api.get(`/news/slug/${slug}`)
  return response
}

export const createNews = async (body) => {
  const response = await api.post("/news/createNews", body)
  return response
}

export const updateNews = async (body) => {
  const response = await api.put(`/news/${body.id}/updateNews`, body)
  return response
}

export const deleteNews = async (id) => {
  const response = await api.delete(`/news/${id}/deleteNews`)
  return response
}
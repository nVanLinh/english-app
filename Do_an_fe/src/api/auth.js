import api from "../service/configService";

const apiUrl = "/auth"

export const register = async (data) => {
    const response = await api.post("/auth/register", data);
    return response;
};

export const login = async (data) => {
    const response = await api.post("/auth/login", data);
    return response;
};

export const logout = async () => {
    const response = await api.post("/auth/logout");
    return response;
};

export const changePassword = async (data) => {
    const response = await api.post("/auth/change-password", data);
    return response;
};

export const forgotPassword = async (data) => {
    const response = await api.post("/auth/forgot-password", data);
    return response;
};

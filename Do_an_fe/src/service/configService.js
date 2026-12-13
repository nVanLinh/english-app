import axios from "axios";

const BASE_URL = process.env.REACT_APP_API_URL;

const configService = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
    // Add more headers if needed
  },
});

configService.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers["Authorization"] = `Bearer ${token}`;
  }
  return config;
},
  (error) => Promise.reject(error)
);

// Add a response interceptor for error handling
configService.interceptors.response.use(
  (response) => {
    // For arraybuffer responses (like Excel files), return the full response
    if (response.config.responseType === 'arraybuffer') {
      return response;
    }
    return response.data;
  },
  (error) => {
    const status = error?.response?.status;
    const serverData = error?.response?.data;

    if (status === 401 || status === 403) {
      // Xử lý khi token hết hạn hoặc không hợp lệ
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      localStorage.removeItem("role");
      localStorage.removeItem("isLoggedIn");

      // Chỉ redirect nếu không ở trang public
      const currentPath = window.location.pathname;
      const publicPaths = ["/", "/courses", "/news", "/flashcards", "/login", "/register"];
      const isPublicPath = publicPaths.includes(currentPath) || 
                          currentPath.startsWith("/courses/") || 
                          currentPath.startsWith("/news/") ||
                          currentPath.startsWith("/flashcards/");
      
      if (!isPublicPath) {
        window.location.href = "/login";
      }
    }

    if (serverData) {
      return Promise.reject(serverData);
    }
    return Promise.reject({ message: error?.message || "Network error" });
  }
);


// Common API methods
const api = {
  get: (url, config) => configService.get(url, config),
  post: (url, data, config) => configService.post(url, data, config),
  put: (url, data, config) => configService.put(url, data, config),
  delete: (url, config) => configService.delete(url, config),
  patch: (url, data, config) => configService.patch(url, data, config),
};

export default api;

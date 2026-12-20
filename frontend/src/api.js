import axios from "axios";

// Same address as the website: nginx sends /api/... to the right microservice.
export const api = axios.create({ baseURL: "/api", timeout: 15000 });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// An expired login: tell AuthContext to sign out.
api.interceptors.response.use(undefined, (error) => {
  if (error.response?.status === 401 && localStorage.getItem("token")) {
    window.dispatchEvent(new Event("session-expired"));
  }
  return Promise.reject(error);
});

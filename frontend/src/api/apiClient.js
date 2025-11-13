import axios from "axios";

const API_BASE = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api";

const getLocal = (k) => {
  try { return JSON.parse(localStorage.getItem(k)); } catch(e){ return null; }
};

const setLocal = (k, v) => localStorage.setItem(k, JSON.stringify(v));

// create axios instance
const api = axios.create({
  baseURL: API_BASE,
  headers: { "Content-Type": "application/json" },
});

// Attach access token to every request if available
api.interceptors.request.use((config) => {
  const tokens = getLocal("todo_tokens");
  if (tokens?.access) {
    config.headers.Authorization = `Bearer ${tokens.access}`;
  }
  return config;
});

// Response interceptor to handle 401 -> try refresh then retry original request
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach(prom => {
    if (error) prom.reject(error);
    else prom.resolve(token);
  });
  failedQueue = [];
};

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const originalRequest = error.config;
    const status = error.response ? error.response.status : null;

    if (status === 401 && !originalRequest._retry) {
      const tokens = getLocal("todo_tokens");
      if (!tokens?.refresh) {
        // no refresh token — nothing we can do
        return Promise.reject(error);
      }

      if (isRefreshing) {
        // queue the request until refresh finished
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers.Authorization = "Bearer " + token;
            return api(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const resp = await axios.post(`${API_BASE}/auth/refresh/`, { refresh: tokens.refresh });
        const newAccess = resp.data.access;
        const newTokens = { ...tokens, access: newAccess };
        setLocal("todo_tokens", newTokens);

        api.defaults.headers.common["Authorization"] = "Bearer " + newAccess;
        processQueue(null, newAccess);
        return api(originalRequest);
      } catch (err) {
        processQueue(err, null);
        // if refresh failed, remove tokens
        localStorage.removeItem("todo_tokens");
        return Promise.reject(err);
      } finally {
        isRefreshing = false;
      }
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  register: (payload) => api.post("/auth/register/", payload),
  login: (payload) => api.post("/auth/login/", payload),
  me: () => api.get("/auth/me/"),
  refresh: (refresh) => api.post("/auth/refresh/", { refresh }),
};

export const todosAPI = {
  list: (params) => api.get("/todos/", { params }),
  create: (payload) => api.post("/todos/", payload),
  update: (id, payload) => api.patch(`/todos/${id}/`, payload),
  markDone: (id, is_done) => api.patch(`/todos/${id}/done/`, { is_done }),
  delete: (id) => api.delete(`/todos/${id}/`),
};

export const tokenStorage = {
  save: (tokens) => setLocal("todo_tokens", tokens),
  get: () => getLocal("todo_tokens"),
  remove: () => localStorage.removeItem("todo_tokens"),
};

export default api;

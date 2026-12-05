import axios from "axios";

/**
 * Single API client for the app.
 *
 * - Attaches the JWT from localStorage to every request.
 * - On any 401 for an authenticated request, clears the token and notifies
 *   App.jsx (via setUnauthorizedHandler) so the user lands on /login instead
 *   of a page stuck on "Session expired".
 * - Exposes small typed helpers so components never build URLs or headers.
 */

// VITE_API_URL overrides. The fallback depends on the build: a production
// build that lost the env var (it happened on Vercel) must still reach the
// real API instead of localhost.
export const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.PROD
    ? "https://my-pwa-backend-chdz.onrender.com"
    : "http://localhost:5000");

const TOKEN_KEY = "token";
// Render free tier can take 30-60s to cold start; give data requests room.
const REQUEST_TIMEOUT_MS = 60000;

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token) => localStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: REQUEST_TIMEOUT_MS,
});

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let unauthorizedHandler = null;
/** App.jsx registers a callback that drops the in-memory token state. */
export const setUnauthorizedHandler = (handler) => {
  unauthorizedHandler = handler;
};

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    // While we hold a token, 401 means it expired and 422 means flask-jwt-extended
    // could not decode it (malformed/tampered). Either way the session is dead.
    // (Login's own 401 for bad credentials happens with no token, so it is untouched.)
    if ((status === 401 || status === 422) && getToken()) {
      clearToken();
      if (unauthorizedHandler) unauthorizedHandler();
    }
    return Promise.reject(error);
  },
);

/** Human-readable message for a failed request. Prefers the server's own text. */
export const getErrorMessage = (error, fallback) => {
  if (error.response?.data?.error) return error.response.data.error;
  if (typeof navigator !== "undefined" && !navigator.onLine) {
    return "You seem to be offline.";
  }
  return fallback;
};

// --- Endpoint helpers ---------------------------------------------------

export const healthApi = {
  ping: (timeout) => api.get("/api/health", { timeout }),
};

export const authApi = {
  login: (email, password) => api.post("/api/login", { email, password }),
  register: (email, password) =>
    api.post("/api/register", { email, password }),
  // `credential` is the ID token the Sign in with Google button hands us.
  google: (credential) => api.post("/api/auth/google", { credential }),
};

export const plansApi = {
  list: () => api.get("/api/workout_plans"),
  get: (planId) => api.get(`/api/workout_plans/${planId}`),
  create: (name) => api.post("/api/workout_plans", { name }),
  remove: (planId) => api.delete(`/api/workout_plans/${planId}`),
  removeAll: () => api.delete("/api/workout_plans"),
};

export const exercisesApi = {
  list: (planId) => api.get(`/api/workout_plans/${planId}/exercises`),
  get: (planId, exerciseId) =>
    api.get(`/api/workout_plans/${planId}/exercises/${exerciseId}`),
  add: (planId, name) =>
    api.post(`/api/workout_plans/${planId}/exercises`, { name }),
  update: (planId, exerciseId, data) =>
    api.put(`/api/workout_plans/${planId}/exercises/${exerciseId}`, data),
  remove: (planId, exerciseId) =>
    api.delete(`/api/workout_plans/${planId}/exercises/${exerciseId}`),
  removeAll: (planId) => api.delete(`/api/workout_plans/${planId}/exercises`),
  reorder: (planId, exerciseIds) =>
    api.put(`/api/workout_plans/${planId}/exercises/reorder`, {
      exercise_ids: exerciseIds,
    }),
};

export default api;

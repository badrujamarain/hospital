import axios from "axios";
// Keep all React components pointed at the same REST API base URL.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5001",
});

// A static Pages build has no Node/MongoDB server until a hosted API URL is supplied.
if (import.meta.env.VITE_PAGES_STATIC === "true" && !import.meta.env.VITE_API_URL) {
  api.interceptors.request.use(() =>
    Promise.reject(new Error("Live patient data needs a hosted API URL."))
  );
}

export default api;

import axios from "axios";

// Em produção usa o backend do Render; localmente, o Flask em localhost:5000.
// VITE_API_URL (Vercel) sobrescreve ambos.
const PROD_API = "https://flashcards-idiomas.onrender.com";
const isLocal = ["localhost", "127.0.0.1"].includes(window.location.hostname);

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || (isLocal ? "http://localhost:5000" : PROD_API),
});

// Acorda o backend (Render grátis dorme após ~15 min sem uso) assim que o site abre,
// enquanto a pessoa ainda está lendo a tela de login. Falha silenciosa.
if (!isLocal || import.meta.env.VITE_API_URL) {
  fetch(`${api.defaults.baseURL}/health`, { cache: "no-store" }).catch(() => {});
}

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const status = err.response?.status;
    if (status === 401 || status === 422) {
      localStorage.removeItem("token");
      window.location.href = "/login";
    }
    return Promise.reject(err);
  }
);

export default api;

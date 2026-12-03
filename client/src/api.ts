import axios from "axios";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
});

// ================================
// SESSION (token and user are kept in localStorage so a refresh keeps you signed in)
// ================================

export function getToken(): string | null {
  return localStorage.getItem("token");
}

export function getCurrentUser() {
  const saved = localStorage.getItem("user");
  return saved ? JSON.parse(saved) : null;
}

export function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
}

// Send the token with every request
api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// If the token is no longer valid, go back to the login page
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isLoginRequest = error.config?.url === "/auth/login";

    if (error.response?.status === 401 && !isLoginRequest) {
      logout();
      window.location.href = "/login";
    }

    return Promise.reject(error);
  }
);

// ================================
// AUTH
// ================================

export const register = (name: string, email: string, password: string) => {
  return api.post("/auth/register", { name, email, password });
};

export const login = (email: string, password: string) => {
  return api.post("/auth/login", { email, password }).then((response) => {
    localStorage.setItem("token", response.data.token);
    localStorage.setItem("user", JSON.stringify(response.data.user));
    return response.data.user;
  });
};

export const getProfile = () => {
  return api.get("/auth/me").then((response) => response.data.user);
};

// ================================
// LEAVE
// ================================

// Everyone's leave (name, team, dates, status) that touches from..to ("YYYY-MM-DD")
export const getSharedLeaves = (from: string, to: string) => {
  return api.get("/leaves/shared", { params: { from, to } }).then((response) => response.data.items);
};

export const getTeams = () => {
  return api.get("/teams").then((response) => response.data.items);
};

// Only my own entries
export const getMyLeaves = () => {
  return api.get("/leaves").then((response) => response.data.items);
};

export const createLeave = (leaveData: any) => {
  return api.post("/leaves", leaveData).then((response) => response.data.request);
};

export const updateLeaveStatus = (id: string, hrOneStatus: string) => {
  return api.patch(`/leaves/${id}`, { hrOneStatus }).then((response) => response.data.request);
};

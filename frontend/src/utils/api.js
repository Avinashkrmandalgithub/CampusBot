import axios from "axios";

const developmentURL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
)
  .replace(/\/+$/, "")
  .replace(/\/api$/, "");

const api = axios.create({
  baseURL: import.meta.env.DEV
    ? `${developmentURL}/api`
    : "/api",

  withCredentials: true,

  timeout: 45000,

  headers: {
    Accept: "application/json",
  },
});

api.interceptors.response.use(
  (response) => response,

  (error) => {
    if (axios.isCancel(error)) {
      return Promise.reject(error);
    }

    const status = error.response?.status;

    const messages = {
      400: "Invalid request.",
      401: "Please sign in to continue.",
      403: "Access denied.",
      404: "Requested resource not found.",
      409: "This record already exists.",
      429: "Too many requests. Please wait.",
      500: "Something went wrong on the server.",
      502: "Server temporarily unavailable.",
      503: "Service temporarily unavailable.",
      504: "Server response timed out.",
    };

    if (error.code === "ECONNABORTED") {
      error.userMessage = "Request timed out. Please try again.";
    } else if (!error.response) {
      error.userMessage = "Unable to connect to CampusBot.";
    } else {
      error.userMessage =
        error.response?.data?.error ||
        messages[status] ||
        "Something went wrong.";
    }

    return Promise.reject(error);
  }
);

export default api;

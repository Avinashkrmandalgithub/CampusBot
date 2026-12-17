import { create } from "zustand";
import toast from "react-hot-toast";
import api from "../utils/api";

let authRequest = null;
let authVersion = 0;

export const useAdminAuthStore = create((set) => ({
  admin: null,
  loading: false,
  error: null,
  checked: false,
  sessionError: null,

  loginAdmin: async ({ email, password }) => {
    const version = ++authVersion;

    set({
      loading: true,
      error: null,
      sessionError: null,
    });

    try {
      const { data } = await api.post("/admin-auth/login", {
        email: email.trim().toLowerCase(),
        password,
      });

      if (version !== authVersion) return false;

      set({
        admin: data.admin,
        loading: false,
        checked: true,
        error: null,
        sessionError: null,
      });

      toast.success("Welcome back, Admin!");

      return true;
    } catch (error) {
      if (version !== authVersion) return false;

      set({
        admin: null,
        loading: false,
        checked: true,
        error: error.userMessage || "Login failed",
      });

      return false;
    }
  },

  checkAuth: async () => {
    if (authRequest) return authRequest;

    const version = authVersion;

    authRequest = (async () => {
      try {
        const { data } = await api.get("/admin-auth/session");

        if (version !== authVersion) return;

        set({
          admin: data.authenticated ? data.admin : null,
          checked: true,
          sessionError: null,
        });
      } catch (error) {
        if (version !== authVersion) return;

        const status = error.response?.status;

        set({
          admin: null,
          checked: true,
          sessionError:
            status === 401 || status === 403
              ? null
              : "Unable to verify admin session.",
        });
      } finally {
        authRequest = null;
      }
    })();

    return authRequest;
  },

  logoutAdmin: async () => {
    const version = ++authVersion;

    try {
      set({ loading: true });

      await api.post("/admin-auth/logout");

      if (version !== authVersion) return false;

      set({
        admin: null,
        checked: true,
        loading: false,
        error: null,
        sessionError: null,
      });

      toast.success("Logged out successfully");

      return true;
    } catch (error) {
      if (version !== authVersion) return false;

      set({ loading: false });

      toast.error(error.userMessage || "Logout failed");

      return false;
    }
  },

  clearError: () => set({ error: null }),
}));

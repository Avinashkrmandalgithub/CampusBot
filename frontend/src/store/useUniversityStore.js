import { create } from "zustand";
import toast from "react-hot-toast";
import api from "../utils/api";

let requestVersion = 0;

export const useUniversityStore = create((set, get) => ({
  info: [],
  loading: false,
  actionLoading: false,
  error: null,

  fetchInfo: async () => {
    const version = ++requestVersion;

    try {
      set({ loading: true, error: null });

      const { data } = await api.get("/university");

      if (!Array.isArray(data.data)) {
        throw new Error("Invalid university response");
      }

      if (version === requestVersion) {
        set({ info: data.data });
      }
    } catch (error) {
      if (version === requestVersion) {
        set({
          error: error.userMessage || "Failed to load knowledge base",
        });
      }
    } finally {
      if (version === requestVersion) {
        set({ loading: false });
      }
    }
  },

  addInfo: async (payload) => {
    if (get().actionLoading) return false;

    try {
      set({ actionLoading: true });

      const { data } = await api.post("/university", payload);

      requestVersion++;

      set((state) => ({
        info: [data.data, ...state.info],
        loading: false,
      }));

      toast.success("Knowledge entry added");

      return true;
    } catch (error) {
      toast.error(error.userMessage || "Failed to add information");
      return false;
    } finally {
      set({ actionLoading: false });
    }
  },

  updateInfo: async (id, payload) => {
    if (get().actionLoading) return false;

    try {
      set({ actionLoading: true });

      const { data } = await api.put(`/university/${id}`, payload);

      requestVersion++;

      set((state) => ({
        info: state.info.map((item) => (item._id === id ? data.data : item)),
        loading: false,
      }));

      toast.success("Knowledge entry updated");

      return true;
    } catch (error) {
      toast.error(error.userMessage || "Failed to update information");
      return false;
    } finally {
      set({ actionLoading: false });
    }
  },

  deleteInfo: async (id) => {
    if (get().actionLoading) return false;

    try {
      set({ actionLoading: true });

      await api.delete(`/university/${id}`);

      requestVersion++;

      set((state) => ({
        info: state.info.filter((item) => item._id !== id),
        loading: false,
      }));

      toast.success("Knowledge entry deleted");

      return true;
    } catch (error) {
      toast.error(error.userMessage || "Failed to delete information");
      return false;
    } finally {
      set({ actionLoading: false });
    }
  },

  clearError: () => set({ error: null }),
}));

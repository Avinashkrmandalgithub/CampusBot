import { create } from "zustand";
import toast from "react-hot-toast";
import api from "../utils/api";

let requestVersion = 0;

export const useNewsStore = create((set, get) => ({
  news: [],
  loading: false,
  actionLoading: false,
  error: null,

  fetchNews: async () => {
    const version = ++requestVersion;

    try {
      set({ loading: true, error: null });

      const { data } = await api.get("/news");

      if (version !== requestVersion) return;

      set({
        news: Array.isArray(data) ? data : data.news || [],
        loading: false,
      });
    } catch (error) {
      if (version !== requestVersion) return;

      set({
        loading: false,
        error: error.userMessage || "Unable to load notices.",
      });
    }
  },

  addNews: async (payload) => {
    if (get().actionLoading) return false;

    try {
      set({ actionLoading: true });

      const { data } = await api.post("/news", payload);

      ++requestVersion;

      set((state) => ({
        news: [data.news, ...state.news],
        loading: false,
        error: null,
      }));

      toast.success("Notice created successfully.");

      return true;
    } catch (error) {
      toast.error(error.userMessage || "Unable to create notice.");

      return false;
    } finally {
      set({ actionLoading: false });
    }
  },

  updateNews: async (id, payload) => {
    if (get().actionLoading) return false;

    try {
      set({ actionLoading: true });

      const { data } = await api.put(`/news/${id}`, payload);

      ++requestVersion;

      set((state) => ({
        news: state.news.map((item) => (item._id === id ? data.news : item)),
        loading: false,
        error: null,
      }));

      toast.success("Notice updated successfully.");

      return true;
    } catch (error) {
      toast.error(error.userMessage || "Unable to update notice.");

      return false;
    } finally {
      set({ actionLoading: false });
    }
  },

  deleteNews: async (id) => {
    if (get().actionLoading) return false;

    try {
      set({ actionLoading: true });

      await api.delete(`/news/${id}`);

      ++requestVersion;

      set((state) => ({
        news: state.news.filter((item) => item._id !== id),
        loading: false,
        error: null,
      }));

      toast.success("Notice deleted successfully.");

      return true;
    } catch (error) {
      toast.error(error.userMessage || "Unable to delete notice.");

      return false;
    } finally {
      set({ actionLoading: false });
    }
  },
}));

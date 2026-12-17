import { create } from "zustand";
import toast from "react-hot-toast";
import api from "../utils/api";

let requestVersion = 0;

export const useFaqStore = create((set, get) => ({
  faqs: [],
  loading: false,
  actionLoading: false,
  error: null,

  fetchFaqs: async () => {
    const version = ++requestVersion;

    try {
      set({
        loading: true,
        error: null,
      });

      const { data } = await api.get("/admin/faqs");

      if (version !== requestVersion) return;

      set({
        faqs: data,
        loading: false,
      });
    } catch (error) {
      if (version !== requestVersion) return;

      set({
        error: error.userMessage || "Unable to load FAQs.",
        loading: false,
      });
    }
  },

  addFaq: async (payload) => {
    if (get().actionLoading) return false;

    try {
      set({ actionLoading: true });

      const { data } = await api.post("/admin/add-faq", payload);

      ++requestVersion;

      set((state) => ({
        faqs: [data.faq, ...state.faqs],
        loading: false,
        error: null,
      }));

      toast.success("FAQ added successfully.");

      return true;
    } catch (error) {
      toast.error(error.userMessage || "Unable to add FAQ.");

      return false;
    } finally {
      set({ actionLoading: false });
    }
  },

  updateFaq: async (id, payload) => {
    if (get().actionLoading) return false;

    try {
      set({ actionLoading: true });

      const { data } = await api.put(`/admin/update-faq/${id}`, payload);

      ++requestVersion;

      set((state) => ({
        faqs: state.faqs.map((faq) => (faq._id === id ? data.faq : faq)),
        loading: false,
        error: null,
      }));

      toast.success("FAQ updated successfully.");

      return true;
    } catch (error) {
      toast.error(error.userMessage || "Unable to update FAQ.");

      return false;
    } finally {
      set({ actionLoading: false });
    }
  },

  deleteFaq: async (id) => {
    if (get().actionLoading) return false;

    try {
      set({ actionLoading: true });

      await api.delete(`/admin/delete-faq/${id}`);

      ++requestVersion;

      set((state) => ({
        faqs: state.faqs.filter((faq) => faq._id !== id),
        loading: false,
        error: null,
      }));

      toast.success("FAQ deleted successfully.");

      return true;
    } catch (error) {
      toast.error(error.userMessage || "Unable to delete FAQ.");

      return false;
    } finally {
      set({ actionLoading: false });
    }
  },
}));

import { create } from "zustand";
import toast from "react-hot-toast";
import api from "../utils/api";

let dashboardRequest = 0;
let pendingRequest = 0;

export const useAnalyticsStore = create((set, get) => ({
  dashboard: null,
  pendingQueries: [],
  pagination: null,

  loading: false,
  refreshing: false,
  pendingLoading: false,
  actionLoading: false,

  error: null,
  pendingError: null,
  lastUpdated: null,

  fetchDashboard: async () => {
    const version = ++dashboardRequest;

    const existing = get().dashboard;

    set({
      loading: !existing,
      refreshing: Boolean(existing),
      error: null,
    });

    try {
      const { data } = await api.get("/analytics/dashboard");

      if (version !== dashboardRequest) return;

      set({
        dashboard: data.dashboard,
        lastUpdated: new Date(),
      });
    } catch (error) {
      if (version !== dashboardRequest) return;

      set({
        error: error.userMessage || "Unable to load dashboard.",
      });
    } finally {
      if (version === dashboardRequest) {
        set({
          loading: false,
          refreshing: false,
        });
      }
    }
  },

  fetchPendingQueries: async (page = 1) => {
    const version = ++pendingRequest;

    set({
      pendingLoading: true,
      pendingError: null,
    });

    try {
      const { data } = await api.get("/query-review/pending", {
        params: {
          page,
          limit: 10,
        },
      });

      if (version !== pendingRequest) return;

      set({
        pendingQueries: data.queries,
        pagination: data.pagination,
      });
    } catch (error) {
      if (version !== pendingRequest) return;

      set({
        pendingError: error.userMessage || "Unable to load pending questions.",
      });
    } finally {
      if (version === pendingRequest) {
        set({ pendingLoading: false });
      }
    }
  },

  convertToFAQ: async (id, payload) => {
    if (get().actionLoading) return false;

    try {
      set({ actionLoading: true });

      await api.post(`/query-review/${id}/convert-to-faq`, payload);

      toast.success("FAQ published successfully.");

      await Promise.all([get().fetchDashboard(), get().fetchPendingQueries()]);

      return true;
    } catch (error) {
      toast.error(error.userMessage || "Unable to create FAQ.");

      return false;
    } finally {
      set({ actionLoading: false });
    }
  },

  ignoreQuery: async (id) => {
    if (get().actionLoading) return false;

    try {
      set({ actionLoading: true });

      await api.patch(`/query-review/${id}/ignore`);

      toast.success("Question marked as ignored.");

      await Promise.all([get().fetchDashboard(), get().fetchPendingQueries()]);

      return true;
    } catch (error) {
      toast.error(error.userMessage || "Unable to ignore question.");

      return false;
    } finally {
      set({ actionLoading: false });
    }
  },

  refreshAll: async () => {
    await Promise.all([
      get().fetchDashboard(),
      get().fetchPendingQueries(get().pagination?.page || 1),
    ]);
  },

  resetAnalytics: () => {
    ++dashboardRequest;
    ++pendingRequest;

    set({
      dashboard: null,
      pendingQueries: [],
      pagination: null,
      loading: false,
      refreshing: false,
      pendingLoading: false,
      error: null,
      pendingError: null,
      lastUpdated: null,
    });
  },
}));

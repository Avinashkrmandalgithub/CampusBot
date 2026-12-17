import { create } from "zustand";
import toast from "react-hot-toast";
import api from "../utils/api";

let requestVersion = 0;

export const useEventStore = create((set, get) => ({
  events: [],
  loading: false,
  actionLoading: false,
  error: null,

  fetchEvents: async () => {
    const version = ++requestVersion;

    try {
      set({ loading: true, error: null });

      const [upcoming, past] = await Promise.all([
        api.get("/events/upcoming"),
        api.get("/events/past"),
      ]);

      const allEvents = [...upcoming.data, ...past.data];

      const uniqueEvents = [
        ...new Map(allEvents.map((event) => [event._id, event])).values(),
      ];

      if (version === requestVersion) {
        set({ events: uniqueEvents });
      }
    } catch (error) {
      if (version === requestVersion) {
        set({
          error: error.userMessage || "Unable to load events",
        });
      }
    } finally {
      if (version === requestVersion) {
        set({ loading: false });
      }
    }
  },

  createEvent: async (payload) => {
    if (get().actionLoading) return false;

    try {
      set({ actionLoading: true });

      const { data } = await api.post("/events", payload);

      requestVersion++;

      set((state) => ({
        events: [...state.events, data.event],
        loading: false,
      }));

      toast.success("Event created successfully");

      return true;
    } catch (error) {
      toast.error(error.userMessage || "Failed to create event");
      return false;
    } finally {
      set({ actionLoading: false });
    }
  },

  updateEvent: async (id, payload) => {
    if (get().actionLoading) return false;

    try {
      set({ actionLoading: true });

      const { data } = await api.put(`/events/${id}`, payload);

      requestVersion++;

      set((state) => ({
        events: state.events.map((event) =>
          event._id === id ? data.event : event,
        ),
        loading: false,
      }));

      toast.success("Event updated successfully");

      return true;
    } catch (error) {
      toast.error(error.userMessage || "Failed to update event");
      return false;
    } finally {
      set({ actionLoading: false });
    }
  },

  deleteEvent: async (id) => {
    if (get().actionLoading) return false;

    try {
      set({ actionLoading: true });

      await api.delete(`/events/${id}`);

      requestVersion++;

      set((state) => ({
        events: state.events.filter((event) => event._id !== id),
        loading: false,
      }));

      toast.success("Event deleted successfully");

      return true;
    } catch (error) {
      toast.error(error.userMessage || "Failed to delete event");
      return false;
    } finally {
      set({ actionLoading: false });
    }
  },
}));

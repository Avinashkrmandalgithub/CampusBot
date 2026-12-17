import { create } from "zustand";
import { persist } from "zustand/middleware";

const defaults = {
  language: "en-IN",
  compactMode: false,
  animations: true,
  showTimestamps: true,
  showSuggestions: true,
  showResponseTime: true,
  speechRate: 1,
};

export const useSettingsStore = create(
  persist(
    (set) => ({
      ...defaults,

      updateSettings: (settings) => {
        set(settings);
      },

      resetSettings: () => {
        set(defaults);
      },
    }),
    {
      name: "campusbot-preferences",
      version: 1,
    },
  ),
);

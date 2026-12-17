import { useState } from "react";

import {
  Settings2,
  Volume2,
  Palette,
  MessageSquare,
  RotateCcw,
  Save,
  Check,
  Globe,
  AudioLines,
} from "lucide-react";

import toast from "react-hot-toast";

import { useSettingsStore } from "../store/useSettingsStore";
import { useChatStore } from "../store/useChatStore";

const Toggle = ({ enabled, onChange, label }) => (
  <button
    type="button"
    role="switch"
    aria-label={label}
    aria-checked={enabled}
    onClick={onChange}
    className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
      enabled ? "bg-blue-500" : "bg-slate-700"
    }`}
  >
    <span
      className={`absolute left-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-white transition-transform duration-200 ${
        enabled ? "translate-x-5" : "translate-x-0"
      }`}
    >
      {enabled && <Check size={11} className="text-blue-600" />}
    </span>
  </button>
);

const SettingsCard = ({ icon: Icon, title, description, children }) => (
  <section className="overflow-hidden rounded-2xl border border-white/8 bg-[#101827]/80">
    <div className="flex items-center gap-4 border-b border-white/6 p-5 sm:p-6">
      <div className="rounded-xl border border-blue-400/10 bg-blue-500/10 p-3">
        <Icon size={21} className="text-blue-400" />
      </div>

      <div>
        <h2 className="font-semibold text-white">{title}</h2>

        <p className="mt-1 text-xs leading-5 text-slate-400">{description}</p>
      </div>
    </div>

    <div className="divide-y divide-white/6 px-5 sm:px-6">{children}</div>
  </section>
);

const SettingRow = ({ title, description, children }) => (
  <div className="flex flex-wrap items-center justify-between gap-4 py-5">
    <div className="min-w-0 flex-1">
      <h3 className="text-sm font-medium text-slate-200">{title}</h3>

      <p className="mt-1 text-xs leading-5 text-slate-500">{description}</p>
    </div>

    {children}
  </div>
);

const SettingsPage = () => {
  const settings = useSettingsStore();

  const { voiceEnabled, toggleVoice } = useChatStore();

  const [form, setForm] = useState({
    language: settings.language,
    compactMode: settings.compactMode,
    animations: settings.animations,
    showTimestamps: settings.showTimestamps,
    showSuggestions: settings.showSuggestions,
    showResponseTime: settings.showResponseTime,
    speechRate: settings.speechRate,
    voiceEnabled,
  });

  const update = (key, value) => {
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));
  };

  const saveSettings = () => {
    const { voiceEnabled: selectedVoice, ...preferences } = form;

    settings.updateSettings(preferences);

    if (selectedVoice !== voiceEnabled) {
      toggleVoice();
    }

    toast.success("Preferences saved.");
  };

  const resetSettings = () => {
    settings.resetSettings();

    if (voiceEnabled) {
      toggleVoice();
    }

    setForm({
      language: "en-IN",
      compactMode: false,
      animations: true,
      showTimestamps: true,
      showSuggestions: true,
      showResponseTime: true,
      speechRate: 1,
      voiceEnabled: false,
    });

    toast.success("Default preferences restored.");
  };

  const toggleOptions = [
    {
      key: "showTimestamps",
      title: "Message timestamps",
      description: "Show the time beside each message.",
    },
    {
      key: "showSuggestions",
      title: "Suggested questions",
      description: "Show related questions after responses.",
    },
    {
      key: "showResponseTime",
      title: "Response time",
      description: "Display backend response duration.",
    },
  ];

  return (
    <div className="mx-auto w-full max-w-4xl space-y-6 py-7 sm:py-10">
      <header className="mb-8">
        <div className="mb-3 flex items-center gap-2 text-blue-400">
          <Settings2 size={17} />

          <span className="text-xs font-semibold uppercase tracking-[0.18em]">
            Preferences
          </span>
        </div>

        <h1 className="text-3xl font-semibold tracking-tight text-white">
          Settings
        </h1>

        <p className="mt-2 text-sm text-slate-400">
          Personalize your CampusBot experience on this device.
        </p>
      </header>

      <SettingsCard
        icon={Globe}
        title="Language & voice"
        description="Customize microphone input and spoken responses."
      >
        <SettingRow
          title="Speech language"
          description="Preferred language for voice features."
        >
          <select
            value={form.language}
            onChange={(event) => update("language", event.target.value)}
            aria-label="Speech language"
            className="rounded-xl border border-white/10 bg-[#0b1220] px-4 py-2.5 text-sm text-white"
          >
            <option value="en-IN">English (India)</option>
            <option value="hi-IN">Hindi</option>
            <option value="bn-IN">Bengali</option>
          </select>
        </SettingRow>

        <SettingRow
          title="Automatic voice replies"
          description="Read CampusBot responses aloud."
        >
          <Toggle
            label="Automatic voice replies"
            enabled={form.voiceEnabled}
            onChange={() => update("voiceEnabled", !form.voiceEnabled)}
          />
        </SettingRow>

        <SettingRow
          title="Speech speed"
          description="Adjust the reading speed."
        >
          <div className="flex items-center gap-3">
            <AudioLines size={17} className="text-blue-400" />

            <input
              type="range"
              min="0.5"
              max="1.5"
              step="0.1"
              value={form.speechRate}
              aria-label="Speech speed"
              onChange={(event) =>
                update("speechRate", Number(event.target.value))
              }
              className="w-28 accent-blue-500"
            />

            <span className="w-10 text-sm text-blue-300">
              {form.speechRate.toFixed(1)}x
            </span>
          </div>
        </SettingRow>
      </SettingsCard>

      <SettingsCard
        icon={Palette}
        title="Appearance"
        description="Control spacing and interface motion."
      >
        <SettingRow
          title="Compact mode"
          description="Reduce spacing between chat messages."
        >
          <Toggle
            label="Compact mode"
            enabled={form.compactMode}
            onChange={() => update("compactMode", !form.compactMode)}
          />
        </SettingRow>

        <SettingRow
          title="Interface animations"
          description="Enable transitions and animated effects."
        >
          <Toggle
            label="Interface animations"
            enabled={form.animations}
            onChange={() => update("animations", !form.animations)}
          />
        </SettingRow>
      </SettingsCard>

      <SettingsCard
        icon={MessageSquare}
        title="Conversation"
        description="Choose what appears in your chats."
      >
        {toggleOptions.map((item) => (
          <SettingRow
            key={item.key}
            title={item.title}
            description={item.description}
          >
            <Toggle
              label={item.title}
              enabled={form[item.key]}
              onChange={() => update(item.key, !form[item.key])}
            />
          </SettingRow>
        ))}
      </SettingsCard>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
        <button
          onClick={resetSettings}
          className="flex items-center justify-center gap-2 rounded-xl border border-white/10 px-5 py-3 text-sm text-slate-300 hover:bg-white/5"
        >
          <RotateCcw size={17} />
          Reset to defaults
        </button>

        <button
          onClick={saveSettings}
          className="primary-button flex items-center justify-center gap-2 px-6 py-3 text-sm font-medium"
        >
          <Save size={17} />
          Save changes
        </button>
      </div>

      <div className="flex items-center justify-center gap-2 pb-5 text-xs text-slate-500">
        <Volume2 size={14} />
        Voice availability depends on your browser and device.
      </div>
    </div>
  );
};

export default SettingsPage;

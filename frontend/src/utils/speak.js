import { useSettingsStore } from "../store/useSettingsStore";

export const speak = (text) => {
  if (
    !("speechSynthesis" in window) ||
    typeof text !== "string" ||
    !text.trim()
  ) {
    return;
  }

  window.speechSynthesis.cancel();

  const { language, speechRate } = useSettingsStore.getState();

  const cleanText = text
    .replace(/```[\s\S]*?```/g, "")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/https?:\/\/\S+/g, "")
    .replace(/[*_#`~>|]/g, "")
    .replace(/\s+/g, " ")
    .trim();

  if (!cleanText) return;

  const utterance = new SpeechSynthesisUtterance(cleanText);

  utterance.lang = language;
  utterance.rate = speechRate;
  utterance.pitch = 1;
  utterance.volume = 1;

  const voices = window.speechSynthesis.getVoices();

  const selectedVoice =
    voices.find((voice) => voice.lang === language) ||
    voices.find((voice) => voice.lang.startsWith(language.split("-")[0]));

  if (selectedVoice) {
    utterance.voice = selectedVoice;
  }

  window.speechSynthesis.speak(utterance);
};

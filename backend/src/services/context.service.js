import { normalizeText } from "../utils/normalize.js";
import { correctQuery } from "../utils/synonyms.js";
import { detectIntent } from "../utils/intent.js";

const COURSE_CODES = new Set([
  "bca",
  "mca",
  "bba",
  "mba",
  "btech",
  "mtech",
  "bsc",
  "msc",
  "bcom",
  "mcom",
  "bpharm",
  "dpharm",
  "phd",
  "llb",
  "llm",
  "gnm",
]);

const FOLLOW_UP_PATTERNS = [
  /^(and|aur|also|or)\b/,
  /^what about\b/,
  /^how about\b/,
  /^tell me more\b/,
  /^more details\b/,
  /^explain more\b/,
  /^uska\b/,
  /^uski\b/,
  /^iska\b/,
  /^iski\b/,
  /^fir\b/,
  /^phir\b/,
  /\b(its|that|this|same)\b/,
];

const COURSE_TOPICS = new Set([
  "fees",
  "admission",
  "placement",
  "academic",
  "exam",
  "scholarship",
]);

const TOPIC_KEYWORDS = [
  "duration",
  "eligibility",
  "syllabus",
  "placement",
  "placements",
  "fees",
  "fee",
  "salary",
  "package",
  "admission",
  "internship",
  "exam",
  "result",
  "subjects",
  "semester",
  "attendance",
  "scholarship",
  "curriculum",
  "schedule",
];

const RESET_PHRASES = new Set([
  "reset context",
  "clear context",
  "forget previous conversation",
  "start over",
  "new conversation",
  "forget everything",
]);

export const extractCourse = (text) => {
  const words = normalizeText(text).split(/\s+/);

  const course = words.find((word) => COURSE_CODES.has(word));

  return course ? course.toUpperCase() : null;
};

export const extractSemester = (text) => {
  const normalized = normalizeText(text);

  const match = normalized.match(/\bsemester\s+(\d{1,2})\b/);

  if (!match) return null;

  const semester = Number(match[1]);

  return semester > 0 ? semester : null;
};

export const extractTopic = (text) => {
  const normalized = normalizeText(text);
  const words = new Set(normalized.split(/\s+/));

  return TOPIC_KEYWORDS.find((keyword) => words.has(keyword)) || null;
};

export const detectLanguage = (text) => {
  if (/[\u0980-\u09FF]/u.test(text)) {
    return "bengali";
  }

  if (/[\u0900-\u097F]/u.test(text)) {
    return "hindi";
  }

  if (
    /\b(kya|kab|kaise|kese|hai|hain|aur|mujhe|batao|kitna|kitni|kahan|uska|uski)\b/i.test(
      text,
    )
  ) {
    return "hinglish";
  }

  return "english";
};

export const isFollowUp = (text) => {
  const normalized = normalizeText(text);

  return FOLLOW_UP_PATTERNS.some((pattern) => pattern.test(normalized));
};

export const getEmptyContext = () => ({
  course: null,
  semester: null,
  lastIntent: null,
  lastTopic: null,
  language: "auto",
});

export const resolveContext = (message, previousContext = {}) => {
  const previous = {
    ...getEmptyContext(),
    ...previousContext,
  };

  const normalized = normalizeText(message);
  const corrected = correctQuery(normalized);

  if (RESET_PHRASES.has(normalized)) {
    return {
      originalQuery: message,
      resolvedQuery: "",
      context: getEmptyContext(),
      isFollowUp: false,
      contextUsed: false,
      reset: true,
    };
  }

  const explicitCourse = extractCourse(corrected);
  const explicitSemester = extractSemester(corrected);
  const currentTopic = extractTopic(corrected);
  const currentIntent = detectIntent(corrected);
  const language = detectLanguage(message);

  const followUp = isFollowUp(message);

  const courseChanged = Boolean(
    explicitCourse && previous.course && explicitCourse !== previous.course,
  );

  const shortQuery = corrected.split(/\s+/).length <= 4;

  const needsCourse =
    COURSE_TOPICS.has(currentIntent) ||
    Boolean(currentTopic) ||
    (followUp && currentIntent === "unknown");

  const independentCampusTopic =
    /\b(hostel|library|transport|bus|mess|canteen)\b/.test(corrected);

  const usePreviousCourse =
    !independentCampusTopic &&
    !explicitCourse &&
    Boolean(previous.course) &&
    needsCourse &&
    (followUp || shortQuery);

  const course = explicitCourse || previous.course;

  const semester =
    explicitSemester ?? (courseChanged ? null : previous.semester);

  let resolvedQuery = corrected;
  let contextUsed = false;

  if (followUp) {
    resolvedQuery = resolvedQuery
      .replace(
        /^(what about|how about|and|aur|also|uska|uski|iska|iski|fir|phir)\b\s*/i,
        "",
      )
      .replace(/\b(its|same)\b/gi, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  if (usePreviousCourse) {
    resolvedQuery = `${course} ${resolvedQuery}`;
    contextUsed = true;
  }

  const semesterRelevant =
    currentIntent === "exam" ||
    currentIntent === "academic" ||
    ["result", "schedule", "subjects"].includes(currentTopic);

  if (
    !explicitSemester &&
    !courseChanged &&
    semester &&
    semesterRelevant &&
    (followUp || shortQuery)
  ) {
    resolvedQuery += ` semester ${semester}`;
    contextUsed = true;
  }

  const topicContinuation =
    followUp &&
    !currentTopic &&
    previous.lastTopic &&
    (explicitCourse ||
      explicitSemester ||
      /^(tell me more|more details|explain more)$/.test(corrected));

  if (topicContinuation) {
    resolvedQuery = [
      explicitCourse || previous.course,
      explicitSemester ? `semester ${explicitSemester}` : "",
      previous.lastTopic,
    ]
      .filter(Boolean)
      .join(" ");

    contextUsed = true;
  }

  resolvedQuery = resolvedQuery.replace(/\s+/g, " ").trim();

  const resolvedIntent = detectIntent(resolvedQuery);

  const context = {
    course,
    semester,
    lastIntent:
      resolvedIntent !== "unknown"
        ? resolvedIntent
        : courseChanged
          ? null
          : previous.lastIntent,
    lastTopic:
      currentTopic ||
      (topicContinuation
        ? previous.lastTopic
        : courseChanged
          ? null
          : previous.lastTopic),
    language,
  };

  return {
    originalQuery: message,
    resolvedQuery,
    context,
    isFollowUp: followUp || contextUsed,
    contextUsed,
    reset: false,
  };
};

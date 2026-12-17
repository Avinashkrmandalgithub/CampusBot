import { normalizeText } from "./normalize.js";
import { concept } from "./synonyms.js";

const STOP_WORDS = new Set([
  "a",
  "an",
  "the",
  "is",
  "are",
  "was",
  "were",
  "am",
  "be",
  "been",
  "being",
  "to",
  "of",
  "in",
  "on",
  "at",
  "for",
  "from",
  "with",
  "and",
  "or",
  "but",
  "what",
  "which",
  "who",
  "whom",
  "when",
  "where",
  "why",
  "how",
  "can",
  "could",
  "would",
  "should",
  "do",
  "does",
  "did",
  "me",
  "my",
  "i",
  "we",
  "you",
  "your",
  "please",
  "tell",
  "about",
  "give",
  "show",
  "get",
  "find",
  "know",
  "want",
  "need",
  "provide",
  "information",
  "details",
  "official",
  "link",
  "url",
  "website",
  "ka",
  "ki",
  "ke",
  "ko",
  "hai",
  "hain",
  "se",
  "mein",
  "mai",
  "milega",
  "milegi",
  "hoga",
  "hogi",
  "chahiye",
  "bata",
  "dena",
  "karo",
  "mera",
  "meri",
  "mujhe",
  "bhi",
  "par",
  "ji",
  "kitna",
  "kitni",
  "kitne",
  "kitnaa",
  "kitnee",
  "kitneka",
  "batao",
  "bataiye",
  "bataana",
  "btao",
  "btana",
  "batado",
  "btado",
  "bataoge",
  "please",
  "pls",
  "plz",
  "much",
  "mera",
  "mujhe",
  "lagta",
  "lagti",
  "lagenge",
  "lagega",
  "padta",
  "padti",
  "padega",
  "padegi",
  "hota",
  "hoti",
  "hote",
  "bhai",
  "bro",
  "yaar",
]);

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
  "ba",
  "ma",
  "phd",
  "bpharm",
  "dpharm",
  "gnm",
  "llb",
  "llm",
]);

const IMPORTANT_KEYWORDS = new Set([
  "exam",
  "schedule",
  "result",
  "practical",
  "scholarship",
  "fee",
  "payment",
  "refund",
  "placement",
  "internship",
  "admission",
  "eligibility",
  "registration",
  "hostel",
  "library",
  "transport",
  "bus",
  "holiday",
  "deadline",
  "syllabus",
  "attendance",
  "certificate",
  "marksheet",
  "backlog",
  "ranking",
  "salary",
  "package",
  "creator",
  "hackathon",
  "workshop",
  "seminar",
  "timing",
  "refund",
  "wifi",
  "contact",
  "duration",
]);

const GENERIC_WORDS = new Set([
  "brainware",
  "university",
  "college",
  "campus",
  "student",
  "semester",
  "course",
]);

export const tokenize = (text) => {
  if (!text || typeof text !== "string") {
    return [];
  }

  const words = normalizeText(text)
    .split(/\s+/)
    .filter(Boolean)
    .filter((word) => !STOP_WORDS.has(word))
    .map(concept);

  const tokens = new Set(words);

  if (tokens.has("fee")) {
    tokens.delete("amount");
  }

  return [...tokens];
};

const extractSemester = (text) => {
  const match = normalizeText(text).match(/\bsemester\s+(\d+)\b/);

  return match ? Number(match[1]) : null;
};

const extractCourses = (tokens) => {
  return tokens.filter((word) => COURSE_CODES.has(word));
};

const roundScore = (score) => {
  return Number(score.toFixed(4));
};

export const scoreMatch = ({
  query,
  title = "",
  content = "",
  tags = [],
  category = "",
  intent = "unknown",
  documentIntent = "unknown",
}) => {
  if (!query || typeof query !== "string") {
    return 0;
  }

  const normalizedQuery = normalizeText(query);
  const normalizedTitle = normalizeText(title);

  const queryTokens = tokenize(normalizedQuery);

  if (!queryTokens.length) {
    return 0;
  }

  if (normalizedTitle && normalizedQuery === normalizedTitle) {
    return 1;
  }

  const meaningfulTitle = tokenize(normalizedTitle);

  const sameMeaningfulWords =
    queryTokens.length >= 2 &&
    queryTokens.length === meaningfulTitle.length &&
    queryTokens.every((word) => meaningfulTitle.includes(word));

  const hasCourse = queryTokens.some((word) => COURSE_CODES.has(word));

  const isFeeQuery = queryTokens.includes("fee");

  if (sameMeaningfulWords && hasCourse && isFeeQuery) {
    return 1;
  }

  const titleTokens = new Set(tokenize(title));
  const contentTokens = new Set(tokenize(content));

  const tagTokens = new Set(
    tokenize(Array.isArray(tags) ? tags.join(" ") : ""),
  );

  const categoryTokens = new Set(tokenize(category));

  const allTokens = new Set([
    ...titleTokens,
    ...contentTokens,
    ...tagTokens,
    ...categoryTokens,
  ]);

  const fullText = `${title} ${content} ${
    Array.isArray(tags) ? tags.join(" ") : ""
  }`;

  // Course validation
  const queryCourses = extractCourses(queryTokens);

  if (queryCourses.some((course) => !allTokens.has(course))) {
    return 0;
  }

  // Semester validation
  const querySemester = extractSemester(normalizedQuery);

  if (querySemester !== null) {
    const documentSemester = extractSemester(fullText);

    if (documentSemester !== querySemester) {
      return 0;
    }
  }

  // Important keyword validation
  const importantWords = queryTokens.filter((word) =>
    IMPORTANT_KEYWORDS.has(word),
  );

  const missingImportantWords = importantWords.filter(
    (word) => !allTokens.has(word),
  );

  if (missingImportantWords.length > 0) {
    return 0;
  }

  let matchedCount = 0;
  let strongMatchCount = 0;
  let weightedScore = 0;

  for (const word of queryTokens) {
    if (titleTokens.has(word)) {
      weightedScore += 1;
      matchedCount++;
      strongMatchCount++;
    } else if (tagTokens.has(word)) {
      weightedScore += 0.9;
      matchedCount++;
      strongMatchCount++;
    } else if (categoryTokens.has(word)) {
      weightedScore += 0.75;
      matchedCount++;
    } else if (contentTokens.has(word)) {
      weightedScore += 0.5;
      matchedCount++;
    }
  }

  if (matchedCount === 0 || strongMatchCount === 0) {
    return 0;
  }

  const matchRatio = matchedCount / queryTokens.length;

  if (matchRatio < 0.6) {
    return 0;
  }

  const specificWords = queryTokens.filter(
    (word) =>
      !GENERIC_WORDS.has(word) &&
      !COURSE_CODES.has(word) &&
      !/^\d+$/.test(word),
  );

  if (specificWords.length > 0) {
    const hasRelevantTopic = specificWords.some(
      (word) => titleTokens.has(word) || tagTokens.has(word),
    );

    if (!hasRelevantTopic) {
      return 0;
    }
  }

  const weightedRatio = weightedScore / queryTokens.length;

  const strongMatchRatio = strongMatchCount / queryTokens.length;

  let finalScore =
    matchRatio * 0.45 + weightedRatio * 0.35 + strongMatchRatio * 0.15;

  if (
    intent !== "unknown" &&
    documentIntent !== "unknown" &&
    intent === documentIntent
  ) {
    finalScore += 0.05;
  }

  return roundScore(Math.min(finalScore, 0.99));
};

export const getMatchLevel = (score) => {
  if (score >= 0.85) return "high";
  if (score >= 0.7) return "medium";
  if (score >= 0.5) return "low";

  return "irrelevant";
};

import { normalizeText } from "../utils/normalize.js";
import { correctQuery } from "../utils/synonyms.js";
import { analyzeIntent } from "../utils/intent.js";
import { tokenize } from "../utils/scoring.js";
import { searchKnowledgeBase } from "./knowledgeSearch.js";
import { aiFallback } from "./aiFallback.js";

const HIGH_SCORE = 0.85;
const MIN_SCORE = 0.7;
const AMBIGUITY_THRESHOLD = 0.05;

const CLARIFICATIONS = {
  exam: [
    "Examination schedule",
    "Examination results",
    "Examination registration",
    "Admit card download",
    "Backlog examination",
  ],

  fees: [
    "Course fee structure",
    "Fee payment procedure",
    "Hostel fees",
    "Examination fees",
    "Fee refund policy",
  ],

  admission: [
    "Admission procedure",
    "Eligibility criteria",
    "Required documents",
    "Admission deadline",
  ],

  scholarship: [
    "Scholarship eligibility",
    "Scholarship application procedure",
    "Merit scholarship",
    "Scholarship deadline",
  ],

  placement: [
    "Highest placement package",
    "Average placement package",
    "Placement percentage",
    "Recruiting companies",
    "Internship opportunities",
  ],

  hostel: [
    "Hostel fees",
    "Hostel facilities",
    "Hostel rules",
    "Hostel room availability",
  ],

  library: [
    "Library timings",
    "Library facilities",
    "Book issue procedure",
    "Digital library",
  ],

  transport: ["Bus routes", "Bus timings", "Transport fees"],

  academic: [
    "Course syllabus",
    "Attendance requirements",
    "Academic calendar",
    "Class timetable",
  ],

  event: ["Upcoming events", "Upcoming workshops", "Upcoming hackathons"],

  news: ["Latest news", "Examination notices", "Holiday list"],

  university: [
    "Available courses",
    "University ranking",
    "Campus facilities",
    "University location",
  ],

  contact: [
    "University contact number",
    "Admission helpline",
    "University email",
    "University address",
  ],
};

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

const CAMPUS_TERMS = new Set([
  "brainware",
  "university",
  "college",
  "campus",
  "campusbot",
  "portal",
  "student",
  "faculty",
  "department",
  "admission",
  "exam",
  "fee",
  "result",
  "scholarship",
  "placement",
  "hostel",
  "notice",
  "event",
  "library",
  "contact",
  "deadline",
  "policy",
  "semester",
  "attendance",
  "registration",
  "admit",
  "duration",
  "syllabus",
  "eligibility",
  "salary",
  "package",
  "timetable",
]);

const DEFAULT_SUGGESTIONS = [
  "Examination schedule",
  "Fee structure",
  "Placement information",
  "Upcoming events",
];

const createResponse = ({
  reply,
  source,
  intent,
  confidence = 0,
  sourceUrl = null,
  suggestions = [],
  resolved = false,
  ...extra
}) => ({
  reply,
  source,
  intent,
  confidence,
  sourceUrl,
  suggestions,
  resolved,
  ...extra,
});

const getClarification = (intent, suggestions) => {
  const uniqueSuggestions = [...new Set(suggestions.filter(Boolean))].slice(
    0,
    5,
  );

  return createResponse({
    reply: `Could you please select what you'd like to know?\n\n${uniqueSuggestions
      .map((item) => `• ${item}`)
      .join("\n")}`,
    source: "clarification",
    intent,
    suggestions: uniqueSuggestions,
  });
};

const getCourseSuggestions = (course) => [
  `${course} fee structure`,
  `${course} admission procedure`,
  `${course} course duration`,
  `${course} syllabus`,
  `${course} placements`,
];

const getRelatedQuestions = (results, selectedId) => {
  return [
    ...new Set(
      results
        .filter(
          (item) => String(item.id) !== String(selectedId) && item.score >= 0.6,
        )
        .map((item) => item.title)
        .filter(Boolean),
    ),
  ].slice(0, 3);
};

const getSafeUrl = (value) => {
  if (!value || typeof value !== "string") {
    return null;
  }

  try {
    const url = new URL(value);

    return ["https:", "http:"].includes(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
};

const isGeneralQuestion = (query, tokens, intent) => {
  if (intent !== "unknown") return false;

  const campusRelated = tokens.some(
    (word) => CAMPUS_TERMS.has(word) || COURSE_CODES.has(word),
  );

  if (campusRelated) return false;

  return /^(explain|define|what is|what are|how does|how to|difference between|describe|teach me|tell me about)\b/i.test(
    query,
  );
};

const getMultipleResults = (items, intent) => {
  const selectedItems = items.slice(0, 5);

  const heading =
    intent === "event" ? "📅 Upcoming Campus Events" : "📢 University Notices";

  const reply = selectedItems
    .map((item, index) => `${index + 1}. ${item.reply}`)
    .join("\n\n");

  return createResponse({
    reply: `${heading}\n\n${reply}`,
    source: intent,
    intent,
    confidence: selectedItems[0].score,
    resolved: true,

    references: selectedItems.map((item) => ({
      id: item.id,
      title: item.title,
      sourceUrl: getSafeUrl(item.sourceUrl),
      date: item.date,
    })),

    suggestions: CLARIFICATIONS[intent] || [],
  });
};

export const generateAnswer = async (
  message,
  search = searchKnowledgeBase,
  generate = aiFallback,
) => {
  const normalized = normalizeText(message);
  const query = correctQuery(normalized);

  const { intent, secondaryIntents } = analyzeIntent(query);

  const tokens = tokenize(query);

  const course = tokens.find((word) => COURSE_CODES.has(word))?.toUpperCase();

  if (intent === "greeting") {
    return createResponse({
      reply:
        "Hi! 👋 I'm CampusBot, your AI campus assistant. How can I help you today?",
      source: "greeting",
      intent,
      confidence: 1,
      resolved: true,
      suggestions: DEFAULT_SUGGESTIONS,
    });
  }

  if (/^(thanks|thank you|thankyou|thank u|dhanyawad)$/.test(query)) {
    return createResponse({
      reply:
        "You're welcome! 😊 Feel free to ask me anything else about your campus.",
      source: "greeting",
      intent: "gratitude",
      resolved: true,
      suggestions: DEFAULT_SUGGESTIONS,
    });
  }

  if (!tokens.length) {
    return getClarification("unknown", DEFAULT_SUGGESTIONS);
  }

  if (tokens.length === 1 && course) {
    return getClarification("university", getCourseSuggestions(course));
  }

  if (
  tokens.length === 1 &&
  CLARIFICATIONS[intent] &&
  !["event", "news"].includes(intent)
) {
  const matches = await search(query, intent);

  const exact = matches.find(
    (item) =>
      normalizeText(item.title || "") === query &&
      item.score >= 0.85
  );

  if (exact) {
    return createResponse({
      reply: exact.reply,
      source: exact.type,
      intent,
      secondaryIntents,
      confidence: exact.score,
      matchLevel: "high",
      sourceUrl: getSafeUrl(exact.sourceUrl),
      referenceId: exact.id,
      title: exact.title,
      updatedAt: exact.updatedAt,
      resolved: true,
      suggestions: getRelatedQuestions(matches, exact.id),
    });
  }

  return getClarification(intent, CLARIFICATIONS[intent]);
}

  // Events and notices

  const broadEventQuery = /^(events?|upcoming events?|campus events?)$/.test(
    query,
  );

  const broadNewsQuery =
    /^(news|notices?|latest news|latest notices?|university notices?)$/.test(
      query,
    );

  if (broadEventQuery || broadNewsQuery) {
    const type = broadEventQuery ? "event" : "news";

    const records = await search(type, type);

    const items = records
      .filter((item) => item.type === type)
      .sort((a, b) => {
        const dateA = new Date(a.date || 0).getTime();
        const dateB = new Date(b.date || 0).getTime();

        return type === "event" ? dateA - dateB : dateB - dateA;
      });

    if (items.length) {
      return getMultipleResults(items, type);
    }

    return createResponse({
      reply:
        type === "event"
          ? "There are no upcoming events listed right now."
          : "There are no published notices available right now.",
      source: "unresolved",
      intent: type,
      suggestions: DEFAULT_SUGGESTIONS,
    });
  }

  const results = await search(query, intent);

  const best = results[0];
  const second = results[1];

  // Ambiguous matches

  if (
    best &&
    second &&
    best.score >= MIN_SCORE &&
    best.score < 1 &&
    best.score - second.score < AMBIGUITY_THRESHOLD &&
    best.title !== second.title
  ) {
    const suggestions = [
      ...new Set(
        results
          .filter((item) => item.score >= MIN_SCORE)
          .map((item) => item.title)
          .filter(Boolean),
      ),
    ].slice(0, 4);

    if (suggestions.length >= 2) {
      return getClarification(intent, suggestions);
    }
  }

  // Knowledge base response

  if (best && best.score >= MIN_SCORE) {
    const sourceUrl = getSafeUrl(best.sourceUrl);

    const requestedLink = /\b(link|url|website)\b/.test(query);

    let reply = best.reply;

    if (requestedLink && !sourceUrl) {
      reply += "\n\nNo source link is attached to this record.";
    }

    let suggestions = getRelatedQuestions(results, best.id);

    if (!suggestions.length && course) {
      suggestions = getCourseSuggestions(course)
        .filter((item) => normalizeText(item) !== query)
        .slice(0, 3);
    }

    if (!suggestions.length) {
      suggestions = (CLARIFICATIONS[intent] || [])
        .filter((item) => normalizeText(item) !== query)
        .slice(0, 3);
    }

    return createResponse({
      reply,
      source: best.type,
      intent,
      secondaryIntents,
      confidence: best.score,
      matchLevel: best.score >= HIGH_SCORE ? "high" : "medium",
      sourceUrl,
      suggestions,
      resolved: true,
      referenceId: best.id,
      title: best.title,
      updatedAt: best.updatedAt,
    });
  }

  if (best && best.score >= 0.5) {
    const suggestions = [
      ...new Set(results.map((item) => item.title).filter(Boolean)),
    ].slice(0, 3);

    if (suggestions.length) {
      return getClarification(intent, suggestions);
    }
  }

  // Gemini fallback

  if (isGeneralQuestion(query, tokens, intent)) {
    const aiReply = await generate({
      question: message,
      normalizedQuestion: query,
      intent,
    });

    if (aiReply) {
      return createResponse({
        reply: aiReply,
        source: "ai",
        intent,
        resolved: true,
        disclaimer:
          "AI-generated educational response. Not official university information.",
      });
    }

    return createResponse({
      reply:
        "I'm temporarily unable to generate an answer. Please try again later.",
      source: "unavailable",
      intent,
      suggestions: DEFAULT_SUGGESTIONS,
    });
  }

  const suggestions = course
    ? getCourseSuggestions(course).slice(0, 3)
    : CLARIFICATIONS[intent]?.slice(0, 3) || DEFAULT_SUGGESTIONS;

  return createResponse({
    reply:
      "I couldn't verify this information from the available campus records. Please check your student portal or contact the concerned department.",
    source: "unresolved",
    intent,
    secondaryIntents,
    suggestions,
    resolved: false,
  });
};

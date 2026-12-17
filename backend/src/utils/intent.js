import { concept, correctQuery } from "./synonyms.js";
import { normalizeText } from "./normalize.js";

const INTENT_KEYWORDS = {

    duration: {
    keywords: [
      "duration",
      "length",
      "years",
      "year",
      "saal",
    ],

    phrases: [
      "course duration",
      "program duration",
      "programme duration",
      "how long",
      "kitne saal",
    ],
  },
  exam: {
    keywords: [
      "exam",
      "practical",
      "assessment",
      "internal",
      "external",
      "backlog",
      "supplementary",
      "midterm",
      "marksheet",
    ],
    phrases: [
      "exam schedule",
      "exam date",
      "exam registration",
      "admit card",
      "semester exam",
      "exam result",
      "practical exam",
    ],
  },

  fees: {
    keywords: [
      "fee",
      "payment",
      "tuition",
      "installment",
      "refund",
      "charges",
      "cost",
    ],
    phrases: [
      "fee structure",
      "fee payment",
      "tuition fee",
      "payment deadline",
      "semester fee",
      "exam fee",
    ],
  },

  admission: {
    keywords: [
      "admission",
      "application",
      "eligibility",
      "enrollment",
      "counselling",
    ],
    phrases: [
      "admission process",
      "admission procedure",
      "admission deadline",
      "eligibility criteria",
      "required document",
    ],
  },

  scholarship: {
    keywords: ["scholarship", "waiver", "financial", "merit"],
    phrases: [
      "financial aid",
      "merit scholarship",
      "fee waiver",
      "scholarship eligibility",
    ],
  },

  placement: {
    keywords: [
      "placement",
      "recruitment",
      "recruiter",
      "salary",
      "package",
      "internship",
      "job",
    ],
    phrases: [
      "highest package",
      "average package",
      "placement record",
      "campus recruitment",
      "placement percentage",
      "placement rate",
    ],
  },

  hostel: {
    keywords: ["hostel", "mess", "room", "residential"],
    phrases: [
      "hostel fee",
      "hostel facility",
      "hostel timing",
      "room availability",
      "boys hostel",
      "girls hostel",
    ],
  },

  library: {
    keywords: ["library", "book", "journal", "librarian"],
    phrases: [
      "library timing",
      "library card",
      "digital library",
      "book issue",
      "book return",
    ],
  },

  transport: {
    keywords: ["transport", "bus", "shuttle", "pickup"],
    phrases: ["bus timing", "bus route", "transport fee", "bus schedule"],
  },

  event: {
    keywords: [
      "event",
      "fest",
      "seminar",
      "webinar",
      "hackathon",
      "workshop",
      "competition",
      "convocation",
      "orientation",
    ],
    phrases: [
      "upcoming event",
      "technical fest",
      "cultural fest",
      "event registration",
      "upcoming workshop",
    ],
  },

  news: {
    keywords: ["news", "notice", "holiday", "update", "notification"],
    phrases: [
      "latest news",
      "latest notice",
      "official notice",
      "holiday list",
      "recent update",
    ],
  },

  academic: {
    keywords: [
      "syllabus",
      "curriculum",
      "attendance",
      "subject",
      "assignment",
      "credit",
      "cgpa",
      "sgpa",
      "class",
      "duration",
      "curriculum",
      "specialization",
      "credits",
      "qualification",
    ],
    phrases: [
      "class schedule",
      "academic calendar",
      "attendance percentage",
      "course duration",
      "credit system",
      "course duration",
      "program duration",
      "total semester",
      "course structure",
      "academic qualification",
    ],
  },

  university: {
    keywords: [
      "university",
      "college",
      "campus",
      "ranking",
      "infrastructure",
      "department",
      "course",
      "faculty",
      "accreditation",
      "facility",
    ],
    phrases: [
      "university ranking",
      "campus facility",
      "university location",
      "campus size",
    ],
  },

  contact: {
    keywords: [
      "contact",
      "phone",
      "email",
      "helpline",
      "telephone",
      "location",
    ],
    phrases: [
      "contact number",
      "email id",
      "phone number",
      "help desk",
      "how to reach",
    ],
  },

  creator: {
    keywords: ["creator", "developer", "founder"],
    phrases: [
      "who creator you",
      "who creator campusbot",
      "your creator",
      "development team",
    ],
  },
};

const GREETINGS = new Set([
  "hi",
  "hello",
  "hey",
  "hii",
  "hiii",
  "namaste",
  "good morning",
  "good evening",
  "good afternoon",
  "hello campusbot",
  "hi campusbot",
  "hey campusbot",
  "how are you",
]);

export const analyzeIntent = (text) => {
  const normalized = normalizeText(text);

  if (!normalized) {
    return {
      intent: "unknown",
      score: 0,
      matchedKeywords: [],
      secondaryIntents: [],
    };
  }

  if (GREETINGS.has(normalized)) {
    return {
      intent: "greeting",
      score: 10,
      matchedKeywords: [normalized],
      secondaryIntents: [],
    };
  }

  const corrected = correctQuery(normalized);

  const tokens = corrected.split(/\s+/).filter(Boolean).map(concept);

  const tokenSet = new Set(tokens);
  const sentence = ` ${tokens.join(" ")} `;

  const scores = [];

  for (const [intent, config] of Object.entries(INTENT_KEYWORDS)) {
    let score = 0;
    const matchedKeywords = [];

    for (const keyword of config.keywords) {
      if (tokenSet.has(keyword)) {
        score += 2;
        matchedKeywords.push(keyword);
      }
    }

    for (const phrase of config.phrases) {
      if (sentence.includes(` ${phrase} `)) {
        score += 5;
        matchedKeywords.push(phrase);
      }
    }

    if (score > 0) {
      scores.push({
        intent,
        score,
        matchedKeywords,
      });
    }
  }

  scores.sort((a, b) => b.score - a.score);

  const best = scores[0];

  return {
    intent: best?.intent || "unknown",
    score: best?.score || 0,
    matchedKeywords: best?.matchedKeywords || [],
    secondaryIntents: scores.slice(1).map((item) => item.intent),
  };
};

export const detectIntent = (text) => {
  return analyzeIntent(text).intent;
};

import test from "node:test";
import assert from "node:assert/strict";

import { normalizeText } from "../src/utils/normalize.js";

import {
  correctTypo,
  editDistance,
  concept,
  expandWords,
} from "../src/utils/synonyms.js";

import { detectIntent, analyzeIntent } from "../src/utils/intent.js";

import { scoreMatch, getMatchLevel } from "../src/utils/scoring.js";

import { generateAnswer } from "../src/services/answer.js";

const mockData = [
  {
    id: "1",
    type: "faq",
    title: "BCA semester 5 examination schedule",
    reply: "The examination schedule is available.",
    tags: ["bca", "exam", "schedule"],
    category: "Exams",
    sourceUrl: "https://example.com/exams",
  },
  {
    id: "2",
    type: "faq",
    title: "Library timings",
    reply: "Library opens at 9 AM.",
    tags: ["library", "timing"],
    category: "Library",
  },
  {
    id: "3",
    type: "faq",
    title: "Who created you, CampusBot?",
    reply: "CampusBot was created by Team CampusBot.",
    tags: ["creator", "campusbot"],
    category: "General",
  },
  {
    id: "4",
    type: "faq",
    title: "Merit scholarship",
    reply: "BCA semester 5 students may apply for scholarships.",
    tags: ["scholarship"],
    category: "General",
  },
];

const mockSearch = async (query, intent) => {
  return mockData
    .map((item) => {
      const score = scoreMatch({
        query,
        title: item.title,
        content: item.reply,
        tags: item.tags,
        category: item.category,
        intent,
        documentIntent: detectIntent(item.title),
      });

      return {
        ...item,
        score,
        matchLevel: getMatchLevel(score),
      };
    })
    .filter((item) => item.score >= 0.5)
    .sort((a, b) => b.score - a.score);
};

const mockAI = async () => {
  return "Binary search is a searching algorithm.";
};

const ask = (message) => {
  return generateAnswer(message, mockSearch, mockAI);
};

// Normalization

test("Normalize university abbreviation", () => {
  assert.equal(normalizeText("BWU"), "brainware university");
});

test("Normalize semester format", () => {
  assert.equal(normalizeText("BCA 5th Sem"), "bca semester 5");
});

test("Normalize course abbreviation", () => {
  assert.equal(normalizeText("B.Tech"), "btech");
});

test("Normalize Hinglish", () => {
  assert.equal(normalizeText("exam kab"), "exam when");
});

test("Normalize Hindi", () => {
  assert.equal(normalizeText("परीक्षा"), "exam");
});

test("Normalize Bengali", () => {
  assert.equal(normalizeText("পরীক্ষা"), "exam");
});

test("Handle empty input", () => {
  assert.equal(normalizeText(""), "");
});

// Typo correction

test("Correct library spelling", () => {
  assert.equal(correctTypo("libary"), "library");
});

test("Correct placement spelling", () => {
  assert.equal(correctTypo("placment"), "placement");
});

test("Correct transposed characters", () => {
  assert.equal(correctTypo("hostle"), "hostel");
});

test("Calculate edit distance", () => {
  assert.equal(editDistance("kitten", "sitting"), 3);
});

test("Preserve course codes", () => {
  assert.equal(correctTypo("bca"), "bca");
  assert.equal(correctTypo("mca"), "mca");
});

test("Canonical synonym mapping", () => {
  assert.equal(concept("examinations"), "exam");
  assert.equal(concept("routine"), "schedule");
});

test("Expand synonyms", () => {
  const words = expandWords(["exam"]);

  assert.ok(words.includes("examination"));
  assert.ok(words.includes("exams"));
});

// Intent detection

test("Detect exam intent", () => {
  assert.equal(detectIntent("BCA examination schedule"), "exam");
});

test("Detect hostel intent", () => {
  assert.equal(detectIntent("hostel fees"), "hostel");
});

test("Detect placement intent", () => {
  assert.equal(detectIntent("highest placement package"), "placement");
});

test("Detect greeting", () => {
  assert.equal(detectIntent("hello"), "greeting");
});

test("Detect multiple intents", () => {
  const result = analyzeIntent("hostel fees");

  assert.equal(result.intent, "hostel");
  assert.ok(result.secondaryIntents.includes("fees"));
});

// Relevance scoring

test("Exact question receives maximum score", () => {
  const score = scoreMatch({
    query: "library timings",
    title: "library timings",
    content: "Library information",
  });

  assert.equal(score, 1);
});

test("Reject incorrect course", () => {
  const score = scoreMatch({
    query: "BCA semester 5 exam schedule",
    title: "MCA semester 5 exam schedule",
    content: "Examination details",
  });

  assert.equal(score, 0);
});

test("Reject incorrect semester", () => {
  const score = scoreMatch({
    query: "BCA semester 5 exam schedule",
    title: "BCA semester 4 exam schedule",
    content: "Examination details",
  });

  assert.equal(score, 0);
});

test("Reject unrelated scholarship answer", () => {
  const score = scoreMatch({
    query: "BCA semester 5 exam routine",
    title: "Merit scholarship",
    content: "BCA semester 5 students can apply",
    tags: ["scholarship"],
  });

  assert.equal(score, 0);
});

test("Validate match levels", () => {
  assert.equal(getMatchLevel(0.95), "high");
  assert.equal(getMatchLevel(0.75), "medium");
  assert.equal(getMatchLevel(0.55), "low");
  assert.equal(getMatchLevel(0.2), "irrelevant");
});

// Answer generation

test("Generate greeting response", async () => {
  const result = await ask("Hello");

  assert.equal(result.source, "greeting");
  assert.equal(result.resolved, true);
});

test("Generate course clarification", async () => {
  const result = await ask("BCA");

  assert.equal(result.source, "clarification");
  assert.ok(result.suggestions.length > 0);
});

test("Generate fee clarification", async () => {
  const result = await ask("Fees");

  assert.equal(result.source, "clarification");
  assert.equal(result.resolved, false);
});

test("Retrieve exact FAQ", async () => {
  const result = await ask("Who created you, CampusBot?");

  assert.equal(result.source, "faq");
  assert.equal(result.confidence, 1);
});

test("Retrieve FAQ despite spelling mistake", async () => {
  const result = await ask("libary timings");

  assert.equal(result.source, "faq");
  assert.equal(result.reply, "Library opens at 9 AM.");
});

test("Retrieve correct exam schedule", async () => {
  const result = await ask("BCA 5th sem exam routine");

  assert.equal(result.source, "faq");
  assert.equal(result.referenceId, "1");
});

test("Prevent unrelated exam answer", async () => {
  const result = await ask("MCA semester 6 exam routine");

  assert.equal(result.source, "unresolved");
  assert.equal(result.resolved, false);
});

test("General question uses AI fallback", async () => {
  const result = await ask("Explain binary search");

  assert.equal(result.source, "ai");
  assert.ok(result.disclaimer);
});

test("Handle Gemini service failure", async () => {
  const result = await generateAnswer(
    "Explain binary search",
    mockSearch,
    async () => null,
  );

  assert.equal(result.source, "unavailable");
  assert.equal(result.resolved, false);
});

test("Return source URL", async () => {
  const result = await ask("BCA semester 5 examination schedule");

  assert.equal(result.sourceUrl, "https://example.com/exams");
});

test("Handle ambiguous answers", async () => {
  const result = await generateAnswer(
    "hostel fees",
    async () => [
      {
        id: "101",
        title: "Boys hostel fees",
        score: 0.92,
      },
      {
        id: "102",
        title: "Girls hostel fees",
        score: 0.91,
      },
    ],
    mockAI,
  );

  assert.equal(result.source, "clarification");
  assert.equal(result.suggestions.length, 2);
});

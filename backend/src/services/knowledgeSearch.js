import faqModel from "../models/FAQ.model.js";
import newsModel from "../models/News.model.js";
import eventModel from "../models/Event.model.js";
import UniversityInfo from "../models/UniversityInfo.model.js";

import { readKnowledge } from "./knowledgeCache.js";
import { scoreMatch, getMatchLevel } from "../utils/scoring.js";
import { detectIntent } from "../utils/intent.js";
import { normalizeText } from "../utils/normalize.js";
import { correctQuery } from "../utils/synonyms.js";

const MIN_RELEVANCE = 0.5;
const MAX_RESULTS = 10;

const formatDate = (date) => {
  if (!date) return "Date unavailable";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Date unavailable";
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });
};

const getTodayStart = () => {
  const now = new Date();

  const istOffset = 330 * 60 * 1000;

  const istDate = new Date(now.getTime() + istOffset);

  istDate.setUTCHours(0, 0, 0, 0);

  return new Date(istDate.getTime() - istOffset);
};

const buildResult = ({
  query,
  intent,
  type,
  id,
  title,
  content,
  reply,
  tags = [],
  category = "",
  sourceUrl = null,
  updatedAt = null,
  date = null,
}) => {
  if (!title || !reply?.trim()) {
    return null;
  }

  const documentIntent = detectIntent(`${title} ${category} ${tags.join(" ")}`);

  const score = scoreMatch({
    query,
    title,
    content,
    tags,
    category,
    intent,
    documentIntent,
  });

  if (score < MIN_RELEVANCE) {
    return null;
  }

  return {
    id,
    type,
    title,
    reply,
    score,
    matchLevel: getMatchLevel(score),
    documentIntent,
    category,
    sourceUrl,
    updatedAt,
    date,
  };
};

export const searchKnowledgeBase = async (query, intent) => {
  if (typeof query !== "string" || !query.trim()) {
    return [];
  }

  const normalizedQuery = correctQuery(normalizeText(query));

  const detectedIntent = intent || detectIntent(normalizedQuery);

  const results = [];

  const todayStart = getTodayStart();

  const tomorrowStart = new Date(todayStart.getTime() + 24 * 60 * 60 * 1000);

  // Parallel database queries

  const [faqs, universityInfo, events, newsList] =
  await readKnowledge(todayStart.getTime(), () =>
    Promise.all([
      faqModel
        .find()
        .select("question answer category tags sourceUrl updatedAt")
        .lean(),

      UniversityInfo.find()
        .select("title content section sourceUrl updatedAt")
        .lean(),

      eventModel
        .find({
          date: { $gte: todayStart },
        })
        .select(
          "title description location date time sourceUrl updatedAt"
        )
        .sort({ date: 1 })
        .lean(),

      newsModel
        .find({
          date: { $lt: tomorrowStart },
        })
        .select("title desc category date highlight sourceUrl updatedAt")
        .sort({ date: -1 })
        .lean(),
    ])
  );

  // FAQs

  for (const faq of faqs) {
    const result = buildResult({
      query: normalizedQuery,
      intent: detectedIntent,
      type: "faq",
      id: faq._id,
      title: faq.question,
      content: faq.answer,
      reply: faq.answer,
      tags: faq.tags || [],
      category: faq.category || "",
      sourceUrl: faq.sourceUrl || null,
      updatedAt: faq.updatedAt,
    });

    if (result) {
      results.push(result);
    }
  }

  // University information

  for (const info of universityInfo) {
    const result = buildResult({
      query: normalizedQuery,
      intent: detectedIntent,
      type: "university",
      id: info._id,
      title: info.title,
      content: info.content,
      reply: `${info.title}\n\n${info.content}`,
      tags: [info.section].filter(Boolean),
      category: info.section || "",
      sourceUrl: info.sourceUrl || null,
      updatedAt: info.updatedAt,
    });

    if (result) {
      results.push(result);
    }
  }

  // Upcoming events

  for (const event of events) {
    const reply = [
      event.title,
      "",
      `📅 Date: ${formatDate(event.date)}`,
      `⏰ Time: ${event.time || "Not specified"}`,
      `📍 Venue: ${event.location || "Campus"}`,
      "",
      event.description || "",
    ].join("\n");

    const result = buildResult({
      query: normalizedQuery,
      intent: detectedIntent,
      type: "event",
      id: event._id,
      title: event.title,
      content: `${event.description || ""} ${event.location || ""}`,
      reply,
      tags: ["event", "upcoming"],
      category: "Event",
      sourceUrl: event.sourceUrl || null,
      updatedAt: event.updatedAt,
      date: event.date,
    });

    if (result) {
      results.push(result);
    }
  }

  // Published news

  for (const news of newsList) {
    const reply = [
      news.title,
      "",
      `📅 Published: ${formatDate(news.date)}`,
      `📌 Category: ${news.category}`,
      "",
      news.desc || "",
    ].join("\n");

    const result = buildResult({
      query: normalizedQuery,
      intent: detectedIntent,
      type: "news",
      id: news._id,
      title: news.title,
      content: news.desc,
      reply,
      tags: ["news", "notice"],
      category: news.category || "",
      sourceUrl: news.sourceUrl || null,
      updatedAt: news.updatedAt,
      date: news.date,
    });

    if (result) {
      results.push(result);
    }
  }

  // Relevance ranking

  results.sort((a, b) => {
    if (a.score !== b.score) {
      return b.score - a.score;
    }

    if (a.type === "event" && b.type === "event") {
      return new Date(a.date) - new Date(b.date);
    }

    const dateA = new Date(a.date || a.updatedAt || 0);
    const dateB = new Date(b.date || b.updatedAt || 0);

    return dateB - dateA;
  });

  // Remove duplicate answers

  const uniqueResults = [];
  const seen = new Set();

  for (const result of results) {
    const key = normalizeText(result.reply);

    if (seen.has(key)) continue;

    seen.add(key);
    uniqueResults.push(result);

    if (uniqueResults.length >= MAX_RESULTS) {
      break;
    }
  }

  return uniqueResults;
};

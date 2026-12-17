import ChatLog from "../models/ChatLog.model.js";
import FAQ from "../models/FAQ.model.js";
import Conversation from "../models/Conversation.model.js";
import Event from "../models/Event.model.js";
import News from "../models/News.model.js";
import UniversityInfo from "../models/UniversityInfo.model.js";

const DAY = 24 * 60 * 60 * 1000;
const IST_OFFSET = 330 * 60 * 1000;
const TIMEZONE = "Asia/Kolkata";

const getTodayStart = () => {
  const now = new Date(Date.now() + IST_OFFSET);

  now.setUTCHours(0, 0, 0, 0);

  return new Date(now.getTime() - IST_OFFSET);
};

const percentage = (value, total) => {
  if (!total) return 0;

  return Number(((value / total) * 100).toFixed(2));
};

const calculateGrowth = (current, previous) => {
  if (!previous) return current === 0 ? 0 : null;

  return Number((((current - previous) / previous) * 100).toFixed(2));
};

const formatDateKey = (date) => {
  return new Date(date.getTime() + IST_OFFSET).toISOString().slice(0, 10);
};

export const getDashboardStats = async () => {
  const today = getTodayStart();

  const yesterday = new Date(today.getTime() - DAY);

  const weekStart = new Date(today.getTime() - 6 * DAY);

  const previousWeekStart = new Date(weekStart.getTime() - 7 * DAY);

  const now = new Date();

  const [
    totalFAQs,
    totalConversations,
    totalNews,
    upcomingEvents,
    totalUniversityInfo,
    pendingQueries,
    analytics,
  ] = await Promise.all([
    FAQ.countDocuments(),

    Conversation.countDocuments({
      isArchived: false,
      expiresAt: { $gt: now },
    }),

    News.countDocuments({
      date: { $lt: new Date(today.getTime() + DAY) },
    }),

    Event.countDocuments({
      date: { $gte: today },
    }),

    UniversityInfo.countDocuments(),

    ChatLog.countDocuments({
      reviewStatus: "pending",
      expiresAt: { $gt: now },
    }),

    ChatLog.aggregate([
      {
        $match: {
          createdAt: {
            $gte: previousWeekStart,
            $lte: now,
          },
        },
      },

      {
        $facet: {
          today: [
            {
              $match: {
                createdAt: { $gte: today },
              },
            },
            {
              $group: {
                _id: null,
                total: { $sum: 1 },

                resolved: {
                  $sum: {
                    $cond: ["$resolved", 1, 0],
                  },
                },

                aiQueries: {
                  $sum: {
                    $cond: [{ $eq: ["$source", "ai"] }, 1, 0],
                  },
                },

                avgResponseTime: {
                  $avg: "$responseTime",
                },
              },
            },
          ],

          yesterday: [
            {
              $match: {
                createdAt: {
                  $gte: yesterday,
                  $lt: today,
                },
              },
            },
            {
              $count: "total",
            },
          ],

          activeSessions: [
            {
              $match: {
                createdAt: { $gte: today },
              },
            },
            {
              $group: {
                _id: "$sessionHash",
              },
            },
            {
              $count: "total",
            },
          ],

          currentWeek: [
            {
              $match: {
                createdAt: { $gte: weekStart },
              },
            },
            {
              $group: {
                _id: null,

                total: { $sum: 1 },

                resolved: {
                  $sum: {
                    $cond: ["$resolved", 1, 0],
                  },
                },

                clarification: {
                  $sum: {
                    $cond: [{ $eq: ["$source", "clarification"] }, 1, 0],
                  },
                },

                aiQueries: {
                  $sum: {
                    $cond: [{ $eq: ["$source", "ai"] }, 1, 0],
                  },
                },

                positive: {
                  $sum: {
                    $cond: [{ $eq: ["$feedback", "positive"] }, 1, 0],
                  },
                },

                negative: {
                  $sum: {
                    $cond: [{ $eq: ["$feedback", "negative"] }, 1, 0],
                  },
                },

                contextUsed: {
                  $sum: {
                    $cond: ["$contextUsed", 1, 0],
                  },
                },

                followUps: {
                  $sum: {
                    $cond: ["$isFollowUp", 1, 0],
                  },
                },

                avgResponseTime: {
                  $avg: "$responseTime",
                },
              },
            },
          ],

          previousWeek: [
            {
              $match: {
                createdAt: {
                  $gte: previousWeekStart,
                  $lt: weekStart,
                },
              },
            },
            {
              $count: "total",
            },
          ],

          mostAsked: [
            {
              $match: {
                createdAt: { $gte: today },
                intent: { $ne: "unknown" },
              },
            },
            {
              $group: {
                _id: "$intent",
                count: { $sum: 1 },
              },
            },
            {
              $sort: { count: -1, _id: 1 },
            },
            {
              $limit: 1,
            },
          ],
        },
      },
    ]),
  ]);

  const data = analytics[0] || {};

  const todayData = data.today?.[0] || {};
  const weekData = data.currentWeek?.[0] || {};

  const todayQueries = todayData.total || 0;

  const yesterdayQueries = data.yesterday?.[0]?.total || 0;

  const weeklyQueries = weekData.total || 0;

  const previousWeeklyQueries = data.previousWeek?.[0]?.total || 0;

  const positive = weekData.positive || 0;
  const negative = weekData.negative || 0;

  return {
    totalFAQs,
    totalConversations,
    totalNews,
    upcomingEvents,
    totalUniversityInfo,
    pendingQueries,

    today: {
      queries: todayQueries,
      resolved: todayData.resolved || 0,
      aiQueries: todayData.aiQueries || 0,

      activeSessions: data.activeSessions?.[0]?.total || 0,

      averageResponseTime: Math.round(todayData.avgResponseTime || 0),

      resolutionRate: percentage(todayData.resolved || 0, todayQueries),

      growth: calculateGrowth(todayQueries, yesterdayQueries),

      mostAsked: {
        category: data.mostAsked?.[0]?._id || null,
        count: data.mostAsked?.[0]?.count || 0,
      },
    },

    weekly: {
      queries: weeklyQueries,
      resolved: weekData.resolved || 0,
      clarifications: weekData.clarification || 0,
      aiQueries: weekData.aiQueries || 0,
      contextUsed: weekData.contextUsed || 0,
      followUps: weekData.followUps || 0,

      averageResponseTime: Math.round(weekData.avgResponseTime || 0),

      resolutionRate: percentage(weekData.resolved || 0, weeklyQueries),

      aiUsageRate: percentage(weekData.aiQueries || 0, weeklyQueries),

      growth: calculateGrowth(weeklyQueries, previousWeeklyQueries),
    },

    feedback: {
      positive,
      negative,
      total: positive + negative,
      satisfactionRate: percentage(positive, positive + negative),
    },

    generatedAt: new Date().toISOString(),
  };
};

export const getWeeklyTrend = async () => {
  const today = getTodayStart();

  const startDate = new Date(today.getTime() - 6 * DAY);

  const records = await ChatLog.aggregate([
    {
      $match: {
        createdAt: {
          $gte: startDate,
          $lte: new Date(),
        },
      },
    },

    {
      $group: {
        _id: {
          $dateToString: {
            format: "%Y-%m-%d",
            date: "$createdAt",
            timezone: TIMEZONE,
          },
        },

        queries: { $sum: 1 },

        resolved: {
          $sum: {
            $cond: ["$resolved", 1, 0],
          },
        },

        unresolved: {
          $sum: {
            $cond: [
              {
                $in: ["$source", ["unresolved", "unavailable"]],
              },
              1,
              0,
            ],
          },
        },

        aiQueries: {
          $sum: {
            $cond: [{ $eq: ["$source", "ai"] }, 1, 0],
          },
        },

        averageResponseTime: {
          $avg: "$responseTime",
        },
      },
    },

    {
      $sort: { _id: 1 },
    },
  ]);

  const recordMap = new Map(records.map((item) => [item._id, item]));

  const trend = [];

  for (let i = 0; i < 7; i++) {
    const date = new Date(startDate.getTime() + i * DAY);

    const key = formatDateKey(date);

    const record = recordMap.get(key);

    trend.push({
      date: key,

      day: date.toLocaleDateString("en-IN", {
        weekday: "short",
        timeZone: TIMEZONE,
      }),

      queries: record?.queries || 0,
      resolved: record?.resolved || 0,
      unresolved: record?.unresolved || 0,
      aiQueries: record?.aiQueries || 0,

      averageResponseTime: Math.round(record?.averageResponseTime || 0),
    });
  }

  return trend;
};

export const getTopQueries = async () => {
  const startDate = new Date(getTodayStart().getTime() - 6 * DAY);

  const queries = await ChatLog.aggregate([
    {
      $match: {
        createdAt: { $gte: startDate },

        question: {
          $nin: ["[SENSITIVE QUESTION]", "[EMPTY]"],
        },

        normalizedQuestion: {
          $nin: ["", "[EMPTY]"],
        },
      },
    },

    {
      $group: {
        _id: "$normalizedQuestion",
        question: { $first: "$question" },
        intent: { $first: "$intent" },
        count: { $sum: 1 },

        resolved: {
          $sum: {
            $cond: ["$resolved", 1, 0],
          },
        },

        lastAsked: { $max: "$createdAt" },
      },
    },

    {
      $sort: {
        count: -1,
        lastAsked: -1,
      },
    },

    {
      $limit: 10,
    },
  ]);

  return queries.map((item) => ({
    question: item.question,
    intent: item.intent,
    count: item.count,
    resolved: item.resolved,

    resolutionRate: percentage(item.resolved, item.count),

    lastAsked: item.lastAsked,
  }));
};

export const getCategoryAnalytics = async () => {
  const startDate = new Date(getTodayStart().getTime() - 6 * DAY);

  const categories = await ChatLog.aggregate([
    {
      $match: {
        createdAt: { $gte: startDate },
      },
    },

    {
      $group: {
        _id: "$intent",
        count: { $sum: 1 },

        resolved: {
          $sum: {
            $cond: ["$resolved", 1, 0],
          },
        },
      },
    },

    {
      $sort: { count: -1 },
    },
  ]);

  const total = categories.reduce((sum, item) => sum + item.count, 0);

  return categories.map((item) => ({
    category: item._id,
    count: item.count,
    percentage: percentage(item.count, total),

    resolutionRate: percentage(item.resolved, item.count),
  }));
};

export const getSourceAnalytics = async () => {
  const startDate = new Date(getTodayStart().getTime() - 6 * DAY);

  const sources = await ChatLog.aggregate([
    {
      $match: {
        createdAt: { $gte: startDate },
      },
    },

    {
      $group: {
        _id: "$source",
        count: { $sum: 1 },

        averageResponseTime: {
          $avg: "$responseTime",
        },
      },
    },

    {
      $sort: { count: -1 },
    },
  ]);

  const total = sources.reduce((sum, item) => sum + item.count, 0);

  return sources.map((item) => ({
    source: item._id,
    count: item.count,
    percentage: percentage(item.count, total),

    averageResponseTime: Math.round(item.averageResponseTime),
  }));
};

export const getLanguageAnalytics = async () => {
  const startDate = new Date(getTodayStart().getTime() - 6 * DAY);

  const languages = await ChatLog.aggregate([
    {
      $match: {
        createdAt: { $gte: startDate },
      },
    },

    {
      $group: {
        _id: "$language",
        count: { $sum: 1 },
      },
    },

    {
      $sort: { count: -1 },
    },
  ]);

  const total = languages.reduce((sum, item) => sum + item.count, 0);

  return languages.map((item) => ({
    language: item._id,
    count: item.count,
    percentage: percentage(item.count, total),
  }));
};

export const getRecentUpdates = async () => {
  const [faqs, news, events, university] = await Promise.all([
    FAQ.find()
      .select("question updatedAt")
      .sort({ updatedAt: -1 })
      .limit(5)
      .lean(),

    News.find()
      .select("title updatedAt")
      .sort({ updatedAt: -1 })
      .limit(5)
      .lean(),

    Event.find()
      .select("title updatedAt")
      .sort({ updatedAt: -1 })
      .limit(5)
      .lean(),

    UniversityInfo.find()
      .select("title updatedAt")
      .sort({ updatedAt: -1 })
      .limit(5)
      .lean(),
  ]);

  const updates = [
    ...faqs.map((item) => ({
      id: item._id,
      type: "FAQ",
      title: item.question,
      updatedAt: item.updatedAt,
    })),

    ...news.map((item) => ({
      id: item._id,
      type: "News",
      title: item.title,
      updatedAt: item.updatedAt,
    })),

    ...events.map((item) => ({
      id: item._id,
      type: "Event",
      title: item.title,
      updatedAt: item.updatedAt,
    })),

    ...university.map((item) => ({
      id: item._id,
      type: "University",
      title: item.title,
      updatedAt: item.updatedAt,
    })),
  ];

  return updates
    .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
    .slice(0, 8);
};

export const getCompleteDashboard = async () => {
  const [
    stats,
    weeklyTrend,
    topQueries,
    categories,
    sources,
    languages,
    recentUpdates,
  ] = await Promise.all([
    getDashboardStats(),
    getWeeklyTrend(),
    getTopQueries(),
    getCategoryAnalytics(),
    getSourceAnalytics(),
    getLanguageAnalytics(),
    getRecentUpdates(),
  ]);

  return {
    stats,
    weeklyTrend,
    topQueries,
    categories,
    sources,
    languages,
    recentUpdates,
  };
};
